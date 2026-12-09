<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureDemoAccountEnabled
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user
            && $user->email === config('portfolio.demo.email')
            && ! config('portfolio.demo.enabled', false)
        ) {
            return response()->json([
                'status' => 'error',
                'message' => 'Demo account is disabled.',
                'data' => null,
            ], 403);
        }

        return $next($request);
    }
}
