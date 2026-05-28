<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AccessRequestService;
use App\Services\LogService;
use App\Services\PermissionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class DappController extends Controller
{
    protected $accessRequestService;
    protected $logService;
    protected $permissionService;

    public function __construct(
        AccessRequestService $accessRequestService,
        LogService $logService,
        PermissionService $permissionService
    ) {
        $this->accessRequestService = $accessRequestService;
        $this->logService = $logService;
        $this->permissionService = $permissionService;
    }

    public function generateSigningRequest(Request $request, $requestId)
    {
        try {
            $accessRequest = $this->accessRequestService->getMyRequests(auth()->id())
                ->where('id', $requestId)
                ->first();

            if (!$accessRequest) {
                return response()->json(['message' => 'Request not found'], 404);
            }

            // Generate a nonce for off-chain signing
            $nonce = Hash::make(uniqid() . time());
            $signingPayload = [
                'request_id' => $accessRequest->id,
                'user_id' => auth()->id(),
                'resource_type' => $accessRequest->resource_type,
                'resource_id' => $accessRequest->resource_id,
                'permission' => $accessRequest->requested_permission,
                'timestamp' => now()->timestamp,
                'nonce' => substr($nonce, 0, 32) // Simulate a nonce
            ];

            return response()->json([
                'message' => 'Signing request created',
                'signing_payload' => $signingPayload,
                'instructions' => 'Sign this payload with your private key to complete the off-chain approval'
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function approve(Request $request)
    {
        // Validate signature
        $validated = $request->validate([
            'request_id' => 'required|integer',
            'signature' => 'required|string',
            'signed_data' => 'nullable|array',
        ]);

        try {
            $accessRequest = $this->accessRequestService->getMyRequests(auth()->id())
                ->where('id', $validated['request_id'])
                ->first();

            if (!$accessRequest) {
                return response()->json(['message' => 'Request not found or not yours'], 404);
            }

            if ($accessRequest->status !== 'pending') {
                return response()->json(['message' => 'Request is not pending'], 400);
            }

            // Simulate signature verification (in production, use proper cryptography)
            if (!$this->verifySignature($validated['signature'], $validated['signed_data'])) {
                $this->logService->logSecurityEvent(
                    auth()->id(),
                    'invalid_signature',
                    ['request_id' => $validated['request_id']]
                );
                return response()->json(['message' => 'Invalid signature'], 401);
            }

            // Update request with signature
            $accessRequest->update([
                'status' => 'approved',
                'signature' => $validated['signature'],
                'signed_at' => now(),
                'approved_at' => now(),
                'metadata' => json_encode(array_merge(
                    json_decode($accessRequest->metadata, true) ?? [],
                    ['signed_data' => $validated['signed_data']]
                ))
            ]);

            $this->logService->logAccessRequest(auth()->id(), 'dapp_signed', $accessRequest->id);

            return response()->json([
                'message' => 'Access request signed and approved',
                'request' => $accessRequest,
                'contract_interaction' => $this->generateContractCall($accessRequest)
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function verifyRequest(Request $request, $requestId)
    {
        try {
            // Check if user has permission to verify
            if (!$this->permissionService->userHasPermission(auth()->id(), 'verify_dapp')) {
                return response()->json(['message' => 'Forbidden'], 403);
            }

            // In production, query the contract state
            // For now, simulate verification
            return response()->json([
                'verified' => true,
                'contract_address' => '0x' . str_repeat('0', 40),
                'contract_interaction' => [
                    'function' => 'grantAccess',
                    'args' => [
                        'requestId' => $requestId,
                        'permission' => 'resource_access',
                        'timestamp' => now()->timestamp
                    ]
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    protected function verifySignature($signature, $signedData = null)
    {
        // Mock signature verification
        // In production, use proper cryptographic verification
        // (ECDSA, RSA, or blockchain signature verification)
        
        if (!$signature || strlen($signature) < 10) {
            return false;
        }

        // Simulate verification by checking signature format
        return preg_match('/^[0-9a-f]{128,}$/i', $signature) || strlen($signature) > 50;
    }

    protected function generateContractCall($accessRequest)
    {
        // Generate a simulated smart contract interaction
        return [
            'function' => 'grantAccess',
            'contract' => '0x' . str_repeat('0', 40),
            'args' => [
                'requestId' => $accessRequest->id,
                'user' => auth()->user()->email,
                'permission' => $accessRequest->requested_permission,
                'resource' => $accessRequest->resource_type,
                'expiry' => now()->addDays(30)->timestamp
            ]
        ];
    }
}
