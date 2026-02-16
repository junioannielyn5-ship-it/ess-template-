<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TestUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('users')->updateOrInsert(
            ['email' => 'test@test.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('yen10127'),
                'email_verified_at' => now(),
            ]
        );
    }
}
