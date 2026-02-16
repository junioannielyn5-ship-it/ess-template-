<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Announcement extends Model
{
    use HasFactory;

    protected $primaryKey = 'announcement_id';

    protected $fillable = [
        'title',
        'message',
        'target_type',
        'target_department_id',
        'target_role_id',
        'published_by',
        'published_at',
        'is_active',
    ];

    protected $casts = [
        'published_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    /**
     * Get the employee who published this announcement.
     */
    public function publisher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'published_by', 'employee_id');
    }

    /**
     * Get the target department for this announcement.
     */
    public function targetDepartment(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'target_department_id', 'department_id');
    }

    /**
     * Get the target role for this announcement.
     */
    public function targetRole(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'target_role_id', 'role_id');
    }

    /**
     * Get the attachments for this announcement.
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(AnnouncementAttachment::class, 'announcement_id', 'announcement_id');
    }

    /**
     * Scope to get active announcements.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to get announcements for a specific department.
     */
    public function scopeForDepartment($query, $departmentId)
    {
        return $query->where(function ($q) use ($departmentId) {
            $q->where('target_type', 'all')
                ->orWhere(function ($subQ) use ($departmentId) {
                    $subQ->where('target_type', 'department')
                        ->where('target_department_id', $departmentId);
                });
        });
    }

    /**
     * Scope to get announcements for a specific role.
     */
    public function scopeForRole($query, $roleId)
    {
        return $query->where(function ($q) use ($roleId) {
            $q->where('target_type', 'all')
                ->orWhere(function ($subQ) use ($roleId) {
                    $subQ->where('target_type', 'role')
                        ->where('target_role_id', $roleId);
                });
        });
    }
}
