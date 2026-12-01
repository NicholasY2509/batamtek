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
        // Modify email column to nullable without doctrine/dbal
        DB::statement("ALTER TABLE users MODIFY COLUMN email VARCHAR(255) NULL");

        // Add phone_number column if not exists
        if (!Schema::hasColumn('users', 'phone_number')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('phone_number')->nullable()->after('email');
            });
        }

        // Add index on phone_number if not already exists
        $hasIndex = collect(DB::select("SHOW INDEX FROM users WHERE Key_name = 'users_phone_number_index'"))->isNotEmpty();
        if (!$hasIndex) {
            Schema::table('users', function (Blueprint $table) {
                $table->index('phone_number', 'users_phone_number_index');
            });
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        $hasIndex = collect(DB::select("SHOW INDEX FROM users WHERE Key_name = 'users_phone_number_index'"))->isNotEmpty();
        if ($hasIndex) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropIndex('users_phone_number_index');
            });
        }
    }
};
