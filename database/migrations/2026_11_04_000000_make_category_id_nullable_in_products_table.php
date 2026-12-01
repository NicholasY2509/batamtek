<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        try {
            DB::statement('ALTER TABLE products DROP FOREIGN KEY products_category_id_foreign');
        } catch (\Exception $e) {
            // Ignore if foreign key was already dropped or has different name
        }

        DB::statement('ALTER TABLE products MODIFY category_id bigint unsigned NULL');
        DB::statement('ALTER TABLE products ADD CONSTRAINT products_category_id_foreign FOREIGN KEY (category_id) REFERENCES product_categories (id) ON DELETE SET NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        try {
            DB::statement('ALTER TABLE products DROP FOREIGN KEY products_category_id_foreign');
        } catch (\Exception $e) {
            // Ignore
        }

        DB::statement('ALTER TABLE products MODIFY category_id bigint unsigned NOT NULL');
        DB::statement('ALTER TABLE products ADD CONSTRAINT products_category_id_foreign FOREIGN KEY (category_id) REFERENCES product_categories (id) ON DELETE CASCADE');
    }
};

