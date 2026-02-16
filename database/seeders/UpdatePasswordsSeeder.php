<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UpdatePasswordsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $credentials = [
            'test@example.com' => 'yen10127',
            'annielyn.junio.employee@ess.test' => 'yen10127',
            'annielyn.junio.manager@ess.test' => 'yen10127',
            'annielyn.junio.hr@ess.test' => '123456789',
            'annielyn.junio.admin@ess.test' => 'yen10127',
            'annielyn.junio.top@ess.test' => '123456789',
        ];

        foreach ($credentials as $email => $password) {
            User::where('email', $email)->update([
                'password' => Hash::make($password),
                'status' => 'active',
                'email_verified_at' => now(),
            ]);
        }
    }
}
