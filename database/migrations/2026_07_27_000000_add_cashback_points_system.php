<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // 1. Add cashback_points to users table
        if (!Schema::hasColumn('users', 'cashback_points')) {
            Schema::table('users', function (Blueprint $table) {
                $table->decimal('cashback_points', 15, 2)->default(0)->after('zipcode');
            });
        }

        // 2. Add points_used, cashback_earned, and final_price to orders table
        Schema::table('orders', function (Blueprint $table) {
            if (!Schema::hasColumn('orders', 'points_used')) {
                $table->decimal('points_used', 15, 2)->default(0)->after('total_price');
            }
            if (!Schema::hasColumn('orders', 'cashback_earned')) {
                $table->decimal('cashback_earned', 15, 2)->default(0)->after('points_used');
            }
            if (!Schema::hasColumn('orders', 'final_price')) {
                $table->decimal('final_price', 15, 2)->nullable()->after('cashback_earned');
            }
        });

        // 3. Insert default settings for cashback if they don't exist
        $defaultSettings = [
            ['key' => 'cashback_min_spend', 'value' => '2000000'],
            ['key' => 'cashback_percentage', 'value' => '1'],
        ];

        foreach ($defaultSettings as $setting) {
            DB::table('settings')->updateOrInsert(
                ['key' => $setting['key']],
                ['value' => $setting['value'], 'created_at' => now(), 'updated_at' => now()]
            );
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'cashback_points')) {
                $table->dropColumn('cashback_points');
            }
        });

        Schema::table('orders', function (Blueprint $table) {
            $columnsToDrop = [];
            if (Schema::hasColumn('orders', 'points_used')) $columnsToDrop[] = 'points_used';
            if (Schema::hasColumn('orders', 'cashback_earned')) $columnsToDrop[] = 'cashback_earned';
            if (Schema::hasColumn('orders', 'final_price')) $columnsToDrop[] = 'final_price';

            if (!empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};
