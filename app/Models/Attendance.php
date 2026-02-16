<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'employee_id',
        'date',
        'clock_in',
        'clock_out',
        'hours_worked',
        'status',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'clock_in' => 'datetime:H:i',
        'clock_out' => 'datetime:H:i',
        'hours_worked' => 'decimal:2',
    ];

    /**
     * Get the employee that owns the attendance record.
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    /**
     * Calculate hours worked based on clock in/out times.
     */
    public function calculateHoursWorked(): float
    {
        if ($this->clock_in && $this->clock_out) {
            $start = strtotime($this->clock_in);
            $end = strtotime($this->clock_out);
            $hours = ($end - $start) / 3600;
            return round($hours, 2);
        }
        return 0;
    }

    /**
     * Check if employee is currently clocked in.
     */
    public function isClockedIn(): bool
    {
        return $this->clock_in && !$this->clock_out;
    }

    /**
     * Get today's attendance record for an employee.
     */
    public static function getTodayAttendance(int $employeeId): ?self
    {
        return self::where('employee_id', $employeeId)
            ->where('date', today())
            ->first();
    }
}
