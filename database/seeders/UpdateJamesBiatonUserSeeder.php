<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class UpdateJamesBiatonUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $role = Role::where('role_name', 'Employee')->first();

        $user = User::where('email', 'jamesbiaton@gmail.com')->first();

        if ($user && $role) {
            $user->update([
                'role_id' => $role->role_id,
                'status' => 'active',
            ]);
        }
    }
}
