<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        $this->call(UserSeeder::class);
        $this->call(ProductCategorySeeder::class);
        $this->call(ProductsTableSeeder::class);
        $this->call(ContactUsSeeder::class);

        // Seed default store settings
        \App\Models\Setting::updateOrInsert(['key' => 'whatsapp_number'], ['value' => '6285260988988']);
        \App\Models\Setting::updateOrInsert(['key' => 'bank_name'], ['value' => 'BCA']);
        \App\Models\Setting::updateOrInsert(['key' => 'bank_account_number'], ['value' => '3830418899']);
        \App\Models\Setting::updateOrInsert(['key' => 'bank_account_name'], ['value' => 'Wahyudi Salim']);
        \App\Models\Setting::updateOrInsert(['key' => 'shipping_bank_name'], ['value' => 'BCA']);
        \App\Models\Setting::updateOrInsert(['key' => 'shipping_bank_account_number'], ['value' => '3831779550']);
        \App\Models\Setting::updateOrInsert(['key' => 'shipping_bank_account_name'], ['value' => 'ARIFIN']);
    }
}
