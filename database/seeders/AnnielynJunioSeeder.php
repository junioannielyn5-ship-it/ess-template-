<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AnnielynJunioSeeder extends Seeder
{
    /**
     * Seed users for Annielyn Junio with all roles for testing purposes.
     */
    public function run(): void
    {
        // For SQLite, disable foreign keys
        DB::statement('PRAGMA foreign_keys = OFF;');

        // Truncate users and employees tables
        DB::table('employees')->delete();
        DB::table('users')->delete();

        // Enable foreign keys
        DB::statement('PRAGMA foreign_keys = ON;');

        // Get required models
        $employeeRole = Role::where('role_name', 'Employee')->first();
        $managerRole = Role::where('role_name', 'Manager')->first();
        $hrAdminRole = Role::where('role_name', 'HR Admin')->first();
        $systemAdminRole = Role::where('role_name', 'System Admin')->first();
        $topManagementRole = Role::where('role_name', 'Top Management')->first();

        $hrDept = Department::where('department_name', 'Human Resources')->first();
        $itDept = Department::where('department_name', 'Information Technology')->first();
        $managerPosition = Position::where('position_name', 'Manager')->first();
        $staffPosition = Position::where('position_name', 'Staff')->first();

        // Create users for Annielyn Junio with different roles
        $users = [
            [
                'email' => 'annielyn.junio.employee@ess.test',
                'name' => 'Annielyn Junio (Employee)',
                'password' => 'yen10127',
                'role' => $employeeRole,
                'department' => $hrDept,
                'position' => $staffPosition,
                'job_title' => 'HR Staff',
                'employee_code' => 'EMP20260010',
            ],
            [
                'email' => 'annielyn.junio.manager@ess.test',
                'name' => 'Annielyn Junio (Manager)',
                'password' => 'yen10127',
                'role' => $managerRole,
                'department' => $hrDept,
                'position' => $managerPosition,
                'job_title' => 'HR Manager',
                'employee_code' => 'EMP20260011',
            ],
            [
                'email' => 'annielyn.junio.hr@ess.test',
                'name' => 'Annielyn Junio (HR Admin)',
                'password' => '123456789',
                'role' => $hrAdminRole,
                'department' => $hrDept,
                'position' => $managerPosition,
                'job_title' => 'HR Administrator',
                'employee_code' => 'EMP20260012',
            ],
            [
                'email' => 'annielyn.junio.admin@ess.test',
                'name' => 'Annielyn Junio (System Admin)',
                'password' => 'yen10127',
                'role' => $systemAdminRole,
                'department' => $itDept,
                'position' => $managerPosition,
                'job_title' => 'System Administrator',
                'employee_code' => 'EMP20260013',
            ],
            [
                'email' => 'annielyn.junio.top@ess.test',
                'name' => 'Annielyn Junio (Top Management)',
                'password' => '123456789',
                'role' => $topManagementRole,
                'department' => $hrDept,
                'position' => $managerPosition,
                'job_title' => 'Top Management',
                'employee_code' => 'EMP20260014',
            ],
        ];

        foreach ($users as $userData) {
            $user = User::updateOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'password' => Hash::make($userData['password']),
                    'role_id' => $userData['role']->role_id,
                    'status' => 'active',
                    'email_verified_at' => now(),
                ]
            );

            Employee::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'employee_code' => $userData['employee_code'],
                    'first_name' => 'Annielyn',
                    'last_name' => 'Junio',
                    'department_id' => $userData['department']->department_id,
                    'position_id' => $userData['position']->position_id,
                    'job_title' => $userData['job_title'],
                    'date_of_joining' => '2024-01-01',
                    'leave_balance' => 15.00,
                    'phone' => '+63 912 345 6789',
                    'address' => 'Manila, Philippines',
                    'status' => 'active',
                ]
            );
        }
    }
}
