<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Check if the test user already exists
        if (! User::where('email', 'test@example.com')->exists()) {
            User::create([
                'name' => 'Test User',
                'email' => 'test@example.com',
                'password' => Hash::make('yen10127'),
                'status' => 'active',
                'email_verified_at' => now(),
            ]);
        }

        // Seed roles
        $roles = [
            ['role_name' => 'Employee', 'description' => 'Requestors, profile owners'],
            ['role_name' => 'Manager', 'description' => 'Approvers'],
            ['role_name' => 'HR Admin', 'description' => 'Administrators, final approvers, record keepers'],
            ['role_name' => 'System Admin', 'description' => 'User provisioning, access, settings'],
            ['role_name' => 'Top Management', 'description' => 'High-level reporting/visibility'],
        ];

        foreach ($roles as $role) {
            if (! Role::where('role_name', $role['role_name'])->exists()) {
                Role::create($role);
            }
        }

        // Seed notification preferences for all users
        $this->call(NotificationPreferenceSeeder::class);

        // Seed sample data (departments, positions, etc.)
        $this->call(SampleDataSeeder::class);

        // Seed Annielyn Junio users with all roles
        $this->call(AnnielynJunioSeeder::class);

        // Normalize seeded credentials so login remains predictable
        $this->call(UpdatePasswordsSeeder::class);

        // Seed James Biaton account and assign regular user role/status
        $this->call(AddJamesBiatonUserSeeder::class);
        $this->call(UpdateJamesBiatonUserSeeder::class);
    }
}
