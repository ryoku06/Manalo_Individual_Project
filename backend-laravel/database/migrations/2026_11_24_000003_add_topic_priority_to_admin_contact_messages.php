<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('admin_contact_messages', 'topic')) {
            Schema::table('admin_contact_messages', function (Blueprint $table) {
                $table->string('topic', 40)->default('general')->after('message');
            });
        }

        if (! Schema::hasColumn('admin_contact_messages', 'priority')) {
            Schema::table('admin_contact_messages', function (Blueprint $table) {
                $table->string('priority', 16)->default('normal')->after('topic');
            });
        }
    }

    public function down(): void
    {
        $columns = array_values(array_filter(['priority', 'topic'], fn (string $column) => Schema::hasColumn('admin_contact_messages', $column)));
        if ($columns) {
            Schema::table('admin_contact_messages', fn (Blueprint $table) => $table->dropColumn($columns));
        }
    }
};
