<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AttendanceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get some employee IDs
        $employees = DB::table('employees')->pluck('employee_id')->take(10)->toArray();

        if (empty($employees)) {
            return;
        }

        $attendanceRecords = [];

        // Generate attendance for the last 30 days
        for ($i = 0; $i < 30; $i++) {
            $date = Carbon::now()->subDays($i)->toDateString();

            foreach ($employees as $employeeId) {
                // Randomly decide if employee worked that day
                if (rand(1, 10) <= 8) { // 80% chance of working
                    $clockInHour = rand(8, 10); // 8-10 AM
                    $clockInMinute = rand(0, 59);
                    $clockIn = sprintf('%02d:%02d:00', $clockInHour, $clockInMinute);

                    $workHours = rand(7, 10); // 7-10 hours
                    $clockOutHour = $clockInHour + $workHours;
                    $clockOutMinute = rand(0, 59);
                    $clockOut = sprintf('%02d:%02d:00', min($clockOutHour, 18), $clockOutMinute); // Max 6 PM

                    $status = 'present';
                    if ($clockInHour > 9) {
                        $status = 'late';
                    }

                    $attendanceRecords[] = [
                        'employee_id' => $employeeId,
                        'date' => $date,
                        'clock_in' => $clockIn,
                        'clock_out' => $clockOut,
                        'status' => $status,
                        'hours_worked' => $workHours + ($clockOutMinute - $clockInMinute) / 60,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                } else {
                    // Absent
                    $attendanceRecords[] = [
                        'employee_id' => $employeeId,
                        'date' => $date,
                        'clock_in' => null,
                        'clock_out' => null,
                        'status' => 'absent',
                        'hours_worked' => 0,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
            }
        }

        DB::table('attendances')->insert($attendanceRecords);
    }
}