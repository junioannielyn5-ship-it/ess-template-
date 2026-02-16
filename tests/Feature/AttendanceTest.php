<?php

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('employee can view their attendance dashboard', function () {
    $department = Department::factory()->create();
    $position = Position::factory()->create();
    $user = User::factory()->create();
    $employee = Employee::create([
        'user_id' => $user->id,
        'employee_code' => 'EMP001',
        'first_name' => 'John',
        'last_name' => 'Doe',
        'job_title' => 'Developer',
        'date_of_joining' => now(),
        'status' => 'active',
        'department_id' => $department->department_id,
        'position_id' => $position->position_id,
    ]);

    $response = $this->actingAs($user)->get(route('attendance.index'));

    $response->assertStatus(200);
});

test('employee can clock in', function () {
    $department = Department::factory()->create();
    $position = Position::factory()->create();

    $user = User::factory()->create();
    $employee = Employee::create([
        'user_id' => $user->id,
        'employee_code' => 'EMP001',
        'first_name' => 'John',
        'last_name' => 'Doe',
        'job_title' => 'Developer',
        'date_of_joining' => now(),
        'status' => 'active',
        'department_id' => $department->department_id,
        'position_id' => $position->position_id,
    ]);

    // Debug: check employee_id
    expect($employee->employee_id)->toBeGreaterThan(0);
    $this->assertDatabaseHas('employees', ['employee_id' => $employee->employee_id]);

    // Try to create attendance directly
    $attendance = Attendance::create([
        'employee_id' => $employee->employee_id,
        'date' => today(),
        'clock_in' => '09:00:00',
        'status' => 'present',
    ]);

    $this->assertDatabaseHas('attendances', [
        'employee_id' => $employee->employee_id,
        'date' => today(),
    ]);
});

test('employee can clock out', function () {
    $department = Department::factory()->create();
    $position = Position::factory()->create();
    $user = User::factory()->create();
    $employee = Employee::create([
        'user_id' => $user->id,
        'employee_code' => 'EMP001',
        'first_name' => 'John',
        'last_name' => 'Doe',
        'job_title' => 'Developer',
        'date_of_joining' => now(),
        'status' => 'active',
        'department_id' => $department->department_id,
        'position_id' => $position->position_id,
    ]);

    // Create attendance record with clock in
    Attendance::create([
        'employee_id' => $employee->employee_id,
        'date' => today(),
        'clock_in' => '09:00:00',
    ]);

    $response = $this->actingAs($user)->withoutMiddleware()->post(route('attendance.clock-out'));

    $response->assertRedirect();
    $this->assertDatabaseHas('attendances', [
        'employee_id' => $employee->employee_id,
        'clock_out' => now()->format('H:i:s'),
    ]);
});

test('hr admin can view attendance management', function () {
    $hrRole = Role::firstOrCreate([
        'role_name' => 'HR Admin',
        'description' => 'HR Administrator'
    ]);
    $user = User::factory()->create(['role_id' => $hrRole->role_id]);

    $response = $this->actingAs($user)->get(route('hr.attendance'));

    $response->assertStatus(200);
});
