<?php

namespace App\Repositories;

use App\Models\Role;
use Illuminate\Database\Eloquent\Collection;

class RoleRepository
{
    protected $model;

    public function __construct(Role $model)
    {
        $this->model = $model;
    }

    public function findById($id): ?Role
    {
        return $this->model->with('permissions')->find($id);
    }

    public function findByName($name): ?Role
    {
        return $this->model->with('permissions')->where('name', $name)->first();
    }

    public function all(): Collection
    {
        return $this->model->with('permissions')->get();
    }

    public function create(array $data): Role
    {
        return $this->model->create($data);
    }

    public function assignPermission(Role $role, $permissionId): Role
    {
        $role->permissions()->syncWithoutDetaching([$permissionId]);
        return $role->fresh('permissions');
    }

    public function removePermission(Role $role, $permissionId): Role
    {
        $role->permissions()->detach($permissionId);
        return $role->fresh('permissions');
    }
}
