<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class RolesPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Role::firstOrCreate(['name' => 'admin'], ['label' => 'Administrator']);
        $user = Role::firstOrCreate(['name' => 'user'], ['label' => 'User']);

        $pCreate = Permission::firstOrCreate(['name' => 'create_request'], ['label' => 'Create Access Request']);
        $pApprove = Permission::firstOrCreate(['name' => 'approve_dapp'], ['label' => 'Approve DApp']);
        $pView = Permission::firstOrCreate(['name' => 'view_logs'], ['label' => 'View Logs']);

        // assign permissions
        $admin->permissions()->syncWithoutDetaching([$pCreate->id, $pApprove->id, $pView->id]);
        $user->permissions()->syncWithoutDetaching([$pCreate->id]);

        // create admin user
        $adminUser = User::firstOrCreate(['email' => 'admin@example.com'], [
            'name' => 'Admin',
            'password' => Hash::make('password'),
        ]);
        $adminUser->assignRole($admin);

        $normal = User::firstOrCreate(['email' => 'user@example.com'], [
            'name' => 'Normal User',
            'password' => Hash::make('password'),
        ]);
        $normal->assignRole($user);
    }
}
