<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('admin_contact_messages', 'farm_id')) {
            Schema::table('admin_contact_messages', function (Blueprint $table) {
                $table->foreignId('farm_id')->nullable()->after('reply_contact')->constrained('farms')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('admin_contact_messages', 'farm_id')) {
            Schema::table('admin_contact_messages', function (Blueprint $table) {
                $table->dropConstrainedForeignId('farm_id');
            });
        }
    }
};
