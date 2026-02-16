<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UpdateSystemAdminPasswordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::where('email', 'annielyn.junio.admin@ess.test')->first();

        if ($user) {
            $user->update([
                'password' => Hash::make('yen10127'),
            ]);

            echo "Password updated successfully for Annielyn Junio (System Admin)\n";
        } else {
            echo "User not found\n";
        }
    }
}