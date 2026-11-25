<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            // Communication preferences
            $table->string('buyer_contact_method')->default('SMS')->after('contact_number'); // SMS, Facebook, Viber, Call
            $table->string('buyer_alternative_contact')->nullable()->after('buyer_contact_method');
            $table->string('buyer_facebook')->nullable()->after('buyer_alternative_contact');
            $table->string('buyer_viber')->nullable()->after('buyer_facebook');
            $table->string('best_time_to_contact')->default('Anytime')->after('buyer_viber');
            
            // Order details (local units)
            $table->string('order_unit')->default('sako')->after('quantity'); // kilo, sako, kaing
            $table->integer('quantity_in_kilos')->nullable()->after('order_unit');
            
            // Pickup details
            $table->time('pickup_time')->nullable()->after('pickup_date');
            $table->string('pickup_time_slot')->nullable()->after('pickup_time'); // 8-10AM, 10-12PM, 1-3PM, 3-5PM
            $table->string('vehicle_type')->nullable()->after('pickup_time_slot'); // Tricycle, Multicab, Truck, Motorcycle
            $table->string('vehicle_plate_number')->nullable()->after('vehicle_type');
            $table->integer('number_of_helpers')->default(0)->after('vehicle_plate_number');
            
            // Confirmation
            $table->string('confirmation_code')->unique()->nullable()->after('id');
            $table->boolean('sms_sent')->default(false)->after('confirmation_code');
            $table->timestamp('sms_sent_at')->nullable()->after('sms_sent');
            $table->boolean('reminder_sent')->default(false)->after('sms_sent_at');
            $table->timestamp('reminder_sent_at')->nullable()->after('reminder_sent');
            
            // Check-in status
            $table->string('checkin_status')->default('pending')->after('status'); // pending, arrived, in_progress, completed, no_show
            $table->timestamp('arrived_at')->nullable()->after('checkin_status');
            $table->timestamp('completed_at')->nullable()->after('arrived_at');
            
            // Municipality/location
            $table->string('buyer_municipality')->nullable()->after('buyer_name');
            $table->string('buyer_barangay')->nullable()->after('buyer_municipality');
        });
    }

    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropColumn([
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
                'confirmation_code',
                'sms_sent',
                'sms_sent_at',
                'reminder_sent',
                'reminder_sent_at',
                'checkin_status',
                'arrived_at',
                'completed_at',
                'buyer_municipality',
                'buyer_barangay',
            ]);
        });
    }
};
