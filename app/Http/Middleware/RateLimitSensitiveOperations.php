<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

class RateLimitSensitiveOperations
{
    public function handle(Request $request, Closure $next): Response
    {
        // Define sensitive operations
        $sensitivePaths = [
            '/api/requests',
            '/api/permissions',
            '/api/dapp/approve',
            '/api/auth/logout'
        ];

        $isSensitive = collect($sensitivePaths)->some(function ($path) use ($request) {
            return $request->is($path);
        });

        if ($isSensitive) {
            $key = 'sensitive_op_' . auth()->id() . '_' . $request->ip();
            $limit = 10; // 10 requests
            $decay = 60; // per minute

            if (RateLimiter::tooManyAttempts($key, $limit)) {
                return response()->json([
                    'message' => 'Too many sensitive operations. Please try again later.',
                    'retry_after' => RateLimiter::availableIn($key)
                ], 429);
            }

            RateLimiter::hit($key, $decay);
        }

        return $next($request);
    }
}
