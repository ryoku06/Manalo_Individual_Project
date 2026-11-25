<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reservation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'farm_id',
        'buyer_name',
        'contact_number',
        'crop_id',
        'quantity',
        'pickup_date',
        'status',
        'rejection_reason',
        'notes',
        // Mindoro-specific fields
        'confirmation_code',
        'buyer_municipality',
        'buyer_barangay',
        'buyer_contact_method',
        'buyer_alternative_contact',
        'buyer_facebook',
        'buyer_viber',
        'best_time_to_contact',
        'order_unit',
        'quantity_in_kilos',
        'pickup_time',
        'pickup_time_slot',
        'vehicle_type',
        'vehicle_plate_number',
        'number_of_helpers',
        'sms_sent',
        'sms_sent_at',
        'reminder_sent',
        'reminder_sent_at',
        'checkin_status',
        'arrived_at',
        'completed_at',
    ];

    protected $casts = [
        'pickup_date' => 'date',
        'sms_sent' => 'boolean',
        'reminder_sent' => 'boolean',
        'sms_sent_at' => 'datetime',
        'reminder_sent_at' => 'datetime',
        'arrived_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function crop(): BelongsTo
    {
        return $this->belongsTo(Crop::class);
    }

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
