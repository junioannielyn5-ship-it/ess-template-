<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UpdateManagerPasswordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::where('email', 'annielyn.junio.manager@ess.test')->first();

        if ($user) {
            $user->update([
                'password' => Hash::make('yen10127'),
            ]);

            echo "Password updated successfully for Annielyn Junio (Manager)\n";
        } else {
            echo "User not found\n";
        }
    }
}