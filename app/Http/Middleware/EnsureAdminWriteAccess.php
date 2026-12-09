<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminWriteAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user
            && $user->email === config('portfolio.demo.email')
        ) {
            return response()->json([
                'status' => 'error',
                'message' => 'Demo account does not have permission to perform this action.',
                'data' => null,
            ], 403);
        }

        return $next($request);
    }
}
