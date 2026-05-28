<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_and_login(): void
    {
        $this->seed();
        $resp = $this->postJson('/api/auth/register', [
            'name' => 'New',
            'email' => 'new@example.com',
            'password' => 'secret',
            'password_confirmation' => 'secret'
        ]);
        $resp->assertStatus(201)->assertJsonStructure(['user', 'token']);

        $login = $this->postJson('/api/auth/login', ['email' => 'new@example.com', 'password' => 'secret']);
        $login->assertStatus(200)->assertJsonStructure(['user', 'token']);
    }
}
