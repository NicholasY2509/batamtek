<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\PriceImportService;

class ImportPriceExcel extends Command
{
    protected $signature = 'products:import-price {--file= : Path to price Excel/CSV file}';
    protected $description = 'Import updated prices, calculate promos for negative profit %, and deactivate missing products';

    public function handle(PriceImportService $service)
    {
        $filePath = $this->option('file') ?: base_path('daftar harga 281026.xls');
        if (!file_exists($filePath)) {
            $filePath = base_path('HARGA JUAL UTK GINO.xls');
        }

        if (!file_exists($filePath)) {
            $this->error("File tidak ditemukan: {$filePath}");
            return 1;
        }

        $this->info("Memulai impor harga dari: {$filePath}...");

        $bar = null;

        try {
            $result = $service->importFromFile($filePath, function ($current, $total) use (&$bar) {
                if (!$bar) {
                    $bar = $this->output->createProgressBar($total);
                    $bar->start();
                }
                $bar->setProgress($current);
            });

            if ($bar) {
                $bar->finish();
                $this->newLine();
            }

            $this->info("--- HASIL IMPORT HARGA ---");
            $this->info("Total baris diproses: {$result['total_rows']}");
            $this->info("Produk baru ditambahkan: {$result['imported_count']}");
            $this->info("Produk diperbarui: {$result['updated_count']}");
            $this->info("Produk promo dihitung: {$result['promo_count']}");
            $this->info("Produk dinonaktifkan (tidak ada di Excel): {$result['deactivated_count']}");

            return 0;
        } catch (\Exception $e) {
            $this->newLine();
            $this->error("Gagal impor harga: " . $e->getMessage());
            return 1;
        }
    }
}
