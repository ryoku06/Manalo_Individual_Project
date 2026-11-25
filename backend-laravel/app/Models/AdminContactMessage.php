<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AdminContactMessage extends Model
{
    protected $fillable = ['sender_name', 'reply_contact', 'message', 'status', 'farm_id', 'public_access_token_hash', 'topic', 'priority'];
    protected $hidden = ['public_access_token_hash'];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function replies(): HasMany
    {
        return $this->hasMany(AdminContactMessageReply::class)->oldest();
    }
}
