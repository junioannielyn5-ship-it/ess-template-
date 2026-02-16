<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UpdateTopManagementPasswordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::where('email', 'annielyn.junio.top@ess.test')->first();

        if ($user) {
            $user->update([
                'password' => Hash::make('123456789'),
            ]);

            echo "Password updated successfully for Annielyn Junio (Top Management)\n";
        } else {
            echo "User not found\n";
        }
    }
}