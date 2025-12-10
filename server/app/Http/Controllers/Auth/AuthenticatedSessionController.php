<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class AuthenticatedSessionController extends Controller
{
    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request) : JsonResponse
    {
        $request->authenticate();

        // Create a new token for the user
        $token = $request->user()->createToken('api-token')->plainTextToken;

        // Return user data and token as JSON
        return response()->json([
            'user' => $request->user(),
            'token' => $token
        ]);
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): JsonResponse
    {
        // Revoke the current user's token
        $request->user()->currentAccessToken()->delete();

        // Logout from web guard (if needed)
        Auth::guard('web')->logout();

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }
}
