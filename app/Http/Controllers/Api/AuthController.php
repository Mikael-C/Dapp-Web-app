<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AuthService;
use App\Services\LogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    protected $authService;
    protected $logService;

    public function __construct(AuthService $authService, LogService $logService)
    {
        $this->authService = $authService;
        $this->logService = $logService;
    }

    public function register(Request $request)
    {
        $v = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        try {
            $result = $this->authService->register($request->only('name', 'email', 'password'));
            return response()->json($result, 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function login(Request $request)
    {
        $v = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        try {
            $result = $this->authService->login($request->email, $request->password);
            $this->logService->logLogin($result['user']->id);
            return response()->json($result, 200);
        } catch (\Exception $e) {
            $user = \App\Models\User::where('email', $request->email)->first();
            $this->logService->logSecurityEvent(
                $user?->id,
                'login_failed',
                ['reason' => $e->getMessage(), 'email' => $request->email]
            );
            return response()->json(['message' => $e->getMessage()], 401);
        }
    }

    public function me(Request $request)
    {
        try {
            $user = $this->authService->getCurrentUser();
            return response()->json(['user' => $user], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
    }

    public function logout(Request $request)
    {
        try {
            $this->logService->logLogout(auth()->id());
            $this->authService->logout();
            return response()->json(['message' => 'Successfully logged out'], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function refresh(Request $request)
    {
        try {
            $result = $this->authService->refreshToken();
            return response()->json($result, 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 401);
        }
    }
}
