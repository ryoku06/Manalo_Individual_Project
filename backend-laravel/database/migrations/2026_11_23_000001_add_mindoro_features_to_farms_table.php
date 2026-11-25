<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('farms', function (Blueprint $table) {
            // Location details
            $table->string('municipality')->nullable()->after('address');
            $table->string('barangay')->nullable()->after('municipality');
            $table->string('nearest_town')->nullable()->after('barangay');
            $table->decimal('distance_from_main_road_km', 5, 2)->nullable()->after('nearest_town');
            
            // Contact details (Mindoro context)
            $table->string('alternative_contact_number')->nullable()->after('contact_number');
            $table->string('contact_person_name')->nullable()->after('alternative_contact_number');
            $table->string('available_hours')->default('8:00 AM - 5:00 PM')->after('contact_person_name');
            $table->string('facebook_page')->nullable()->after('available_hours');
            $table->string('viber_number')->nullable()->after('facebook_page');
            
            // Directions and landmarks
            $table->text('detailed_directions')->nullable()->after('description');
            $table->text('landmarks')->nullable()->after('detailed_directions');
            $table->string('waze_link')->nullable()->after('landmarks');
            $table->string('google_maps_link')->nullable()->after('waze_link');
            
            // Farm accessibility
            $table->string('road_condition')->default('Paved')->after('google_maps_link'); // Paved, Gravel, Rough
            $table->boolean('accessible_by_car')->default(true)->after('road_condition');
            $table->boolean('accessible_by_motorcycle')->default(true)->after('accessible_by_car');
            $table->boolean('accessible_by_truck')->default(false)->after('accessible_by_motorcycle');
            $table->boolean('four_wheel_drive_needed')->default(false)->after('accessible_by_truck');
            
            // Farm facilities
            $table->text('parking_info')->nullable()->after('four_wheel_drive_needed');
            $table->boolean('has_loading_assistance')->default(false)->after('parking_info');
            $table->text('farm_entrance_photo')->nullable()->after('has_loading_assistance');
            
            // Operating info
            $table->text('farm_rules')->nullable()->after('farm_entrance_photo');
            $table->text('what_to_bring')->default('Containers, sacks for packaging')->after('farm_rules');
            $table->string('payment_methods')->default('Cash')->after('what_to_bring'); // Cash, GCash, Bank Transfer
        });
    }

    public function down(): void
    {
        Schema::table('farms', function (Blueprint $table) {
            $table->dropColumn([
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
            ]);
        });
    }
};
