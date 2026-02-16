<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RequestType extends Model
{
    use HasFactory;

    protected $primaryKey = 'request_type_id';

    protected $fillable = [
        'type_name',
        'description',
        'requires_approval',
        'approval_levels',
        'form_fields',
        'is_active',
    ];

    protected $casts = [
        'requires_approval' => 'boolean',
        'is_active' => 'boolean',
        'form_fields' => 'array',
    ];

    /**
     * Get the requests of this type.
     */
    public function requests(): HasMany
    {
        return $this->hasMany(Request::class, 'request_type_id', 'request_type_id');
    }
}
