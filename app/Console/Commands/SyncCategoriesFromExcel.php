<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\RichText\RichText;

class SyncCategoriesFromExcel extends Command
{
    protected $signature = 'categories:sync-excel {--file= : Path to Excel file}';
    protected $description = 'Sync product categories and replace numeric DP codes with official names from BPOS Excel';

    public function handle()
    {
        ini_set('memory_limit', '1024M');
        set_time_limit(600);

        $filePath = $this->option('file') ?: base_path('DP BPOS utk gino.xls');
        if (!file_exists($filePath)) {
            $this->error("File tidak ditemukan: {$filePath}");
            return 1;
        }

        $this->info("Membaca file Excel: {$filePath}...");

        try {
            $spreadsheet = IOFactory::load($filePath);
            $sheet = $spreadsheet->getActiveSheet();
        } catch (\Exception $e) {
            $this->error("Gagal membaca Excel: " . $e->getMessage());
            return 1;
        }

        $highestRow = $sheet->getHighestRow();
        $this->info("Total baris Excel: {$highestRow}");

        $dpMap = [];
        $officialList = [];

        for ($i = 2; $i <= $highestRow; $i++) {
            $dpVal = $sheet->getCell("A{$i}")->getCalculatedValue();
            $nameVal = $sheet->getCell("B{$i}")->getValue();

            if ($nameVal instanceof RichText) {
                $name = trim($nameVal->getPlainText());
            } else {
                $name = trim((string)$nameVal);
            }

            if (empty($name) || is_null($dpVal) || $dpVal === '') {
                continue;
            }

            $dpInt = (int)$dpVal;
            $dpStr = (string)$dpVal;
            $dpPad2 = str_pad($dpInt, 2, '0', STR_PAD_LEFT);
            $dpPad3 = str_pad($dpInt, 3, '0', STR_PAD_LEFT);

            $dpMap[$dpInt] = $name;
            $dpMap[$dpStr] = $name;
            $dpMap[$dpPad2] = $name;
            $dpMap[$dpPad3] = $name;

            $officialList[$dpInt] = $name;
        }

        $this->info("Berhasil memuat " . count($officialList) . " daftar kategori resmi dari BPOS.");

        DB::beginTransaction();
        try {
            // 1. Ganti kategori yang namanya masih berupa angka nomor DP
            $allCategories = ProductCategory::all();
            $replacedCount = 0;
            $mergedCount = 0;

            foreach ($allCategories as $cat) {
                $currentName = trim($cat->category_name);
                $targetName = null;

                if (isset($dpMap[$currentName])) {
                    $targetName = $dpMap[$currentName];
                } elseif (is_numeric($currentName)) {
                    $intVal = (int)$currentName;
                    $trimmedZero = ltrim($currentName, '0');
                    if (isset($dpMap[$intVal])) {
                        $targetName = $dpMap[$intVal];
                    } elseif ($trimmedZero !== '' && isset($dpMap[(int)$trimmedZero])) {
                        $targetName = $dpMap[(int)$trimmedZero];
                    }
                }

                if ($targetName && $targetName !== $currentName) {
                    // Cek apakah kategori dengan nama target sudah ada
                    $existing = ProductCategory::where('category_name', $targetName)
                        ->where('id', '!=', $cat->id)
                        ->first();

                    if ($existing) {
                        // Relasikan ulang produk ke existing
                        Product::where('category_id', $cat->id)->update(['category_id' => $existing->id]);
                        ProductCategory::where('parent_id', $cat->id)->update(['parent_id' => $existing->id]);
                        $cat->delete();
                        $mergedCount++;
                        $this->line("Merged & Replaced DP '{$currentName}' -> '{$targetName}' (ID: {$existing->id})");
                    } else {
                        $cat->category_name = $targetName;
                        $cat->save();
                        $replacedCount++;
                        $this->line("Renamed DP '{$currentName}' -> '{$targetName}' (ID: {$cat->id})");
                    }
                }
            }

            // 2. Tambahkan kategori resmi dari BPOS yang belum ada di database
            $insertedCount = 0;
            foreach ($officialList as $dpInt => $name) {
                $exists = ProductCategory::where('category_name', $name)->exists();
                if (!$exists) {
                    ProductCategory::create([
                        'category_name' => $name,
                        'parent_id' => null,
                    ]);
                    $insertedCount++;
                }
            }

            DB::commit();

            $this->info("--- HASIL SINKRONISASI ---");
            $this->info("Kategori angka di-rename: {$replacedCount}");
            $this->info("Kategori angka di-merge ke existing: {$mergedCount}");
            $this->info("Kategori resmi baru ditambahkan: {$insertedCount}");

            // Clear cache
            Cache::forget('global_categories_tree');
            Cache::forget('home_category_sections');
            Cache::forget('home_weekly_products');
            Cache::forget('home_best_products');

            $this->info("Cache kategori beranda & global berhasil dibersihkan.");
            return 0;
        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("Gagal sinkronisasi: " . $e->getMessage());
            return 1;
        }
    }
}
