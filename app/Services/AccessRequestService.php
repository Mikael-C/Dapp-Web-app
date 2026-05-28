<?php

namespace App\Services;

use App\Repositories\AccessRequestRepository;
use App\Repositories\UserRepository;
use App\Events\AccessRequestCreated;
use App\Events\AccessRequestApproved;
use App\Events\AccessRequestRejected;

class AccessRequestService
{
    protected $requestRepository;
    protected $userRepository;

    public function __construct(
        AccessRequestRepository $requestRepository,
        UserRepository $userRepository
    ) {
        $this->requestRepository = $requestRepository;
        $this->userRepository = $userRepository;
    }

    public function createRequest($userId, array $data)
    {
        $requestData = [
            'user_id' => $userId,
            'resource_type' => $data['resource_type'],
            'resource_id' => $data['resource_id'] ?? null,
            'requested_permission' => $data['requested_permission'],
            'reason' => $data['reason'] ?? null,
            'status' => 'pending',
            'metadata' => json_encode($data['metadata'] ?? [])
        ];

        $accessRequest = $this->requestRepository->create($requestData);
        
        // Fire event for logging
        event(new AccessRequestCreated($accessRequest));

        return $accessRequest;
    }

    public function approveRequest($requestId, $approverIds = [])
    {
        $request = $this->requestRepository->findById($requestId);
        if (!$request) {
            throw new \Exception('Request not found', 404);
        }

        $approved = $this->requestRepository->approve($request);
        
        // Grant the permission to user
        $user = $this->userRepository->findById($approved->user_id);
        // Logic to assign permission based on resource_type

        event(new AccessRequestApproved($approved, $approverIds));

        return $approved;
    }

    public function rejectRequest($requestId, $reason = null)
    {
        $request = $this->requestRepository->findById($requestId);
        if (!$request) {
            throw new \Exception('Request not found', 404);
        }

        $rejected = $this->requestRepository->reject($request, $reason);
        
        event(new AccessRequestRejected($rejected, $reason));

        return $rejected;
    }

    public function getMyRequests($userId)
    {
        return $this->requestRepository->getUserRequests($userId);
    }

    public function getPendingRequests()
    {
        return $this->requestRepository->getPendingRequests();
    }

    public function updateStatus($requestId, $status, $metadata = [])
    {
        $request = $this->requestRepository->findById($requestId);
        if (!$request) {
            throw new \Exception('Request not found', 404);
        }

        $request->update([
            'status' => $status,
            'metadata' => json_encode(array_merge(
                json_decode($request->metadata, true) ?? [],
                $metadata
            ))
        ]);

        return $request->fresh();
    }
}
