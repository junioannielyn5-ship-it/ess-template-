<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Employee extends Model
{
    use HasFactory;

    protected $primaryKey = 'employee_id';

    protected $fillable = [
        'user_id',
        'employee_code',
        'first_name',
        'middle_initial',
        'last_name',
        'department_id',
        'position_id',
        'manager_id',
        'job_title',
        'date_of_joining',
        'leave_balance',
        'phone',
        'address',
        'status',
    ];

    protected $casts = [
        'date_of_joining' => 'date',
        'leave_balance' => 'decimal:2',
    ];

    /**
     * Get the user associated with this employee.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    /**
     * Get the department this employee belongs to.
     */
    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'department_id', 'department_id');
    }

    /**
     * Get the position this employee holds.
     */
    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class, 'position_id', 'position_id');
    }

    /**
     * Get the manager of this employee.
     */
    public function manager(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'manager_id', 'employee_id');
    }

    /**
     * Get the employees who report to this manager.
     */
    public function subordinates(): HasMany
    {
        return $this->hasMany(Employee::class, 'manager_id', 'employee_id');
    }

    /**
     * Get the requests submitted by this employee.
     */
    public function requests(): HasMany
    {
        return $this->hasMany(Request::class, 'employee_id', 'employee_id');
    }

    /**
     * Get the approvals handled by this employee.
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(ApprovalWorkflow::class, 'approver_id', 'employee_id');
    }

    /**
     * Get the attachments uploaded by this employee.
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class, 'uploaded_by', 'employee_id');
    }

    /**
     * Get the announcements published by this employee.
     */
    public function publishedAnnouncements(): HasMany
    {
        return $this->hasMany(Announcement::class, 'published_by', 'employee_id');
    }

    /**
     * Get the attendance records for this employee.
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'employee_id', 'employee_id');
    }

    /**
     * Get the full name of the employee.
     */
    public function getFullNameAttribute(): string
    {
        return $this->first_name.' '.$this->last_name;
    }
}
