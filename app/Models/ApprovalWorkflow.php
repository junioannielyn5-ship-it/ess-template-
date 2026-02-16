<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApprovalWorkflow extends Model
{
    use HasFactory;

    protected $table = 'approval_workflow';

    protected $primaryKey = 'approval_id';

    protected $fillable = [
        'request_id',
        'approver_id',
        'approval_level',
        'action',
        'comments',
        'action_date',
    ];

    protected $casts = [
        'action_date' => 'datetime',
    ];

    /**
     * Get the request this approval step belongs to.
     */
    public function request(): BelongsTo
    {
        return $this->belongsTo(Request::class, 'request_id', 'request_id');
    }

    /**
     * Get the employee who is the approver.
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'approver_id', 'employee_id');
    }

    /**
     * Check if this approval step is pending.
     */
    public function isPending(): bool
    {
        return $this->action === 'pending';
    }

    /**
     * Check if this approval step is approved.
     */
    public function isApproved(): bool
    {
        return $this->action === 'approved';
    }

    /**
     * Check if this approval step is rejected.
     */
    public function isRejected(): bool
    {
        return $this->action === 'rejected';
    }

    /**
     * Check if this approval step is returned.
     */
    public function isReturned(): bool
    {
        return $this->action === 'returned';
    }
}
