<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('crops', function (Blueprint $table) {
            // Link to farm
            $table->foreignId('farm_id')->nullable()->after('id')->constrained('farms')->onDelete('cascade');
            
            // Pricing and units (Mindoro local standards)
            $table->decimal('price_per_kilo', 8, 2)->nullable()->after('quantity');
            $table->decimal('price_per_sako', 8, 2)->nullable()->after('price_per_kilo');
            $table->decimal('price_per_kaing', 8, 2)->nullable()->after('price_per_sako');
            $table->integer('kilos_per_sako')->default(50)->after('price_per_kaing');
            $table->integer('kilos_per_kaing')->default(10)->after('kilos_per_sako');
            
            // Minimum order
            $table->string('minimum_order')->default('1 sako')->after('kilos_per_kaing');
            $table->integer('minimum_order_quantity')->default(1)->after('minimum_order');
            
            // Availability
            $table->integer('available_quantity')->default(0)->after('quantity'); // After reservations
            $table->integer('reserved_quantity')->default(0)->after('available_quantity');
            
            // Seasonal info
            $table->string('season')->nullable()->after('status'); // Dry season, Wet season, All year
            $table->date('next_harvest_date')->nullable()->after('expected_harvest_date');
            $table->boolean('affected_by_weather')->default(false)->after('season');
            $table->text('weather_delay_notes')->nullable()->after('affected_by_weather');
            
            // Quality and packaging
            $table->string('grade')->nullable()->after('crop_variety'); // A, B, C
            $table->text('crop_photos')->nullable()->after('location');
            $table->boolean('own_container_required')->default(false)->after('minimum_order_quantity');
            $table->text('packaging_notes')->nullable()->after('own_container_required');
        });
    }

    public function down(): void
    {
        Schema::table('crops', function (Blueprint $table) {
            $table->dropForeign(['farm_id']);
            $table->dropColumn([
                'farm_id',
                'price_per_kilo',
                'price_per_sako',
                'price_per_kaing',
                'kilos_per_sako',
                'kilos_per_kaing',
                'minimum_order',
                'minimum_order_quantity',
                'available_quantity',
                'reserved_quantity',
                'season',
                'next_harvest_date',
                'affected_by_weather',
                'weather_delay_notes',
                'grade',
                'crop_photos',
                'own_container_required',
                'packaging_notes',
            ]);
        });
    }
};
