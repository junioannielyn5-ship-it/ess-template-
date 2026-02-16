<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Request extends Model
{
    use HasFactory;

    protected $primaryKey = 'request_id';

    protected $fillable = [
        'employee_id',
        'request_type_id',
        'request_code',
        'subject',
        'description',
        'priority',
        'status',
        'current_approval_level',
        'submitted_at',
        'last_updated_at',
        'completed_at',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'last_updated_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /**
     * Get the route key for the model.
     */
    public function getRouteKeyName()
    {
        return 'request_id';
    }

    /**
     * Get the employee who submitted this request.
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id', 'employee_id');
    }

    /**
     * Get the type of this request.
     */
    public function requestType(): BelongsTo
    {
        return $this->belongsTo(RequestType::class, 'request_type_id', 'request_type_id');
    }

    /**
     * Get the approval workflow steps for this request.
     */
    public function approvalWorkflow(): HasMany
    {
        return $this->hasMany(ApprovalWorkflow::class, 'request_id', 'request_id');
    }

    /**
     * Get the attachments for this request.
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class, 'request_id', 'request_id');
    }

    /**
     * Get the details for this request.
     */
    public function details(): HasMany
    {
        return $this->hasMany(RequestDetail::class, 'request_id', 'request_id');
    }

    /**
     * Get the current approvers for this request.
     */
    public function currentApprovers()
    {
        return $this->approvalWorkflow()
            ->where('approval_level', $this->current_approval_level)
            ->where('action', 'pending');
    }

    /**
     * Check if the request is pending approval.
     */
    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    /**
     * Check if the request is approved.
     */
    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    /**
     * Generate a unique request code.
     */
    public static function generateRequestCode(): string
    {
        do {
            $code = 'REQ-' . date('Y') . '-' . str_pad(mt_rand(1, 99999), 5, '0', STR_PAD_LEFT);
        } while (self::where('request_code', $code)->exists());

        return $code;
    }
}
