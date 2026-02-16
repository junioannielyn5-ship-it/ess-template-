<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Role hierarchy levels for authorization.
     * Higher number = higher privilege level.
     */
    private const ROLE_HIERARCHY = [
        'Employee' => 1,
        'Manager' => 2,
        'Manager/Supervisor' => 2,
        'HR Admin' => 3,
        'System Admin' => 4,
        'IT/System Admin' => 4,
        'Top Management' => 5,
    ];

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles  Allowed roles (comma-separated or variadic)
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        // Check if user is authenticated
        if (! Auth::check()) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Unauthenticated. Please log in to access this resource.',
                    'error' => 'unauthenticated',
                ], 401);
            }

            return redirect()->route('login')
                ->with('error', 'Please log in to access this page.');
        }

        $user = $request->user();

        // Check if user has a role assigned
        if (! $user->role) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Access denied. No role assigned to your account.',
                    'error' => 'no_role',
                ], 403);
            }

            return redirect()->route('dashboard')
                ->withErrors(['error' => 'Your account has no role assigned. Please contact your administrator.']);
        }

        // Check if user's status is active
        if (! $user->isActive()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Your account has been deactivated. Please contact HR.',
                    'error' => 'account_inactive',
                ], 403);
            }

            return redirect()->route('login')
                ->withErrors(['email' => 'Your account has been deactivated. Please contact HR.']);
        }

        // Parse roles (can be comma-separated or variadic)
        $allowedRoles = $this->parseRoles($roles);

        // Check if user has one of the allowed roles
        if ($this->userHasAllowedRole($user, $allowedRoles)) {
            return $next($request);
        }

        // Log unauthorized access attempt
        $this->logUnauthorizedAccess($request, $user, $allowedRoles);

        // Access denied
        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Access denied. You do not have permission to access this resource.',
                'error' => 'forbidden',
                'required_roles' => $allowedRoles,
            ], 403);
        }

        return response()->view('errors.403', [
            'message' => 'You do not have permission to access this page.',
            'required_roles' => $allowedRoles,
        ], 403);
    }

    /**
     * Parse roles from middleware parameters.
     */
    private function parseRoles(array $roles): array
    {
        $parsedRoles = [];

        foreach ($roles as $role) {
            // Handle comma-separated roles
            $splitRoles = explode(',', $role);
            foreach ($splitRoles as $r) {
                $trimmedRole = trim($r);
                if (! empty($trimmedRole)) {
                    $parsedRoles[] = $trimmedRole;
                }
            }
        }

        return array_unique($parsedRoles);
    }

    /**
     * Role aliases for backward compatibility.
     * Maps alternative role names to their canonical names.
     */
    private const ROLE_ALIASES = [
        'IT/System Admin' => 'System Admin',
    ];

    /**
     * Check if user has one of the allowed roles.
     */
    private function userHasAllowedRole($user, array $allowedRoles): bool
    {
        $userRoleName = $user->role->role_name;

        // Direct role match
        if (in_array($userRoleName, $allowedRoles, true)) {
            return true;
        }

        // Check role aliases (e.g., IT/System Admin = System Admin)
        $aliasedRole = self::ROLE_ALIASES[$userRoleName] ?? null;
        if ($aliasedRole && in_array($aliasedRole, $allowedRoles, true)) {
            return true;
        }

        // Check for hierarchical access (higher roles can access lower role pages)
        // Only if 'inherit' is passed as a role parameter
        if (in_array('inherit', $allowedRoles, true)) {
            $filteredRoles = array_filter($allowedRoles, fn ($r) => $r !== 'inherit');
            $userLevel = self::ROLE_HIERARCHY[$userRoleName] ?? 0;

            foreach ($filteredRoles as $role) {
                $requiredLevel = self::ROLE_HIERARCHY[$role] ?? 0;
                if ($userLevel >= $requiredLevel) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Log unauthorized access attempts for security auditing.
     */
    private function logUnauthorizedAccess(Request $request, $user, array $allowedRoles): void
    {
        try {
            \App\Models\AuditLog::create([
                'user_id' => $user->id,
                'action' => 'unauthorized_access_attempt',
                'entity' => 'access_control',
                'entity_id' => 0,
                'old_values' => null,
                'new_values' => json_encode([
                    'attempted_url' => $request->fullUrl(),
                    'method' => $request->method(),
                    'required_roles' => $allowedRoles,
                    'user_role' => $user->role->role_name ?? 'none',
                ]),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (\Exception $e) {
            // Silently fail - don't block the request if audit log fails
            \Illuminate\Support\Facades\Log::warning('Failed to log unauthorized access attempt', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
