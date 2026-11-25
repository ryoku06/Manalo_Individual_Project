<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('crops', 'stock_confirmed_at')) {
            Schema::table('crops', function (Blueprint $table) {
                $table->timestamp('stock_confirmed_at')->nullable()->after('available_quantity');
            });
        }

        DB::table('crops')
            ->whereNull('stock_confirmed_at')
            ->whereNotNull('updated_at')
            ->update(['stock_confirmed_at' => DB::raw('updated_at')]);
    }

    public function down(): void
    {
        if (Schema::hasColumn('crops', 'stock_confirmed_at')) {
            Schema::table('crops', function (Blueprint $table) {
                $table->dropColumn('stock_confirmed_at');
            });
        }
    }
};
