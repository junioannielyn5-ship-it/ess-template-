<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notification extends Model
{
    use HasFactory;

    protected $primaryKey = 'notification_id';

    protected $fillable = [
        'user_id',
        'type',
        'title',
        'message',
        'icon',
        'action_url',
        'related_type',
        'related_id',
        'is_read',
        'read_at',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'read_at' => 'datetime',
    ];

    // Notification type constants
    public const TYPE_REQUEST_SUBMITTED = 'request_submitted';

    public const TYPE_REQUEST_APPROVED = 'request_approved';

    public const TYPE_REQUEST_REJECTED = 'request_rejected';

    public const TYPE_ANNOUNCEMENT_PUBLISHED = 'announcement_published';

    public const TYPE_REQUEST_PENDING = 'request_pending_approval';

    public const TYPE_OVERDUE_APPROVAL = 'overdue_approval';

    // Icon mappings for notification types
    public static array $iconMap = [
        self::TYPE_REQUEST_SUBMITTED => 'send',
        self::TYPE_REQUEST_APPROVED => 'check-circle',
        self::TYPE_REQUEST_REJECTED => 'x-circle',
        self::TYPE_ANNOUNCEMENT_PUBLISHED => 'bell',
        self::TYPE_REQUEST_PENDING => 'clock',
        self::TYPE_OVERDUE_APPROVAL => 'alert-circle',
    ];

    /**
     * Get the user that owns the notification.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    /**
     * Mark the notification as read.
     */
    public function markAsRead(): void
    {
        if (! $this->is_read) {
            $this->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }
    }

    /**
     * Mark the notification as unread.
     */
    public function markAsUnread(): void
    {
        $this->update([
            'is_read' => false,
            'read_at' => null,
        ]);
    }

    /**
     * Scope to get unread notifications.
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * Scope to get notifications of a specific type.
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope to get recent notifications
     */
    public function scopeRecent($query)
    {
        return $query->orderBy('created_at', 'desc');
    }

    /**
     * Scope to get notifications for a specific user
     */
    public function scopeForUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }
}
