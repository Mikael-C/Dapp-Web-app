<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AccessRequestService;
use App\Services\PermissionService;
use Illuminate\Http\Request;

class RequestController extends Controller
{
    protected $accessRequestService;
    protected $permissionService;

    public function __construct(
        AccessRequestService $accessRequestService,
        PermissionService $permissionService
    ) {
        $this->accessRequestService = $accessRequestService;
        $this->permissionService = $permissionService;
    }

    public function store(Request $request)
    {
        $userId = auth('api')->id();

        // Allow anonymous submission. Authenticated users still need create_request permission.
        if (auth('api')->check() && !$this->permissionService->userHasPermission($userId, 'create_request')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'resource_type' => 'required|string',
            'resource_id' => 'nullable|string',
            'requested_permission' => 'required|string',
            'reason' => 'nullable|string',
            'metadata' => 'nullable|array',
        ]);

        try {
            $accessRequest = $this->accessRequestService->createRequest(
                $userId,
                $validated
            );

            return response()->json([
                'message' => 'Access request created',
                'request' => $accessRequest
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function getMyRequests(Request $request)
    {
        try {
            $requests = $this->accessRequestService->getMyRequests(auth()->id());
            return response()->json(['requests' => $requests], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function getPending(Request $request)
    {
        // Check permission
        if (!$this->permissionService->userHasPermission(auth()->id(), 'approve_request')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        try {
            $requests = $this->accessRequestService->getPendingRequests();
            return response()->json(['requests' => $requests], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function approve(Request $request, $id)
    {
        // Check permission
        if (!$this->permissionService->userHasPermission(auth()->id(), 'approve_request')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        try {
            $approved = $this->accessRequestService->approveRequest($id, [auth()->id()]);
            return response()->json([
                'message' => 'Request approved',
                'request' => $approved
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function reject(Request $request, $id)
    {
        // Check permission
        if (!$this->permissionService->userHasPermission(auth()->id(), 'approve_request')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'reason' => 'nullable|string',
        ]);

        try {
            $rejected = $this->accessRequestService->rejectRequest($id, $validated['reason'] ?? null);
            return response()->json([
                'message' => 'Request rejected',
                'request' => $rejected
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
