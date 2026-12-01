<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use PhpOffice\PhpSpreadsheet\IOFactory;

class PriceImportService
{
    public function importFromFile(string $filePath, ?callable $progressCallback = null): array
    {
        ini_set('memory_limit', '2048M');
        set_time_limit(1800);

        if (!file_exists($filePath)) {
            throw new \Exception("File tidak ditemukan: {$filePath}");
        }

        $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));

        $rows = [];
        if (in_array($ext, ['xls', 'xlsx', 'ods'])) {
            $reader = IOFactory::createReaderForFile($filePath);
            $reader->setReadDataOnly(true);
            $spreadsheet = $reader->load($filePath);
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray(null, true, true, false);
            unset($spreadsheet, $worksheet, $reader);
        } else {
            // Read CSV/TXT
            $handle = fopen($filePath, 'r');
            if (!$handle) {
                throw new \Exception("Gagal membuka file: {$filePath}");
            }
            $firstLine = fgets($handle);
            $delimiter = (strpos($firstLine, ';') !== false) ? ';' : ',';
            rewind($handle);
            while (($data = fgetcsv($handle, 4000, $delimiter)) !== false) {
                $rows[] = $data;
            }
            fclose($handle);
        }

        if (empty($rows)) {
            throw new \Exception("File tidak berisi data.");
        }

        // Auto detect header row and column indices
        $headerIndex = -1;
        $colCode = -1;
        $colName = -1;
        $colBarcode = -1;
        $colDept = -1;
        $colKel = -1;
        $colCategory = -1;
        $colProfit = -1;
        $colPrice = -1;
        $colQty = -1;

        $maxScanRows = min(20, count($rows));
        for ($i = 0; $i < $maxScanRows; $i++) {
            if (!is_array($rows[$i])) continue;
            $r = array_map('strtoupper', array_map('trim', array_map('strval', $rows[$i])));
            foreach ($r as $idx => $cell) {
                if ($colCode === -1 && in_array($cell, ['KODE', 'PRODUCT_CODE', 'CODE', 'SKU'])) $colCode = $idx;
                if ($colName === -1 && in_array($cell, ['NAMA STOCK', 'NAMA', 'PRODUCT_NAME', 'NAMA BARANG', 'BARANG', 'NAME'])) $colName = $idx;
                if ($colBarcode === -1 && in_array($cell, ['BARCODE', 'UPC', 'EAN'])) $colBarcode = $idx;
                if ($colDept === -1 && in_array($cell, ['DEPT', 'DEPARTMENT', 'DEPARTEMEN'])) $colDept = $idx;
                if ($colKel === -1 && in_array($cell, ['KEL', 'KELOMPOK', 'SUB DEPT'])) $colKel = $idx;
                if ($colCategory === -1 && in_array($cell, ['CATEGORY', 'KATEGORI'])) $colCategory = $idx;
                if ($colProfit === -1 && in_array($cell, ['POFIT %', 'PROFIT %', 'POFIT', 'PROFIT', 'MARGIN', 'PROFIT%'])) $colProfit = $idx;
                if ($colPrice === -1 && in_array($cell, ['HARGA JUAL', 'HARGA', 'PRICE', 'H. JUAL', 'JUAL'])) $colPrice = $idx;
                if ($colQty === -1 && in_array($cell, ['TOTAL', 'QTY LAP', 'STOK', 'QUANTITY', 'QTY', 'STOCK'])) $colQty = $idx;
            }
            if ($colName !== -1 && ($colPrice !== -1 || $colCode !== -1)) {
                $headerIndex = $i;
                break;
            }
        }

        // Fallback default column positions
        if ($headerIndex === -1) {
            $headerIndex = 2; // Row 3 in 0-indexed
            $colCode = 0;
            $colName = 1;
            $colBarcode = 2;
            $colDept = 3;
            $colKel = 4;
            $colProfit = 8;
            $colPrice = 9;
            $colQty = 12;
        }

        $parseIndoPrice = function ($val) {
            if (is_int($val) || is_float($val)) {
                return (float)$val;
            }
            $val = trim((string)$val);
            if ($val === '') return 0.0;
            $val = preg_replace('/[^\d.,]/', '', $val);
            if ($val === '') return 0.0;

            $hasDot = strpos($val, '.') !== false;
            $hasComma = strpos($val, ',') !== false;

            if ($hasDot && $hasComma) {
                $lastDot = strrpos($val, '.');
                $lastComma = strrpos($val, ',');
                if ($lastDot > $lastComma) {
                    $val = str_replace(',', '', $val);
                } else {
                    $val = str_replace('.', '', $val);
                    $val = str_replace(',', '.', $val);
                }
            } elseif ($hasComma) {
                $parts = explode(',', $val);
                if (count($parts) == 2 && strlen($parts[1]) == 3) {
                    $val = str_replace(',', '', $val);
                } else {
                    $val = str_replace(',', '.', $val);
                }
            } elseif ($hasDot) {
                $parts = explode('.', $val);
                if (count($parts) == 2 && strlen($parts[1]) == 3) {
                    $val = str_replace('.', '', $val);
                } elseif (count($parts) > 2) {
                    $val = str_replace('.', '', $val);
                }
            }
            return floatval($val);
        };

        // Load DP Category map from Setting
        $dpCategoryMap = [];
        $rawMap = Setting::where('key', 'bpos_dp_category_map')->value('value');
        if ($rawMap) {
            $dpCategoryMap = json_decode($rawMap, true) ?: [];
        }

        $fallbackCategoriesCache = [];
        $getFallbackCatId = function ($deptName, $kelName, $catName) use (&$fallbackCategoriesCache) {
            if (!empty($deptName) && !empty($kelName)) {
                $cacheKey = "dept_kel:{$deptName}:{$kelName}";
                if (!isset($fallbackCategoriesCache[$cacheKey])) {
                    $parent = ProductCategory::firstOrCreate(
                        ['category_name' => $deptName, 'parent_id' => null]
                    );
                    $sub = ProductCategory::firstOrCreate(
                        ['category_name' => $kelName, 'parent_id' => $parent->id]
                    );
                    $fallbackCategoriesCache[$cacheKey] = $sub->id;
                }
                return $fallbackCategoriesCache[$cacheKey];
            } elseif (!empty($deptName)) {
                $cacheKey = "dept:{$deptName}";
                if (!isset($fallbackCategoriesCache[$cacheKey])) {
                    $cat = ProductCategory::firstOrCreate(['category_name' => $deptName]);
                    $fallbackCategoriesCache[$cacheKey] = $cat->id;
                }
                return $fallbackCategoriesCache[$cacheKey];
            } elseif (!empty($kelName)) {
                $cacheKey = "kel:{$kelName}";
                if (!isset($fallbackCategoriesCache[$cacheKey])) {
                    $cat = ProductCategory::firstOrCreate(['category_name' => $kelName]);
                    $fallbackCategoriesCache[$cacheKey] = $cat->id;
                }
                return $fallbackCategoriesCache[$cacheKey];
            } elseif (!empty($catName)) {
                $cacheKey = "cat:{$catName}";
                if (!isset($fallbackCategoriesCache[$cacheKey])) {
                    $cat = ProductCategory::firstOrCreate(['category_name' => $catName]);
                    $fallbackCategoriesCache[$cacheKey] = $cat->id;
                }
                return $fallbackCategoriesCache[$cacheKey];
            }
            if (!isset($fallbackCategoriesCache['Umum'])) {
                $cat = ProductCategory::firstOrCreate(['category_name' => 'Umum']);
                $fallbackCategoriesCache['Umum'] = $cat->id;
            }
            return $fallbackCategoriesCache['Umum'];
        };

        $importedCodes = [];
        $importedCount = 0;
        $updatedCount = 0;
        $promoCount = 0;

        $totalRows = count($rows);

        // Pre-index existing products by product_code and barcode for speed
        $existingCodes = Product::whereNotNull('product_code')
            ->pluck('id', 'product_code')
            ->toArray();

        $existingBarcodes = Product::whereNotNull('barcode')
            ->where('barcode', '!=', '')
            ->pluck('id', 'barcode')
            ->toArray();

        DB::beginTransaction();
        try {
            for ($i = $headerIndex + 1; $i < $totalRows; $i++) {
                $row = $rows[$i];
                if (!is_array($row)) continue;

                $name = ($colName !== -1 && isset($row[$colName])) ? trim((string)$row[$colName]) : '';
                if (empty($name) || str_contains(strtoupper($name), 'NAMA STOCK')) continue;

                $code = ($colCode !== -1 && isset($row[$colCode])) ? trim((string)$row[$colCode]) : '';
                $barcode = ($colBarcode !== -1 && isset($row[$colBarcode])) ? trim((string)$row[$colBarcode]) : '';
                $dept = ($colDept !== -1 && isset($row[$colDept])) ? trim((string)$row[$colDept]) : '';
                $kel = ($colKel !== -1 && isset($row[$colKel])) ? trim((string)$row[$colKel]) : '';
                $catName = ($colCategory !== -1 && isset($row[$colCategory])) ? trim((string)$row[$colCategory]) : '';

                if (!empty($code)) {
                    $importedCodes[$code] = true;
                }

                $priceRaw = ($colPrice !== -1 && isset($row[$colPrice])) ? $row[$colPrice] : 0;
                $sellingPrice = $parseIndoPrice($priceRaw);

                $qtyRaw = ($colQty !== -1 && isset($row[$colQty])) ? $row[$colQty] : 10;
                $quantity = max(0, intval($parseIndoPrice($qtyRaw)));

                // Check profit percentage for Promo (Requirements 4 & 5)
                $profitRaw = ($colProfit !== -1 && isset($row[$colProfit])) ? trim((string)$row[$colProfit]) : '';
                $isNegativeProfit = false;
                $profitFloat = 0.0;

                if ($profitRaw !== '') {
                    $cleanProfitStr = str_replace(['%', ' '], '', $profitRaw);
                    if (str_contains($cleanProfitStr, '-')) {
                        $isNegativeProfit = true;
                    }
                    $cleanProfitStr = str_replace(',', '.', $cleanProfitStr);
                    $profitFloat = floatval($cleanProfitStr);
                    if ($profitFloat < 0) {
                        $isNegativeProfit = true;
                    }
                }

                $finalPrice = $sellingPrice;
                $promoPrice = null;

                if ($isNegativeProfit && $sellingPrice > 0) {
                    // Requirement 5:
                    // rumus untuk nilai promo harga awal di hitung dari rumus tabel minus + 5%
                    // lalu x kan nilai barang untuk mendapatkan harga awal barang sebelum diskon
                    $minusVal = abs($profitFloat);
                    $markupPercent = ($minusVal + 5.0) / 100.0;
                    $originalPrice = round(($sellingPrice * (1.0 + $markupPercent)) / 100.0) * 100.0;
                    if ($originalPrice <= $sellingPrice) {
                        $originalPrice = $sellingPrice + round(($sellingPrice * 0.05) / 100.0) * 100.0;
                    }

                    $finalPrice = $originalPrice; // Harga awal sebelum diskon (strikethrough)
                    $promoPrice = $sellingPrice;  // Harga promo yang dibayar pembeli (HARGA JUAL)
                    $promoCount++;
                }

                // Resolve Category ID via DP map
                $catId = null;
                $dpKey = is_numeric($dept) ? (int)$dept : $dept;
                if ($dpKey !== '' && isset($dpCategoryMap[$dpKey])) {
                    $catId = $dpCategoryMap[$dpKey];
                } elseif (isset($dpCategoryMap[$dept])) {
                    $catId = $dpCategoryMap[$dept];
                }

                $isActive = ($catId !== null);

                $productId = null;
                if (!empty($code) && isset($existingCodes[$code])) {
                    $productId = $existingCodes[$code];
                } elseif (!empty($barcode) && isset($existingBarcodes[$barcode])) {
                    $productId = $existingBarcodes[$barcode];
                }

                if ($productId) {
                    Product::where('id', $productId)->update([
                        'product_name' => $name,
                        'price' => $finalPrice,
                        'promo_price' => $promoPrice,
                        'promo_start_date' => null,
                        'promo_end_date' => null,
                        'category_id' => $catId,
                        'department_code' => $dept,
                        'is_active' => $isActive, // Only active if valid category in Excel
                        'barcode' => $barcode ?: DB::raw('barcode'),
                        'product_code' => $code ?: DB::raw('product_code'),
                    ]);
                    $updatedCount++;
                } else {
                    $newProd = Product::create([
                        'product_code' => $code ?: ('PRD-' . time() . '-' . rand(100, 999)),
                        'product_name' => $name,
                        'barcode' => $barcode,
                        'category_id' => $catId,
                        'department_code' => $dept,
                        'price' => $finalPrice,
                        'promo_price' => $promoPrice,
                        'promo_start_date' => null,
                        'promo_end_date' => null,
                        'quantity' => $quantity,
                        'description' => $name,
                        'weight' => 1.0,
                        'image' => 'products/default.jpg',
                        'is_active' => $isActive,
                    ]);
                    if (!empty($code)) $existingCodes[$code] = $newProd->id;
                    if (!empty($barcode)) $existingBarcodes[$barcode] = $newProd->id;
                    $importedCount++;
                }

                if ($progressCallback && ($i % 500 === 0 || $i === $totalRows - 1)) {
                    $progressCallback($i - $headerIndex, $totalRows - $headerIndex - 1);
                }
            }

            // Requirement 3:
            // "untuk setiap x upload file excel yg berisi harga terupdated, apabila di excel kode barang nya tdk ada, status barang jd tdk aktif dan tdk muncul di web"
            $deactivatedCount = 0;
            $allCodeKeys = array_keys($importedCodes);
            if (!empty($allCodeKeys)) {
                // Chunk whereNotIn to avoid query placeholder limits
                $chunkSize = 1000;
                $activeProductsWithCode = Product::whereNotNull('product_code')
                    ->where('product_code', '!=', '')
                    ->where('is_active', true)
                    ->pluck('product_code', 'id')
                    ->toArray();

                $idsToDeactivate = [];
                foreach ($activeProductsWithCode as $id => $pCode) {
                    if (!isset($importedCodes[$pCode])) {
                        $idsToDeactivate[] = $id;
                    }
                }

                if (!empty($idsToDeactivate)) {
                    foreach (array_chunk($idsToDeactivate, 500) as $chunkIds) {
                        Product::whereIn('id', $chunkIds)->update(['is_active' => false]);
                    }
                    $deactivatedCount = count($idsToDeactivate);
                }
            }

            DB::commit();

            Cache::forget('home_weekly_products');
            Cache::forget('home_best_products');
            Cache::forget('home_category_sections');
            Cache::forget('global_categories_tree');

            return [
                'total_rows' => $totalRows - $headerIndex - 1,
                'imported_count' => $importedCount,
                'updated_count' => $updatedCount,
                'promo_count' => $promoCount,
                'deactivated_count' => $deactivatedCount,
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}
