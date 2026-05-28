<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
// Use native array cast for metadata to support older Laravel versions

class AccessRequest extends Model
{
    protected $fillable = [
        'user_id',
        'resource_type',
        'resource_id',
        'requested_permission',
        'reason',
        'status',
        'metadata',
        'signature',
        'signed_at',
        'approved_at'
    ];

    protected $casts = [
        'metadata' => 'array',
        'signed_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
