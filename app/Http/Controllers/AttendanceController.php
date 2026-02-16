<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    use AuthorizesRequests;

    /**
     * Display the attendance dashboard for the current user.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $employee = $user->employee;

        if (!$employee) {
            return redirect()->route('dashboard')->withErrors(['error' => 'Employee record not found.']);
        }

        // Get today's attendance
        $todayAttendance = Attendance::getTodayAttendance($employee->employee_id);

        // Get recent attendance records
        $recentAttendance = Attendance::where('employee_id', $employee->employee_id)
            ->orderBy('date', 'desc')
            ->limit(30)
            ->get();

        // Calculate monthly stats
        $monthlyStats = $this->getMonthlyStats($employee->employee_id);

        return Inertia::render('attendance/index', [
            'todayAttendance' => $todayAttendance,
            'recentAttendance' => $recentAttendance,
            'monthlyStats' => $monthlyStats,
        ]);
    }

    /**
     * Clock in for the current user.
     */
    public function clockIn(Request $request)
    {
        $user = $request->user();
        $employee = $user->employee;

        if (!$employee) {
            return back()->withErrors(['error' => 'Employee record not found.']);
        }

        $today = today();
        $existingAttendance = Attendance::where('employee_id', $employee->employee_id)
            ->where('date', $today)
            ->first();

        if ($existingAttendance && $existingAttendance->clock_in) {
            return back()->withErrors(['error' => 'You are already clocked in for today.']);
        }

        if ($existingAttendance) {
            $existingAttendance->update([
                'clock_in' => now()->format('H:i:s'),
                'status' => 'present',
            ]);
        } else {
            Attendance::create([
                'employee_id' => $employee->employee_id,
                'date' => $today,
                'clock_in' => now()->format('H:i:s'),
                'status' => 'present',
            ]);
        }

        return back()->with('success', 'Successfully clocked in!');
    }

    /**
     * Clock out for the current user.
     */
    public function clockOut(Request $request)
    {
        $user = $request->user();
        $employee = $user->employee;

        if (!$employee) {
            return back()->withErrors(['error' => 'Employee record not found.']);
        }

        $todayAttendance = Attendance::getTodayAttendance($employee->employee_id);

        if (!$todayAttendance || !$todayAttendance->clock_in) {
            return back()->withErrors(['error' => 'You must clock in first before clocking out.']);
        }

        if ($todayAttendance->clock_out) {
            return back()->withErrors(['error' => 'You are already clocked out for today.']);
        }

        $clockOutTime = now()->format('H:i:s');
        $hoursWorked = $todayAttendance->calculateHoursWorked();

        $todayAttendance->update([
            'clock_out' => $clockOutTime,
            'hours_worked' => $hoursWorked,
        ]);

        return back()->with('success', 'Successfully clocked out! Hours worked: ' . $hoursWorked);
    }

    /**
     * Display attendance records for HR/Admin management.
     */
    public function manage(Request $request)
    {
        $this->authorize('viewAny', Attendance::class);

        $query = Attendance::with('employee')
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc');

        // Filter by employee
        if ($request->filled('employee_id')) {
            $query->where('employee_id', $request->employee_id);
        }

        // Filter by date range
        if ($request->filled('start_date')) {
            $query->where('date', '>=', $request->start_date);
        }

        if ($request->filled('end_date')) {
            $query->where('date', '<=', $request->end_date);
        }

        // Filter by status
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $attendances = $query->paginate(20);

        // Get employees for filter dropdown
        $employees = \App\Models\Employee::select('employee_id', 'first_name', 'last_name')
            ->orderBy('first_name')
            ->get()
            ->map(function ($employee) {
                return [
                    'value' => $employee->employee_id,
                    'label' => $employee->full_name,
                ];
            });

        return Inertia::render('attendance/manage', [
            'attendances' => $attendances,
            'employees' => $employees,
            'filters' => $request->only(['employee_id', 'start_date', 'end_date', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new attendance record.
     */
    public function create(Request $request)
    {
        $this->authorize('create', Attendance::class);

        $employees = \App\Models\Employee::select('employee_id', 'first_name', 'last_name')
            ->orderBy('first_name')
            ->get()
            ->map(function ($employee) {
                return [
                    'value' => $employee->employee_id,
                    'label' => $employee->full_name,
                ];
            });

        return Inertia::render('attendance/create', [
            'employees' => $employees,
        ]);
    }

    /**
     * Store a newly created attendance record.
     */
    public function store(Request $request)
    {
        $this->authorize('create', Attendance::class);

        $request->validate([
            'employee_id' => 'required|exists:employees,employee_id',
            'date' => 'required|date',
            'clock_in' => 'nullable|date_format:H:i',
            'clock_out' => 'nullable|date_format:H:i|after:clock_in',
            'status' => 'required|in:present,absent,late',
        ]);

        Attendance::create($request->all());

        return redirect()->route('hr.attendance')->with('success', 'Attendance record created successfully.');
    }

    /**
     * Show the form for editing an attendance record.
     */
    public function edit(Attendance $attendance, Request $request)
    {
        $this->authorize('update', $attendance);

        $employees = \App\Models\Employee::select('employee_id', 'first_name', 'last_name')
            ->orderBy('first_name')
            ->get()
            ->map(function ($employee) {
                return [
                    'value' => $employee->employee_id,
                    'label' => $employee->full_name,
                ];
            });

        return Inertia::render('attendance/edit', [
            'attendance' => $attendance,
            'employees' => $employees,
        ]);
    }

    /**
     * Update the specified attendance record.
     */
    public function update(Request $request, Attendance $attendance)
    {
        $this->authorize('update', $attendance);

        $request->validate([
            'employee_id' => 'required|exists:employees,employee_id',
            'date' => 'required|date',
            'clock_in' => 'nullable|date_format:H:i',
            'clock_out' => 'nullable|date_format:H:i|after:clock_in',
            'status' => 'required|in:present,absent,late',
        ]);

        $attendance->update($request->all());

        return redirect()->route('hr.attendance')->with('success', 'Attendance record updated successfully.');
    }

    /**
     * Remove the specified attendance record.
     */
    public function destroy(Attendance $attendance, Request $request)
    {
        $this->authorize('delete', $attendance);

        $attendance->delete();

        return redirect()->route('hr.attendance')->with('success', 'Attendance record deleted successfully.');
    }

    /**
     * Get monthly attendance statistics for an employee.
     */
    private function getMonthlyStats(int $employeeId): array
    {
        $startOfMonth = now()->startOfMonth();
        $endOfMonth = now()->endOfMonth();

        $monthlyRecords = Attendance::where('employee_id', $employeeId)
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->get();

        return [
            'total_days' => $monthlyRecords->count(),
            'present_days' => $monthlyRecords->where('status', 'present')->count(),
            'absent_days' => $monthlyRecords->where('status', 'absent')->count(),
            'late_days' => $monthlyRecords->where('status', 'late')->count(),
            'total_hours' => $monthlyRecords->sum('hours_worked'),
        ];
    }
}
