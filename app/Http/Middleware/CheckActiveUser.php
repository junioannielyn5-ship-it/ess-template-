<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckActiveUser
{
    /**
     * Handle an incoming request.
     * Ensure user account is active before allowing access.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $user = $request->user();

            // Check if user account is active
            if (! $user->isActive()) {
                // Log the deactivated user access attempt
                $this->logDeactivatedAccess($request, $user);

                // Logout and invalidate session
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                if ($request->expectsJson()) {
                    return response()->json([
                        'message' => 'Your account has been deactivated. Please contact HR for assistance.',
                        'error' => 'account_deactivated',
                    ], 403);
                }

                return redirect()->route('login')
                    ->withErrors(['email' => 'Your account has been deactivated. Please contact HR for assistance.']);
            }

            // Check if user requires email verification
            if (! $user->hasVerifiedEmail() && $request->routeIs('verification.*') === false) {
                // Allow access to verification routes
            }
        }

        return $next($request);
    }

    /**
     * Log access attempt by deactivated user.
     */
    private function logDeactivatedAccess(Request $request, $user): void
    {
        try {
            \App\Models\AuditLog::create([
                'user_id' => $user->id,
                'action' => 'deactivated_user_access',
                'entity' => 'users',
                'entity_id' => $user->id,
                'old_values' => null,
                'new_values' => json_encode([
                    'attempted_url' => $request->fullUrl(),
                    'user_status' => $user->status,
                ]),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Failed to log deactivated user access', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
