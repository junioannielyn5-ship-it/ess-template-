<?php

namespace Database\Seeders;

use App\Models\NotificationPreference;
use App\Models\User;
use Illuminate\Database\Seeder;

class NotificationPreferenceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all users that don't have notification preferences yet
        $users = User::all();

        foreach ($users as $user) {
            // Create preference if it doesn't exist
            NotificationPreference::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'in_app_enabled' => true,
                    'email_enabled' => true,
                    'request_submitted' => true,
                    'request_approved' => true,
                    'request_rejected' => true,
                    'announcement_published' => true,
                    'overdue_approval' => true,
                    'email_request_submitted' => true,
                    'email_request_approved' => true,
                    'email_request_rejected' => true,
                    'email_announcement_published' => true,
                    'email_overdue_approval' => true,
                ]
            );
        }

        $this->command->info('Notification preferences seeded successfully for '.$users->count().' users.');
    }
}
