<?php

namespace App\Repositories;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class UserRepository
{
    protected $model;

    public function __construct(User $model)
    {
        $this->model = $model;
    }

    public function findById($id): ?User
    {
        return $this->model->with(['roles.permissions'])->find($id);
    }

    public function findByEmail($email): ?User
    {
        return $this->model->with(['roles.permissions'])->where('email', $email)->first();
    }

    public function create(array $data): User
    {
        return $this->model->create($data);
    }

    public function update(User $user, array $data): User
    {
        $user->update($data);
        return $user->fresh();
    }

    public function delete(User $user): bool
    {
        return $user->delete();
    }

    public function all(): Collection
    {
        return $this->model->with(['roles.permissions'])->get();
    }

    public function paginate($perPage = 15)
    {
        return $this->model->with(['roles.permissions'])->paginate($perPage);
    }

    public function assignRole(User $user, $roleId): User
    {
        $user->roles()->syncWithoutDetaching([$roleId]);
        return $user->fresh(['roles.permissions']);
    }

    public function removeRole(User $user, $roleId): User
    {
        $user->roles()->detach($roleId);
        return $user->fresh(['roles.permissions']);
    }

    public function getUserPermissions(User $user): Collection
    {
        return $user->roles()
            ->with('permissions')
            ->get()
            ->pluck('permissions')
            ->flatten()
            ->unique('id');
    }
}
