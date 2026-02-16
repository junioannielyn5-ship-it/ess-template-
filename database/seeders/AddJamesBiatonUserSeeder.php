<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AddJamesBiatonUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $employeeRole = Role::where('role_name', 'Employee')->first();

        User::updateOrCreate(
            ['email' => 'jamesbiaton@gmail.com'],
            [
                'name' => 'James Biaton',
                'password' => Hash::make('123456789'),
                'role_id' => $employeeRole?->role_id,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
    }
}
