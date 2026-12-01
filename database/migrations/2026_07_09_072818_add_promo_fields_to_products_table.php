<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('products', function (Blueprint $table) {
            $table->decimal('promo_price', 15, 2)->nullable()->after('price');
            $table->date('promo_start_date')->nullable()->after('promo_price');
            $table->date('promo_end_date')->nullable()->after('promo_start_date');
            $table->string('product_code')->nullable()->after('product_name');
            $table->string('barcode')->nullable()->after('product_code');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['promo_price', 'promo_start_date', 'promo_end_date', 'product_code', 'barcode']);
        });
    }
};
