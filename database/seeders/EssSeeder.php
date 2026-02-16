<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class EssSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create roles
        $roles = [
            ['role_name' => 'Employee', 'description' => 'Submits requests and views own records'],
            ['role_name' => 'Manager', 'description' => 'Approves requests for assigned employees/team'],
            ['role_name' => 'Manager/Supervisor', 'description' => 'Supervises team operations and handles initial approvals'],
            ['role_name' => 'HR Admin', 'description' => 'Manages employees, handles approvals, publishes announcements, exports reports'],
            ['role_name' => 'System Admin', 'description' => 'Manages system configuration, roles, and permissions'],
            ['role_name' => 'IT/System Admin', 'description' => 'Handles user provisioning, access control, and system settings'],
            ['role_name' => 'Top Management', 'description' => 'High-level reporting and visibility across the organization'],
        ];

        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(
                ['role_name' => $role['role_name']],
                $role
            );
        }

        // Create departments
        $departments = [
            ['department_name' => 'Human Resources', 'description' => 'HR Department'],
            ['department_name' => 'Information Technology', 'description' => 'IT Department'],
            ['department_name' => 'Finance', 'description' => 'Finance Department'],
            ['department_name' => 'Marketing', 'description' => 'Marketing Department'],
            ['department_name' => 'Operations', 'description' => 'Operations Department'],
        ];

        foreach ($departments as $department) {
            DB::table('departments')->updateOrInsert(
                ['department_name' => $department['department_name']],
                $department
            );
        }

        // Create request types
        $requestTypes = [
            [
                'type_name' => 'Leave Request',
                'description' => 'Request for annual, sick, or other types of leave',
                'requires_approval' => true,
                'approval_levels' => 2,
                'form_fields' => json_encode([
                    ['name' => 'leave_type', 'type' => 'select', 'label' => 'Leave Type', 'required' => true],
                    ['name' => 'start_date', 'type' => 'date', 'label' => 'Start Date', 'required' => true],
                    ['name' => 'end_date', 'type' => 'date', 'label' => 'End Date', 'required' => true],
                    ['name' => 'reason', 'type' => 'textarea', 'label' => 'Reason', 'required' => true],
                    ['name' => 'contact_during_leave', 'type' => 'text', 'label' => 'Contact During Leave', 'required' => false],
                    ['name' => 'emergency_contact', 'type' => 'text', 'label' => 'Emergency Contact', 'required' => false],
                ]),
                'is_active' => true,
            ],
            [
                'type_name' => 'Document Request',
                'description' => 'Request for salary certificates, employment letters, etc.',
                'requires_approval' => true,
                'approval_levels' => 1,
                'form_fields' => json_encode([
                    ['name' => 'document_type', 'type' => 'select', 'label' => 'Document Type', 'required' => true],
                    ['name' => 'purpose', 'type' => 'textarea', 'label' => 'Purpose', 'required' => true],
                    ['name' => 'urgency', 'type' => 'select', 'label' => 'Urgency', 'required' => true],
                ]),
                'is_active' => true,
            ],
            [
                'type_name' => 'Profile Update',
                'description' => 'Request to update personal information',
                'requires_approval' => true,
                'approval_levels' => 1,
                'form_fields' => json_encode([
                    ['name' => 'field_to_update', 'type' => 'select', 'label' => 'Field to Update', 'required' => true],
                    ['name' => 'new_value', 'type' => 'text', 'label' => 'New Value', 'required' => true],
                    ['name' => 'reason', 'type' => 'textarea', 'label' => 'Reason for Change', 'required' => true],
                ]),
                'is_active' => true,
            ],
            [
                'type_name' => 'General HR Concern',
                'description' => 'General inquiries, complaints, or suggestions',
                'requires_approval' => false,
                'approval_levels' => 0,
                'form_fields' => json_encode([
                    ['name' => 'category', 'type' => 'select', 'label' => 'Category', 'required' => true],
                    ['name' => 'subject', 'type' => 'text', 'label' => 'Subject', 'required' => true],
                    ['name' => 'description', 'type' => 'textarea', 'label' => 'Description', 'required' => true],
                    ['name' => 'priority', 'type' => 'select', 'label' => 'Priority', 'required' => true],
                ]),
                'is_active' => true,
            ],
        ];

        foreach ($requestTypes as $requestType) {
            DB::table('request_types')->updateOrInsert(
                ['type_name' => $requestType['type_name']],
                $requestType
            );
        }

        // Create sample users and employees
        $hrRoleId = DB::table('roles')->where('role_name', 'HR Admin')->value('role_id');
        $managerRoleId = DB::table('roles')->where('role_name', 'Manager')->value('role_id');
        $employeeRoleId = DB::table('roles')->where('role_name', 'Employee')->value('role_id');
        $systemAdminRoleId = DB::table('roles')->where('role_name', 'System Admin')->value('role_id');
        $hrDeptId = DB::table('departments')->where('department_name', 'Human Resources')->value('department_id');
        $itDeptId = DB::table('departments')->where('department_name', 'Information Technology')->value('department_id');

        // Create HR Admin
        $hrUserId = DB::table('users')->updateOrInsert(
            ['email' => 'hr.admin@company.com'],
            [
                'name' => 'HR Admin',
                'password' => Hash::make('yen10127'),
                'role_id' => $hrRoleId,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        // Get the user ID after insert/update
        $hrUserId = DB::table('users')->where('email', 'hr.admin@company.com')->value('id');

        DB::table('employees')->updateOrInsert(
            ['user_id' => $hrUserId],
            [
                'employee_code' => 'HR001',
                'first_name' => 'HR',
                'last_name' => 'Admin',
                'department_id' => $hrDeptId,
                'job_title' => 'HR Manager',
                'date_of_joining' => '2020-01-01',
                'leave_balance' => 25.0,
                'status' => 'active',
            ]
        );

        // Create System Admin
        $systemAdminUserId = DB::table('users')->updateOrInsert(
            ['email' => 'system.admin@company.com'],
            [
                'name' => 'System Admin',
                'password' => Hash::make('yen10127'),
                'role_id' => $systemAdminRoleId,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        // Get the user ID after insert/update
        $systemAdminUserId = DB::table('users')->where('email', 'system.admin@company.com')->value('id');

        DB::table('employees')->updateOrInsert(
            ['user_id' => $systemAdminUserId],
            [
                'employee_code' => 'SYSADM001',
                'first_name' => 'System',
                'last_name' => 'Admin',
                'department_id' => $itDeptId,
                'job_title' => 'System Administrator',
                'date_of_joining' => '2018-01-01',
                'leave_balance' => 22.0,
                'status' => 'active',
            ]
        );

        // Create IT Manager
        $itManagerUserId = DB::table('users')->updateOrInsert(
            ['email' => 'it.manager@company.com'],
            [
                'name' => 'IT Manager',
                'password' => Hash::make('yen10127'),
                'role_id' => $managerRoleId,
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        // Get the user ID after insert/update
        $itManagerUserId = DB::table('users')->where('email', 'it.manager@company.com')->value('id');

        $itManagerId = DB::table('employees')->updateOrInsert(
            ['user_id' => $itManagerUserId],
            [
                'employee_code' => 'IT001',
                'first_name' => 'IT',
                'last_name' => 'Manager',
                'department_id' => $itDeptId,
                'job_title' => 'IT Manager',
                'date_of_joining' => '2019-06-01',
                'leave_balance' => 20.0,
                'status' => 'active',
            ]
        );

        // Get the employee ID after insert/update
        $itManagerId = DB::table('employees')->where('user_id', $itManagerUserId)->value('employee_id');

        // Create sample employees
        $employees = [
            [
                'name' => 'John Doe',
                'email' => 'john.doe@company.com',
                'employee_code' => 'IT002',
                'first_name' => 'John',
                'last_name' => 'Doe',
                'department_id' => $itDeptId,
                'manager_id' => $itManagerId,
                'job_title' => 'Software Developer',
                'date_of_joining' => '2021-03-15',
                'leave_balance' => 15.0,
            ],
            [
                'name' => 'Jane Smith',
                'email' => 'jane.smith@company.com',
                'employee_code' => 'IT003',
                'first_name' => 'Jane',
                'last_name' => 'Smith',
                'department_id' => $itDeptId,
                'manager_id' => $itManagerId,
                'job_title' => 'UI/UX Designer',
                'date_of_joining' => '2022-01-10',
                'leave_balance' => 18.0,
            ],
        ];

        foreach ($employees as $employee) {
            $userId = DB::table('users')->updateOrInsert(
                ['email' => $employee['email']],
                [
                    'name' => $employee['name'],
                    'password' => Hash::make('yen10127'),
                    'role_id' => $employeeRoleId,
                    'status' => 'active',
                    'email_verified_at' => now(),
                ]
            );

            // Get the user ID after insert/update
            $userId = DB::table('users')->where('email', $employee['email'])->value('id');

            unset($employee['name'], $employee['email']);
            $employee['user_id'] = $userId;
            $employee['status'] = 'active';

            DB::table('employees')->updateOrInsert(
                ['user_id' => $userId],
                $employee
            );
        }

        // Create sample announcements
        $hrEmployeeId = DB::table('employees')->where('employee_code', 'HR001')->value('employee_id');

        $announcements = [
            [
                'title' => 'Welcome to the New ESS Portal!',
                'message' => 'We are excited to launch our new Employee Self-Service portal. This system will streamline all your HR requests and keep you informed about company updates.',
                'target_type' => 'all',
                'published_by' => $hrEmployeeId,
                'is_active' => true,
            ],
            [
                'title' => 'Annual Leave Policy Reminder',
                'message' => 'Please remember that all leave requests must be submitted at least 2 weeks in advance. Emergency leave can be requested with shorter notice.',
                'target_type' => 'all',
                'published_by' => $hrEmployeeId,
                'is_active' => true,
            ],
            [
                'title' => 'IT Department Meeting',
                'message' => 'There will be an IT department meeting on Friday at 2 PM in Conference Room A. All IT staff are required to attend.',
                'target_type' => 'department',
                'target_department_id' => $itDeptId,
                'published_by' => $itManagerId,
                'is_active' => true,
            ],
        ];

        foreach ($announcements as $announcement) {
            DB::table('announcements')->updateOrInsert(
                ['title' => $announcement['title']],
                $announcement
            );
        }
    }
}
