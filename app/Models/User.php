<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'status',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * The accessors to append to the model's array form.
     */
    protected $appends = [
        'is_hr_admin',
        'is_system_admin',
    ];

    /**
     * Get the role associated with this user.
     */
    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role_id', 'role_id');
    }

    /**
     * Get the employee profile associated with this user.
     */
    public function employee(): HasOne
    {
        return $this->hasOne(Employee::class, 'user_id', 'id');
    }

    /**
     * Get the audit logs for this user.
     */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class, 'user_id', 'id');
    }

    /**
     * Get the notifications for this user.
     */
    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class, 'user_id', 'id');
    }

    /**
     * Get the notification preference for this user.
     */
    public function notificationPreference(): HasOne
    {
        return $this->hasOne(NotificationPreference::class, 'user_id', 'id');
    }

    /**
     * Get the email notification logs for this user.
     */
    public function emailNotificationLogs(): HasMany
    {
        return $this->hasMany(EmailNotificationLog::class, 'user_id', 'id');
    }

    /**
     * Check if the user has a specific role.
     */
    public function hasRole(string $roleName): bool
    {
        return $this->role && $this->role->role_name === $roleName;
    }

    /**
     * Check if the user is an employee.
     */
    public function isEmployee(): bool
    {
        return $this->hasRole('Employee');
    }

    /**
     * Check if the user is a manager.
     */
    public function isManager(): bool
    {
        return $this->hasRole('Manager') || $this->hasRole('Manager/Supervisor');
    }

    /**
     * Check if the user is an HR admin.
     */
    public function isHrAdmin(): bool
    {
        return $this->hasRole('HR Admin');
    }

    /**
     * Check if the user is a system admin.
     */
    public function isSystemAdmin(): bool
    {
        return $this->hasRole('System Admin') || $this->hasRole('IT/System Admin');
    }

    /**
     * Check if the user is top management.
     */
    public function isTopManagement(): bool
    {
        return $this->hasRole('Top Management');
    }

    /**
     * Check if the user is active.
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Get the is_hr_admin attribute.
     */
    public function getIsHrAdminAttribute(): bool
    {
        return $this->isHrAdmin();
    }

    /**
     * Get the is_system_admin attribute.
     */
    public function getIsSystemAdminAttribute(): bool
    {
        return $this->isSystemAdmin();
    }
}
