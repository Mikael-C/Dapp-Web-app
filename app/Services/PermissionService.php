<?php

namespace App\Services;

use App\Repositories\PermissionRepository;
use App\Repositories\RoleRepository;
use App\Repositories\UserRepository;

class PermissionService
{
    protected $permissionRepository;
    protected $roleRepository;
    protected $userRepository;

    public function __construct(
        PermissionRepository $permissionRepository,
        RoleRepository $roleRepository,
        UserRepository $userRepository
    ) {
        $this->permissionRepository = $permissionRepository;
        $this->roleRepository = $roleRepository;
        $this->userRepository = $userRepository;
    }

    public function userHasPermission($userId, $permissionName)
    {
        $user = $this->userRepository->findById($userId);
        if (!$user) return false;

        return $user->roles()
            ->whereHas('permissions', function ($q) use ($permissionName) {
                $q->where('name', $permissionName);
            })
            ->exists();
    }

    public function userHasAnyPermission($userId, array $permissions)
    {
        $user = $this->userRepository->findById($userId);
        if (!$user) return false;

        return $user->roles()
            ->whereHas('permissions', function ($q) use ($permissions) {
                $q->whereIn('name', $permissions);
            })
            ->exists();
    }

    public function userHasAllPermissions($userId, array $permissions)
    {
        $user = $this->userRepository->findById($userId);
        if (!$user) return false;

        foreach ($permissions as $permission) {
            if (!$this->userHasPermission($userId, $permission)) {
                return false;
            }
        }
        return true;
    }

    public function userHasRole($userId, $roleName)
    {
        $user = $this->userRepository->findById($userId);
        if (!$user) return false;

        return $user->roles()->where('name', $roleName)->exists();
    }

    public function getUserPermissions($userId)
    {
        return $this->permissionRepository->getUserPermissions($userId);
    }

    public function getAllPermissions()
    {
        return $this->permissionRepository->all();
    }

    public function createPermission(array $data)
    {
        return $this->permissionRepository->create($data);
    }

    public function assignPermissionToRole($roleId, $permissionId)
    {
        $role = $this->roleRepository->findById($roleId);
        if (!$role) {
            throw new \Exception('Role not found', 404);
        }

        return $this->roleRepository->assignPermission($role, $permissionId);
    }

    public function removePermissionFromRole($roleId, $permissionId)
    {
        $role = $this->roleRepository->findById($roleId);
        if (!$role) {
            throw new \Exception('Role not found', 404);
        }

        return $this->roleRepository->removePermission($role, $permissionId);
    }

    public function evaluateAccessDecision($userId, $action, $resource)
    {
        // ABAC-style evaluation
        // Can be extended for more complex rules
        
        $requiredPermission = "{$action}_{$resource}";
        return $this->userHasPermission($userId, $requiredPermission);
    }
}
