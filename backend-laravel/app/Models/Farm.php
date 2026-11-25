<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Farm extends Model
{
    use HasFactory;

    protected $fillable = [
        'farm_name',
        'owner_name',
        'contact_number',
        'address',
        'latitude',
        'longitude',
        'description',
        // Mindoro-specific fields
        'municipality',
        'barangay',
        'nearest_town',
        'distance_from_main_road_km',
        'alternative_contact_number',
        'contact_person_name',
        'available_hours',
        'facebook_page',
        'viber_number',
        'detailed_directions',
        'landmarks',
        'waze_link',
        'google_maps_link',
        'road_condition',
        'accessible_by_car',
        'accessible_by_motorcycle',
        'accessible_by_truck',
        'four_wheel_drive_needed',
        'parking_info',
        'has_loading_assistance',
        'farm_entrance_photo',
        'farm_rules',
        'what_to_bring',
        'payment_methods',
    ];

    protected $casts = [
        'accessible_by_car' => 'boolean',
        'accessible_by_motorcycle' => 'boolean',
        'accessible_by_truck' => 'boolean',
        'four_wheel_drive_needed' => 'boolean',
        'has_loading_assistance' => 'boolean',
    ];
}
