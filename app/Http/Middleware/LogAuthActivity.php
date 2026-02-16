<?php

namespace App\Http\Middleware;

use App\Models\AuditLog;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class LogAuthActivity
{
    /**
     * Track login attempts and log authentication activity.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Only log for authentication-related routes
        if ($this->isAuthRoute($request)) {
            $this->logActivity($request, $response);
        }

        return $response;
    }

    /**
     * Check if the current route is an authentication route.
     */
    private function isAuthRoute(Request $request): bool
    {
        $authRoutes = [
            'login',
            'logout',
            'password.email',
            'password.update',
            'password.confirm',
            'two-factor.login',
        ];

        foreach ($authRoutes as $route) {
            if ($request->routeIs($route)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Log authentication activity to audit log.
     */
    private function logActivity(Request $request, Response $response): void
    {
        try {
            $user = Auth::user();
            $action = $this->determineAction($request, $response);
            $email = $request->input('email');

            AuditLog::create([
                'user_id' => $user?->id,
                'action' => $action,
                'entity' => 'authentication',
                'entity_id' => $user?->id ?? 0,
                'old_values' => null,
                'new_values' => json_encode([
                    'email' => $email ? $this->maskEmail($email) : null,
                    'route' => $request->route()?->getName(),
                    'success' => $response->isSuccessful() || $response->isRedirection(),
                    'status_code' => $response->getStatusCode(),
                ]),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Failed to log auth activity', [
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Determine the authentication action type.
     */
    private function determineAction(Request $request, Response $response): string
    {
        $routeName = $request->route()?->getName();
        $isSuccess = $response->isSuccessful() || $response->isRedirection();

        return match ($routeName) {
            'login' => $isSuccess ? 'login_success' : 'login_failed',
            'logout' => 'logout',
            'password.email' => 'password_reset_requested',
            'password.update' => $isSuccess ? 'password_reset_success' : 'password_reset_failed',
            'password.confirm' => 'password_confirmed',
            'two-factor.login' => $isSuccess ? '2fa_success' : '2fa_failed',
            default => 'auth_activity',
        };
    }

    /**
     * Mask email for privacy in logs.
     */
    private function maskEmail(string $email): string
    {
        $parts = explode('@', $email);
        if (count($parts) !== 2) {
            return '***@***';
        }

        $username = $parts[0];
        $domain = $parts[1];

        $maskedUsername = strlen($username) > 2
            ? substr($username, 0, 2).str_repeat('*', strlen($username) - 2)
            : $username;

        return $maskedUsername.'@'.$domain;
    }
}
