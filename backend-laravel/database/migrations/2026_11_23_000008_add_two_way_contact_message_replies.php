<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('admin_contact_messages', 'public_access_token_hash')) {
            Schema::table('admin_contact_messages', function (Blueprint $table) {
                $table->string('public_access_token_hash', 64)->nullable()->after('message');
            });
        }

        if (! Schema::hasTable('admin_contact_message_replies')) {
            Schema::create('admin_contact_message_replies', function (Blueprint $table) {
                $table->id();
                $table->foreignId('admin_contact_message_id')->constrained('admin_contact_messages')->cascadeOnDelete();
                $table->string('sender_type', 16);
                $table->text('body');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_contact_message_replies');

        if (Schema::hasColumn('admin_contact_messages', 'public_access_token_hash')) {
            Schema::table('admin_contact_messages', function (Blueprint $table) {
                $table->dropColumn('public_access_token_hash');
            });
        }
    }
};
