<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\CategoryImportService;

class ImportCategoriesFromBpos extends Command
{
    protected $signature = 'categories:import-bpos {--file= : Path to Excel file}';
    protected $description = 'Import categories and subcategories from BPOS Excel (e.g. 08 - (HARGA) DP BPOS - Copy (1).xls)';

    public function handle(CategoryImportService $service)
    {
        $filePath = $this->option('file') ?: base_path('08 - (HARGA) DP BPOS - Copy (1).xls');
        if (!file_exists($filePath)) {
            $filePath = base_path('DP BPOS utk gino.xls');
        }

        if (!file_exists($filePath)) {
            $this->error("File tidak ditemukan: {$filePath}");
            return 1;
        }

        $this->info("Mengimpor kategori dari: {$filePath}...");

        try {
            $result = $service->importFromFile($filePath);
            $this->info("--- HASIL IMPORT KATEGORI ---");
            $this->info("Kategori Utama: {$result['parent_categories']}");
            $this->info("Sub-Kategori: {$result['sub_categories']}");
            $this->info("Total DP Terpetakan: {$result['mapped_dps']}");
            $this->info("Produk Terupdate: {$result['updated_products']}");
            return 0;
        } catch (\Exception $e) {
            $this->error("Gagal mengimpor kategori: " . $e->getMessage());
            return 1;
        }
    }
}
