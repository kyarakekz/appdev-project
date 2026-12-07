<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Announcement extends Model
{
    protected $fillable = [
        'title',
        'body',
        'published_at',
        'expires_on',
        'is_archived',
        'archived_at',
        'created_by',
    ];

    protected $casts = [
        'published_at' => 'datetime',
        'expires_on' => 'date',
        'is_archived' => 'boolean',
        'archived_at' => 'datetime',
    ];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}