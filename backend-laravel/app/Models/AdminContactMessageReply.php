<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdminContactMessageReply extends Model
{
    protected $fillable = ['admin_contact_message_id', 'sender_type', 'body'];

    public function contactMessage(): BelongsTo
    {
        return $this->belongsTo(AdminContactMessage::class, 'admin_contact_message_id');
    }
}
