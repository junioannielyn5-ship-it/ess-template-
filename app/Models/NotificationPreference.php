<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationPreference extends Model
{
    use HasFactory;

    protected $primaryKey = 'preference_id';

    protected $fillable = [
        'user_id',
        'in_app_enabled',
        'email_enabled',
        'request_submitted',
        'request_approved',
        'request_rejected',
        'announcement_published',
        'overdue_approval',
        'email_request_submitted',
        'email_request_approved',
        'email_request_rejected',
        'email_announcement_published',
        'email_overdue_approval',
    ];

    protected $casts = [
        'in_app_enabled' => 'boolean',
        'email_enabled' => 'boolean',
        'request_submitted' => 'boolean',
        'request_approved' => 'boolean',
        'request_rejected' => 'boolean',
        'announcement_published' => 'boolean',
        'overdue_approval' => 'boolean',
        'email_request_submitted' => 'boolean',
        'email_request_approved' => 'boolean',
        'email_request_rejected' => 'boolean',
        'email_announcement_published' => 'boolean',
        'email_overdue_approval' => 'boolean',
    ];

    /**
     * Get the user that owns this preference.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Check if a specific notification type is enabled for in-app
     */
    public function isInAppEnabled(string $type): bool
    {
        if (! $this->in_app_enabled) {
            return false;
        }

        // Check specific type preference
        return $this->{$type} ?? true;
    }

    /**
     * Check if a specific notification type is enabled for email
     */
    public function isEmailEnabled(string $type): bool
    {
        if (! $this->email_enabled) {
            return false;
        }

        // Check specific type preference (with email_ prefix)
        $emailType = 'email_'.$type;

        return $this->{$emailType} ?? true;
    }
}
