<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UpdateAnnielynPasswordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::where('email', 'annielyn.junio.employee@ess.test')->first();

        if ($user) {
            $user->password = Hash::make('yen10127');
            $user->save();

            $this->command->info('Password updated successfully for ' . $user->name);
        } else {
            $this->command->error('User not found with email: annielyn.junio.employee@ess.test');
        }
    }
}