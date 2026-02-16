<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UpdateHRAdminPasswordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::where('email', 'annielyn.junio.hr@ess.test')->first();

        if ($user) {
            $user->update([
                'password' => Hash::make('123456789'),
            ]);

            echo "Password updated successfully for Annielyn Junio (HR Admin)\n";
        } else {
            echo "User not found\n";
        }
    }
}