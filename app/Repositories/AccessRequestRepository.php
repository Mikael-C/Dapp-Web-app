<?php

namespace App\Repositories;

use App\Models\AccessRequest;
use Illuminate\Database\Eloquent\Collection;

class AccessRequestRepository
{
    protected $model;

    public function __construct(AccessRequest $model)
    {
        $this->model = $model;
    }

    public function create(array $data): AccessRequest
    {
        return $this->model->create($data);
    }

    public function findById($id): ?AccessRequest
    {
        return $this->model->find($id);
    }

    public function getUserRequests($userId): Collection
    {
        return $this->model->where('user_id', $userId)->get();
    }

    public function getPendingRequests(): Collection
    {
        return $this->model->where('status', 'pending')->get();
    }

    public function approve(AccessRequest $request): AccessRequest
    {
        $request->update(['status' => 'approved']);
        return $request->fresh();
    }

    public function reject(AccessRequest $request, $reason = null): AccessRequest
    {
        $request->update(['status' => 'rejected', 'metadata' => json_encode(['rejection_reason' => $reason])]);
        return $request->fresh();
    }

    public function paginate($perPage = 15)
    {
        return $this->model->paginate($perPage);
    }

    public function getByStatus($status)
    {
        return $this->model->where('status', $status)->paginate(15);
    }
}
