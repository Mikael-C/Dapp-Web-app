<?php

namespace App\Repositories;

use App\Models\Permission;
use Illuminate\Database\Eloquent\Collection;

class PermissionRepository
{
    protected $model;

    public function __construct(Permission $model)
    {
        $this->model = $model;
    }

    public function findById($id): ?Permission
    {
        return $this->model->find($id);
    }

    public function findByName($name): ?Permission
    {
        return $this->model->where('name', $name)->first();
    }

    public function all(): Collection
    {
        return $this->model->all();
    }

    public function create(array $data): Permission
    {
        return $this->model->create($data);
    }

    public function update(Permission $permission, array $data): Permission
    {
        $permission->update($data);
        return $permission;
    }

    public function getUserPermissions($userId): Collection
    {
        return $this->model
            ->whereHas('roles.users', function ($query) use ($userId) {
                $query->where('users.id', $userId);
            })
            ->get();
    }
}
