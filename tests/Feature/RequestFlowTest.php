<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use Tymon\JWTAuth\Facades\JWTAuth;

class RequestFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_request_and_approve(): void
    {
        $this->seed();
        $user = User::firstWhere('email', 'user@example.com');
        $token = JWTAuth::fromUser($user);

        // 1. Create access request
        $res = $this->withHeader('Authorization', "Bearer $token")->postJson('/api/requests', [
            'resource_type' => 'document',
            'resource_id' => 'resource-1',
            'requested_permission' => 'view',
            'reason' => 'need access'
        ]);
        $res->assertStatus(201)->assertJsonStructure(['request']);

        $reqId = $res->json('request.id');

        // 2. Generate signing request
        $signReq = $this->withHeader('Authorization', "Bearer $token")->postJson("/api/dapp/generate-signing-request/{$reqId}");
        $signReq->assertStatus(200)->assertJsonStructure(['signing_payload']);
        $payload = $signReq->json('signing_payload');

        // 3. User approves (owner)
        $sig = str_repeat('a', 130); // Matches signature length / format check
        $approve = $this->withHeader('Authorization', "Bearer $token")->postJson('/api/dapp/approve', [
            'request_id' => $reqId,
            'signature' => $sig,
            'signed_data' => $payload
        ]);
        $approve->assertStatus(200)->assertJsonPath('request.status', 'approved');
    }
}
