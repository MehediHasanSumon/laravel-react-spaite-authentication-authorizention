<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ConfigureApp extends Command
{
    protected $signature = 'app:configure';

    protected $description = 'Initial app configuration: creates user, roles, permissions, and settings';

    public function handle()
    {
        DB::beginTransaction();

        try {
            // Create user
            $user = User::updateOrCreate(
                ['email' => 'mehedi@admin.com'],
                [
                    'name' => 'Md Mehedi Hasan',
                    'password' => Hash::make('Sumon1234&@'),
                    'email_verified_at' => now(),
                    'status' => true,
                ]
            );
            $this->info("User created or updated: {$user->email}");

            // Create roles
            $roles = ['super-admin', 'admin', 'user'];
            foreach ($roles as $roleName) {
                Role::firstOrCreate(['name' => $roleName]);
            }
            $this->info('Roles created: ' . implode(', ', $roles));

            // Dynamically get model names from app/Models
            $modelPath = app_path('Models');
            $models = [];

            if (File::isDirectory($modelPath)) {
                foreach (File::files($modelPath) as $file) {
                    $filename = pathinfo($file, PATHINFO_FILENAME);
                    $models[] = Str::kebab($filename);
                }
            }

            $this->info('Models found: ' . implode(', ', $models));

            // Create permissions for each model
            $actions = ['create', 'update', 'view', 'delete'];

            foreach ($models as $model) {
                foreach ($actions as $action) {
                    Permission::firstOrCreate(['name' => "{$action}-{$model}"]);
                }
            }

            // Add extra static permissions
            $extraPermissions = [
                'create-role',
                'update-role',
                'delete-role',
                'view-role',
                'create-permission',
                'update-permission',
                'delete-permission',
                'view-permission',
            ];

            foreach ($extraPermissions as $permissionName) {
                Permission::firstOrCreate(['name' => $permissionName]);
            }

            $this->info('All permissions (dynamic and extra) created.');

            // Assign all permissions to super-admin
            $superAdminRole = Role::where('name', 'super-admin')->first();
            $superAdminRole->syncPermissions(Permission::all());
            $this->info('Assigned all permissions to super-admin role.');

            // Assign super-admin role to user
            $user->assignRole('super-admin');
            $this->info("Assigned super-admin role to user: {$user->email}");



            DB::commit();

            $this->info('🎉 App configuration completed successfully.');
        } catch (\Throwable $e) {
            DB::rollBack();
            $this->error('Something went wrong: ' . $e->getMessage());
        }
    }
}
