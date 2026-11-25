<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Crop extends Model
{
    use HasFactory;

    protected $fillable = [
        'crop_name',
        'crop_variety',
        'planting_date',
        'expected_harvest_date',
        'quantity',
        'location',
        'status',
        // Mindoro-specific fields
        'farm_id',
        'grade',
        'price_per_kilo',
        'price_per_sako',
        'price_per_kaing',
        'kilos_per_sako',
        'kilos_per_kaing',
        'minimum_order',
        'minimum_order_quantity',
        'available_quantity',
        'reserved_quantity',
        'stock_confirmed_at',
        'season',
        'next_harvest_date',
        'affected_by_weather',
        'weather_delay_notes',
        'crop_photos',
        'own_container_required',
        'packaging_notes',
    ];

    protected $casts = [
        'planting_date' => 'date',
        'expected_harvest_date' => 'date',
        'next_harvest_date' => 'date',
        'stock_confirmed_at' => 'datetime',
        'affected_by_weather' => 'boolean',
        'own_container_required' => 'boolean',
        'price_per_kilo' => 'decimal:2',
        'price_per_sako' => 'decimal:2',
        'price_per_kaing' => 'decimal:2',
    ];

    public function farm()
    {
        return $this->belongsTo(Farm::class);
    }
}
