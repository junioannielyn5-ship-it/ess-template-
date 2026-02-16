<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Request;
use App\Models\RequestType;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SampleDataSeeder extends Seeder
{
    /**
     * Seed the application with sample data for testing.
     */
    public function run(): void
    {
        // Create Roles
        $roles = [
            ['role_name' => 'Employee', 'description' => 'Regular employee with basic access'],
            ['role_name' => 'Manager', 'description' => 'Team manager with approval capabilities'],
            ['role_name' => 'HR Admin', 'description' => 'HR administrator with full HR access'],
            ['role_name' => 'System Admin', 'description' => 'System administrator with full access'],
        ];

        foreach ($roles as $roleData) {
            Role::updateOrCreate(
                ['role_name' => $roleData['role_name']],
                $roleData
            );
        }

        $employeeRole = Role::where('role_name', 'Employee')->first();
        $managerRole = Role::where('role_name', 'Manager')->first();
        $hrAdminRole = Role::where('role_name', 'HR Admin')->first();
        $systemAdminRole = Role::where('role_name', 'System Admin')->first();

        // Create Departments
        $departments = [
            ['department_name' => 'Human Resources', 'description' => 'HR Department handling recruitment, benefits, and employee relations'],
            ['department_name' => 'Information Technology', 'description' => 'IT Department managing systems and technology infrastructure'],
            ['department_name' => 'Finance', 'description' => 'Finance Department handling accounting, budgeting, and financial planning'],
            ['department_name' => 'Operations', 'description' => 'Operations Department managing daily business operations'],
            ['department_name' => 'Marketing', 'description' => 'Marketing Department handling brand promotion and customer engagement'],
        ];

        foreach ($departments as $deptData) {
            Department::updateOrCreate(
                ['department_name' => $deptData['department_name']],
                $deptData
            );
        }

        $hrDept = Department::where('department_name', 'Human Resources')->first();
        $itDept = Department::where('department_name', 'Information Technology')->first();
        $financeDept = Department::where('department_name', 'Finance')->first();
        $opsDept = Department::where('department_name', 'Operations')->first();

        // Create Positions
        $positions = [
            ['position_name' => 'Staff', 'description' => 'Entry level position'],
            ['position_name' => 'Senior Staff', 'description' => 'Experienced staff member'],
            ['position_name' => 'Team Lead', 'description' => 'Team leader position'],
            ['position_name' => 'Manager', 'description' => 'Department manager'],
            ['position_name' => 'Director', 'description' => 'Department director'],
        ];

        foreach ($positions as $posData) {
            Position::updateOrCreate(
                ['position_name' => $posData['position_name']],
                $posData
            );
        }

        $staffPosition = Position::where('position_name', 'Staff')->first();
        $managerPosition = Position::where('position_name', 'Manager')->first();

        // Create Request Types
        $requestTypes = [
            ['type_name' => 'Annual Leave', 'description' => 'Vacation or annual leave request', 'is_active' => true],
            ['type_name' => 'Sick Leave', 'description' => 'Medical or sick leave request', 'is_active' => true],
            ['type_name' => 'Personal Leave', 'description' => 'Personal time off request', 'is_active' => true],
            ['type_name' => 'Work From Home', 'description' => 'Request to work remotely', 'is_active' => true],
            ['type_name' => 'Certificate of Employment', 'description' => 'Request for employment certificate', 'is_active' => true],
            ['type_name' => 'IT Equipment Request', 'description' => 'Request for IT equipment or software', 'is_active' => true],
            ['type_name' => 'Training Request', 'description' => 'Request for training or certification', 'is_active' => true],
        ];

        foreach ($requestTypes as $typeData) {
            RequestType::updateOrCreate(
                ['type_name' => $typeData['type_name']],
                $typeData
            );
        }

        $annualLeave = RequestType::where('type_name', 'Annual Leave')->first();
        $sickLeave = RequestType::where('type_name', 'Sick Leave')->first();
        $wfh = RequestType::where('type_name', 'Work From Home')->first();
        $coe = RequestType::where('type_name', 'Certificate of Employment')->first();

        // Create Sample Users and Employees
        // System Admin User
        $adminUser = User::updateOrCreate(
            ['email' => 'admin@ess.test'],
            [
                'name' => 'System Administrator',
                'password' => Hash::make('yen10127'),
                'role_id' => $systemAdminRole->role_id,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        $adminEmployee = Employee::updateOrCreate(
            ['user_id' => $adminUser->id],
            [
                'employee_code' => 'EMP20260001',
                'first_name' => 'System',
                'last_name' => 'Administrator',
                'department_id' => $itDept->department_id,
                'position_id' => $managerPosition->position_id,
                'job_title' => 'System Administrator',
                'date_of_joining' => '2020-01-01',
                'leave_balance' => 15.00,
                'phone' => '+63 912 000 0001',
                'address' => 'Metro Manila, Philippines',
                'status' => 'active',
            ]
        );

        // HR Admin User
        $hrUser = User::updateOrCreate(
            ['email' => 'hr@ess.test'],
            [
                'name' => 'HR Manager',
                'password' => Hash::make('yen10127'),
                'role_id' => $hrAdminRole->role_id,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        $hrEmployee = Employee::updateOrCreate(
            ['user_id' => $hrUser->id],
            [
                'employee_code' => 'EMP20260002',
                'first_name' => 'Maria',
                'middle_initial' => 'S',
                'last_name' => 'Santos',
                'department_id' => $hrDept->department_id,
                'position_id' => $managerPosition->position_id,
                'job_title' => 'HR Manager',
                'date_of_joining' => '2021-03-15',
                'leave_balance' => 12.00,
                'phone' => '+63 912 000 0002',
                'address' => 'Makati City, Philippines',
                'status' => 'active',
            ]
        );

        // Manager User
        $managerUser = User::updateOrCreate(
            ['email' => 'manager@ess.test'],
            [
                'name' => 'Juan Dela Cruz',
                'password' => Hash::make('yen10127'),
                'role_id' => $managerRole->role_id,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        $managerEmployee = Employee::updateOrCreate(
            ['user_id' => $managerUser->id],
            [
                'employee_code' => 'EMP20260003',
                'first_name' => 'Juan',
                'middle_initial' => 'D',
                'last_name' => 'Dela Cruz',
                'department_id' => $itDept->department_id,
                'position_id' => $managerPosition->position_id,
                'job_title' => 'IT Manager',
                'date_of_joining' => '2019-06-01',
                'leave_balance' => 10.00,
                'phone' => '+63 912 000 0003',
                'address' => 'Quezon City, Philippines',
                'status' => 'active',
            ]
        );

        // Regular Employee Users
        $employees = [
            [
                'email' => 'employee1@ess.test',
                'name' => 'Pedro Reyes',
                'first_name' => 'Pedro',
                'middle_initial' => 'R',
                'last_name' => 'Reyes',
                'department_id' => $itDept->department_id,
                'manager_id' => $managerEmployee->employee_id,
                'code' => 'EMP20260004',
            ],
            [
                'email' => 'employee2@ess.test',
                'name' => 'Ana Garcia',
                'first_name' => 'Ana',
                'middle_initial' => 'G',
                'last_name' => 'Garcia',
                'department_id' => $financeDept->department_id,
                'manager_id' => null,
                'code' => 'EMP20260005',
            ],
            [
                'email' => 'employee3@ess.test',
                'name' => 'Carlos Mendoza',
                'first_name' => 'Carlos',
                'middle_initial' => 'M',
                'last_name' => 'Mendoza',
                'department_id' => $opsDept->department_id,
                'manager_id' => null,
                'code' => 'EMP20260006',
            ],
        ];

        $employeeRecords = [];
        foreach ($employees as $empData) {
            $user = User::updateOrCreate(
                ['email' => $empData['email']],
                [
                    'name' => $empData['name'],
                    'password' => Hash::make('yen10127'),
                    'role_id' => $employeeRole->role_id,
                    'status' => 'active',
                    'email_verified_at' => now(),
                ]
            );

            $employeeRecords[] = Employee::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'employee_code' => $empData['code'],
                    'first_name' => $empData['first_name'],
                    'middle_initial' => $empData['middle_initial'],
                    'last_name' => $empData['last_name'],
                    'department_id' => $empData['department_id'],
                    'position_id' => $staffPosition->position_id,
                    'manager_id' => $empData['manager_id'],
                    'job_title' => 'Staff',
                    'date_of_joining' => '2023-01-15',
                    'leave_balance' => 15.00,
                    'phone' => '+63 912 000 '.rand(1000, 9999),
                    'address' => 'Metro Manila, Philippines',
                    'status' => 'active',
                ]
            );
        }

        // Create Sample Requests
        $pedro = $employeeRecords[0];
        $ana = $employeeRecords[1];
        $carlos = $employeeRecords[2];

        // Pending requests
        Request::updateOrCreate(
            ['employee_id' => $pedro->employee_id, 'subject' => 'Annual Leave - Family Vacation'],
            [
                'request_type_id' => $annualLeave->request_type_id,
                'status' => 'pending',
                'subject' => 'Annual Leave - Family Vacation',
                'description' => 'Requesting 5 days leave for family vacation to Boracay.',
                'submitted_at' => now()->subDays(2),
            ]
        );

        Request::updateOrCreate(
            ['employee_id' => $ana->employee_id, 'subject' => 'Work From Home - Internet Installation'],
            [
                'request_type_id' => $wfh->request_type_id,
                'status' => 'pending',
                'subject' => 'Work From Home - Internet Installation',
                'description' => 'Requesting to work from home on Feb 15 due to scheduled internet installation at home.',
                'submitted_at' => now()->subDays(1),
            ]
        );

        Request::updateOrCreate(
            ['employee_id' => $carlos->employee_id, 'subject' => 'Certificate of Employment Request'],
            [
                'request_type_id' => $coe->request_type_id,
                'status' => 'pending',
                'subject' => 'Certificate of Employment Request',
                'description' => 'Need COE for visa application.',
                'submitted_at' => now()->subHours(5),
            ]
        );

        // Approved requests
        Request::updateOrCreate(
            ['employee_id' => $pedro->employee_id, 'subject' => 'Sick Leave - Flu'],
            [
                'request_type_id' => $sickLeave->request_type_id,
                'status' => 'approved',
                'subject' => 'Sick Leave - Flu',
                'description' => 'Was sick with flu, needed 2 days rest.',
                'submitted_at' => now()->subDays(10),
                'completed_at' => now()->subDays(9),
            ]
        );

        Request::updateOrCreate(
            ['employee_id' => $ana->employee_id, 'subject' => 'Personal Leave - Medical Checkup'],
            [
                'request_type_id' => RequestType::where('type_name', 'Personal Leave')->first()->request_type_id,
                'status' => 'approved',
                'subject' => 'Personal Leave - Medical Checkup',
                'description' => 'Annual medical checkup appointment.',
                'submitted_at' => now()->subDays(15),
                'completed_at' => now()->subDays(14),
            ]
        );

        // Rejected request
        Request::updateOrCreate(
            ['employee_id' => $carlos->employee_id, 'subject' => 'Annual Leave - Holiday'],
            [
                'request_type_id' => $annualLeave->request_type_id,
                'status' => 'rejected',
                'subject' => 'Annual Leave - Holiday',
                'description' => 'Requesting leave during peak season.',
                'submitted_at' => now()->subDays(20),
                'completed_at' => now()->subDays(18),
            ]
        );

        // Create Sample Announcements
        Announcement::updateOrCreate(
            ['title' => 'Welcome to the New ESS System!'],
            [
                'message' => "We are excited to announce the launch of our new Employee Self-Service (ESS) Portal! This system will make it easier for you to submit requests, track approvals, and stay updated with company announcements.\n\nKey Features:\n- Submit leave and other HR requests online\n- Track request status in real-time\n- Receive notifications on approvals\n- View company announcements\n\nIf you have any questions, please contact the HR department.",
                'target_type' => 'all',
                'is_active' => true,
                'published_by' => $hrEmployee->employee_id,
                'published_at' => now()->subDays(1),
            ]
        );

        Announcement::updateOrCreate(
            ['title' => 'Holiday Schedule 2026'],
            [
                'message' => "Please be informed of the following holiday schedule for 2026:\n\n- February 25 (Wed) - EDSA Revolution Anniversary\n- April 9 (Thu) - Araw ng Kagitingan\n- April 17-18 (Fri-Sat) - Maundy Thursday & Good Friday\n- May 1 (Fri) - Labor Day\n- June 12 (Fri) - Independence Day\n- November 30 (Mon) - Bonifacio Day\n- December 25 (Fri) - Christmas Day\n- December 30 (Wed) - Rizal Day\n\nPlease plan your leaves accordingly.",
                'target_type' => 'all',
                'is_active' => true,
                'published_by' => $hrEmployee->employee_id,
                'published_at' => now()->subDays(5),
            ]
        );

        Announcement::updateOrCreate(
            ['title' => 'IT Department - System Maintenance Notice'],
            [
                'message' => "Attention IT Department:\n\nScheduled maintenance will be performed on our servers this Saturday, February 15, 2026, from 10:00 PM to 2:00 AM.\n\nDuring this time, the following services may be temporarily unavailable:\n- Email services\n- VPN access\n- Internal applications\n\nPlease save your work and log out before the maintenance window. We apologize for any inconvenience.",
                'target_type' => 'department',
                'target_department_id' => $itDept->department_id,
                'is_active' => true,
                'published_by' => $adminEmployee->employee_id,
                'published_at' => now()->subHours(12),
            ]
        );

        // Create sample attendance records for the last 30 days
        $employees = Employee::all();
        $statuses = ['present', 'absent', 'late'];

        for ($i = 0; $i < 30; $i++) {
            $date = now()->subDays($i)->toDateString();
            
            foreach ($employees as $employee) {
                // Skip weekends for simplicity
                if (now()->subDays($i)->isWeekend()) {
                    continue;
                }

                $status = $statuses[array_rand($statuses)];
                
                $clockIn = null;
                $clockOut = null;
                
                if ($status === 'present') {
                    $clockIn = '08:00:00';
                    $clockOut = '17:00:00';
                } elseif ($status === 'late') {
                    $clockIn = '09:30:00';
                    $clockOut = '17:00:00';
                }
                // For absent, leave null

                Attendance::updateOrCreate(
                    [
                        'employee_id' => $employee->employee_id,
                        'date' => $date,
                    ],
                    [
                        'clock_in' => $clockIn,
                        'clock_out' => $clockOut,
                        'status' => $status,
                        'notes' => null,
                    ]
                );
            }
        }

        $this->command->info('Sample data seeded successfully!');
        $this->command->info('');
        $this->command->info('Test Accounts (password: password):');
        $this->command->info('- admin@ess.test (System Admin)');
        $this->command->info('- hr@ess.test (HR Admin)');
        $this->command->info('- manager@ess.test (Manager)');
        $this->command->info('- employee1@ess.test (Employee)');
        $this->command->info('- employee2@ess.test (Employee)');
        $this->command->info('- employee3@ess.test (Employee)');
    }
}
