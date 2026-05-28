<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthService
{
    protected $userRepository;

    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function register(array $data)
    {
        $data['password'] = Hash::make($data['password']);
        
        $user = $this->userRepository->create($data);
        
        // Assign default role
        $user->assignRole('user');
        
        $token = JWTAuth::fromUser($user);

        return [
            'user' => $user->load('roles.permissions'),
            'token' => $token
        ];
    }

    public function login($email, $password)
    {
        $credentials = ['email' => $email, 'password' => $password];
        
        if (!$token = JWTAuth::attempt($credentials)) {
            throw new \Exception('Invalid credentials', 401);
        }

        $user = auth()->user()->load('roles.permissions');
        
        return [
            'user' => $user,
            'token' => $token
        ];
    }

    public function logout()
    {
        JWTAuth::invalidate(JWTAuth::getToken());
        return ['message' => 'Successfully logged out'];
    }

    public function refreshToken()
    {
        $token = JWTAuth::refresh(JWTAuth::getToken());
        return ['token' => $token];
    }

    public function validateToken($token)
    {
        try {
            $payload = JWTAuth::setToken($token)->getPayload();
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }

    public function getCurrentUser()
    {
        return auth()->user()->load('roles.permissions');
    }

    public function validatePasswordReset($email, $token, $newPassword)
    {
        $user = $this->userRepository->findByEmail($email);
        if (!$user) {
            throw new \Exception('User not found', 404);
        }

        // In production, validate token from cache/db
        // For now, just hash the password
        return $this->userRepository->update($user, [
            'password' => Hash::make($newPassword)
        ]);
    }
}
