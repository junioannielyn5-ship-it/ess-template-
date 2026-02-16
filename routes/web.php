<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

use App\Http\Controllers\AIAssistantController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\HRController;
use App\Http\Controllers\ManagementController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ReportingController;
use App\Http\Controllers\RequestController;
use App\Http\Controllers\UserPasswordResetController;

// =====================================================
// AUTHENTICATED ROUTES - All authenticated users
// =====================================================
Route::middleware(['auth', 'verified'])->group(function () {
    // Dashboard - accessible to all authenticated users
    Route::get('dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // Announcements - View (all users can view)
    Route::get('announcements', [AnnouncementController::class, 'index'])
        ->name('announcements.index');

    Route::get('announcements/{announcement}', [AnnouncementController::class, 'show'])
        ->name('announcements.show');

    Route::get('announcements/{announcement}/attachments/{attachment}/download', [AnnouncementController::class, 'downloadAttachment'])
        ->name('announcements.attachments.download');

    // Notification routes (all users)
    Route::get('notifications', [NotificationController::class, 'index'])
        ->name('notifications.index');

    Route::get('notifications/preferences', function () {
        return Inertia::render('notifications/preferences');
    })->name('notifications.preferences');

    // Attendance routes (all employees)
    Route::get('attendance', [AttendanceController::class, 'index'])
        ->name('attendance.index');

    Route::post('attendance/clock-in', [AttendanceController::class, 'clockIn'])
        ->name('attendance.clock-in');

    Route::post('attendance/clock-out', [AttendanceController::class, 'clockOut'])
        ->name('attendance.clock-out');

    // Notification API endpoints
    Route::prefix('api/notifications')->group(function () {
        Route::get('recent', [NotificationController::class, 'getRecent'])
            ->name('notifications.get-recent');

        Route::get('unread-count', [NotificationController::class, 'unreadCount'])
            ->name('notifications.unread-count');

        Route::post('{notification}/read', [NotificationController::class, 'markAsRead'])
            ->name('notifications.mark-as-read');

        Route::post('{notification}/unread', [NotificationController::class, 'markAsUnread'])
            ->name('notifications.mark-as-unread');

        Route::post('mark-all-read', [NotificationController::class, 'markAllAsRead'])
            ->name('notifications.mark-all-as-read');

        Route::delete('{notification}', [NotificationController::class, 'destroy'])
            ->name('notifications.destroy');

        Route::delete('/', [NotificationController::class, 'destroyAll'])
            ->name('notifications.destroy-all');

        Route::get('preferences', [NotificationController::class, 'getPreferences'])
            ->name('notifications.get-preferences');

        Route::post('preferences', [NotificationController::class, 'updatePreferences'])
            ->name('notifications.update-preferences');
    });

    // AI Assistant API endpoints
    Route::prefix('api/ai')->group(function () {
        Route::post('query', [AIAssistantController::class, 'query'])
            ->name('ai.query');

        Route::get('capabilities', [AIAssistantController::class, 'capabilities'])
            ->name('ai.capabilities');
    });
});

// =====================================================
// EMPLOYEE SELF-SERVICE ROUTES - All employees+
// =====================================================
Route::middleware(['auth', 'verified', 'role:Employee,Manager,HR Admin,System Admin,Top Management'])->group(function () {
    // Own requests management
    Route::get('requests', [RequestController::class, 'index'])
        ->name('requests.index');

    Route::get('requests/create', [RequestController::class, 'createGeneral'])
        ->name('requests.create');

    Route::post('requests', [RequestController::class, 'storeGeneral'])
        ->name('requests.store');

    Route::get('requests/leave', [RequestController::class, 'create'])
        ->name('requests.leave.create');

    Route::post('requests/leave', [RequestController::class, 'store'])
        ->name('requests.leave.store');

    Route::get('requests/{request}', [RequestController::class, 'show'])
        ->name('requests.show');

    Route::get('requests/{request}/edit', [RequestController::class, 'edit'])
        ->name('requests.edit');

    Route::put('requests/{requestModel}', [RequestController::class, 'update'])
        ->name('requests.update');

    Route::delete('requests/{request}', [RequestController::class, 'destroy'])
        ->name('requests.destroy');

    Route::post('requests/{request}/submit', [RequestController::class, 'submit'])
        ->name('requests.submit');

    Route::post('requests/{request}/cancel', [RequestController::class, 'cancel'])
        ->name('requests.cancel');
});

// =====================================================
// MANAGER ROUTES - Managers and above
// =====================================================
Route::middleware(['auth', 'verified', 'role:Manager,Manager/Supervisor,HR Admin,System Admin,IT/System Admin,Top Management'])->group(function () {
    // Manager Dashboard
    Route::get('manager', [ManagementController::class, 'dashboard'])
        ->name('manager.dashboard');

    // Approval queue for team requests
    Route::get('approval-queue', [RequestController::class, 'approvalQueue'])
        ->name('requests.approval-queue');

    // Alias for team requests (used by frontend navigation)
    Route::get('requests/team', [RequestController::class, 'approvalQueue'])
        ->name('requests.team');

    Route::post('requests/{requestModel}/approve', [RequestController::class, 'approve'])
        ->name('requests.approve');

    Route::post('requests/{requestModel}/reject', [RequestController::class, 'reject'])
        ->name('requests.reject');
});

// =====================================================
// HR ADMIN ROUTES - HR Admin, System Admin, Top Management, and Managers (read-only)
// =====================================================
Route::middleware(['auth', 'verified', 'role:Manager,Manager/Supervisor,HR Admin,System Admin,IT/System Admin,Top Management'])->group(function () {
    // HR Dashboard
    Route::get('hr', [HRController::class, 'dashboard'])
        ->name('hr.dashboard');

    // HR Employee Management
    Route::get('hr/employees', [HRController::class, 'employees'])
        ->name('hr.employees');

    Route::get('hr/employees/create', [HRController::class, 'createEmployee'])
        ->name('hr.employees.create');

    Route::post('hr/employees', [HRController::class, 'storeEmployee'])
        ->name('hr.employees.store');

    Route::get('hr/employees/export', [HRController::class, 'exportEmployees'])
        ->name('hr.employees.export');

    // HR Request Queue
    Route::get('hr/requests', [HRController::class, 'requests'])
        ->name('hr.requests');

    Route::post('hr/requests/{requestModel}/approve', [HRController::class, 'approveRequest'])
        ->name('hr.requests.approve');

    Route::post('hr/requests/{requestModel}/reject', [HRController::class, 'rejectRequest'])
        ->name('hr.requests.reject');

    // HR Announcements
    Route::get('hr/announcements', [HRController::class, 'announcements'])
        ->name('hr.announcements');

    Route::post('hr/announcements', [HRController::class, 'storeAnnouncement'])
        ->name('hr.announcements.store');

    Route::patch('hr/announcements/{announcement}/toggle-active', [HRController::class, 'toggleAnnouncementActive'])
        ->name('hr.announcements.toggle-active');

    Route::delete('hr/announcements/{announcement}', [HRController::class, 'deleteAnnouncement'])
        ->name('hr.announcements.destroy');

    // HR Reports
    Route::get('hr/reports', [HRController::class, 'reports'])
        ->name('hr.reports');

    Route::get('hr/reports/employees', [HRController::class, 'employeeReports'])
        ->name('hr.reports.employees');

    Route::get('hr/reports/departments', [HRController::class, 'departmentReports'])
        ->name('hr.reports.departments');

    Route::get('hr/reports/attendance', [HRController::class, 'attendanceReports'])
        ->name('hr.reports.attendance');

    Route::get('hr/reports/custom', [HRController::class, 'customReports'])
        ->name('hr.reports.custom');

    // HR Attendance Management - moved to allow multiple roles
    // Route::get('hr/attendance', [AttendanceController::class, 'manage'])
    //     ->name('hr.attendance');

    // Top Management Dashboard
    Route::get('top-management', [ManagementController::class, 'topManagementDashboard'])
        ->name('top-management.dashboard');

    // Management landing page
    Route::get('management', [ManagementController::class, 'index'])
        ->name('management.index');

    // Department management
    Route::get('management/departments', [ManagementController::class, 'departments'])
        ->name('management.departments');

    Route::post('management/departments', [ManagementController::class, 'storeDepartment'])
        ->name('management.departments.store');

    Route::put('management/departments/{department}', [ManagementController::class, 'updateDepartment'])
        ->name('management.departments.update');

    Route::delete('management/departments/{department}', [ManagementController::class, 'destroyDepartment'])
        ->name('management.departments.destroy');

    // Position management
    Route::get('management/positions', [ManagementController::class, 'positions'])
        ->name('management.positions');

    Route::post('management/positions', [ManagementController::class, 'storePosition'])
        ->name('management.positions.store');

    Route::put('management/positions/{position}', [ManagementController::class, 'updatePosition'])
        ->name('management.positions.update');

    Route::delete('management/positions/{position}', [ManagementController::class, 'destroyPosition'])
        ->name('management.positions.destroy');

    // Announcement management (create/edit/toggle)
    Route::get('announcements/create', [AnnouncementController::class, 'create'])
        ->name('announcements.create');

    Route::post('announcements', [AnnouncementController::class, 'store'])
        ->name('announcements.store');

    Route::get('announcements/{announcement}/edit', [AnnouncementController::class, 'edit'])
        ->name('announcements.edit');

    Route::put('announcements/{announcement}', [AnnouncementController::class, 'update'])
        ->name('announcements.update');

    Route::patch('announcements/{announcement}/toggle-status', [AnnouncementController::class, 'toggleStatus'])
        ->name('announcements.toggle-status');

    // HR Password Reset
    Route::get('management/password-reset', [UserPasswordResetController::class, 'index'])
        ->name('management.password-reset');

    Route::post('management/password-reset/{user}', [UserPasswordResetController::class, 'reset'])
        ->name('management.password-reset.reset');

    Route::post('management/password-reset/{user}/generate', [UserPasswordResetController::class, 'generateTemporary'])
        ->name('management.password-reset.generate');

    // Employee Management
    Route::get('management/employees', [EmployeeController::class, 'index'])
        ->name('management.employees.index');

    Route::get('management/employees/create', [EmployeeController::class, 'create'])
        ->name('management.employees.create');

    Route::post('management/employees', [EmployeeController::class, 'store'])
        ->name('management.employees.store');

    Route::get('management/employees/{employee}', [EmployeeController::class, 'show'])
        ->name('management.employees.show');

    Route::get('management/employees/{employee}/edit', [EmployeeController::class, 'edit'])
        ->name('management.employees.edit');

    Route::put('management/employees/{employee}', [EmployeeController::class, 'update'])
        ->name('management.employees.update');

    Route::delete('management/employees/{employee}', [EmployeeController::class, 'destroy'])
        ->name('management.employees.destroy');

    // Reporting routes
    Route::get('reporting/requests', [ReportingController::class, 'requestReports'])
        ->name('reporting.requests');

    Route::get('reporting/requests/export', [ReportingController::class, 'exportRequestReports'])
        ->name('reporting.requests.export');

    Route::get('reporting/sla', [ReportingController::class, 'slaReports'])
        ->name('reporting.sla');

    Route::get('reporting/sla/export', [ReportingController::class, 'exportSlaReports'])
        ->name('reporting.sla.export');
});

// =====================================================
// SYSTEM ADMIN ROUTES - System Admin only
// =====================================================
Route::middleware(['auth', 'verified', 'role:System Admin'])->group(function () {
    // Role management
    Route::get('management/roles', [ManagementController::class, 'roles'])
        ->name('management.roles');

    Route::post('management/roles', [ManagementController::class, 'storeRole'])
        ->name('management.roles.store');

    Route::put('management/roles/{role}', [ManagementController::class, 'updateRole'])
        ->name('management.roles.update');

    Route::delete('management/roles/{role}', [ManagementController::class, 'destroyRole'])
        ->name('management.roles.destroy');
});

// Audit Logs - HR Admin and System Admin
Route::middleware(['auth', 'verified', 'role:HR Admin,System Admin'])->group(function () {
    Route::get('management/audit-logs', [AuditLogController::class, 'index'])
        ->name('management.audit-logs');

    Route::get('management/audit-logs/{auditLog}', [AuditLogController::class, 'show'])
        ->name('management.audit-logs.show');

    // TODO: User management routes
    // TODO: System settings routes
    // TODO: Approval workflow routes

    // Attendance Management - accessible by Employee, Manager, HR Admin, Top Management, System Admin
    Route::middleware(['role:Employee,Manager,HR Admin,Top Management,System Admin'])->group(function () {
        Route::get('hr/attendance', [AttendanceController::class, 'manage'])
            ->name('hr.attendance');
    });

    // Attendance CRUD - only HR Admin and System Admin
    Route::middleware(['role:HR Admin,System Admin'])->group(function () {
        Route::get('hr/attendance/create', [AttendanceController::class, 'create'])
            ->name('hr.attendance.create');
        Route::post('hr/attendance', [AttendanceController::class, 'store'])
            ->name('hr.attendance.store');
        Route::get('hr/attendance/{attendance}/edit', [AttendanceController::class, 'edit'])
            ->name('hr.attendance.edit');
        Route::put('hr/attendance/{attendance}', [AttendanceController::class, 'update'])
            ->name('hr.attendance.update');
        Route::delete('hr/attendance/{attendance}', [AttendanceController::class, 'destroy'])
            ->name('hr.attendance.destroy');
    });
});

require __DIR__.'/settings.php';
