<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\RichText\RichText;

class CategoryImportService
{
    public function importFromFile(string $filePath): array
    {
        ini_set('memory_limit', '1024M');
        set_time_limit(600);

        if (!file_exists($filePath)) {
            throw new \Exception("File tidak ditemukan: {$filePath}");
        }

        $spreadsheet = IOFactory::load($filePath);
        $sheet = $spreadsheet->getActiveSheet();
        $highestRow = $sheet->getHighestRow();

        // Detect column positions
        // Default to A: DP, B: NAMA BARANG, C: KATEGORI, D: SUB KATEGORI
        $colDp = 'A';
        $colDeptName = 'B';
        $colCat = 'C';
        $colSub = 'D';

        $startRow = 2;
        for ($r = 1; $r <= min(10, $highestRow); $r++) {
            $valA = strtoupper(trim((string)$sheet->getCell('A' . $r)->getValue()));
            $valB = strtoupper(trim((string)$sheet->getCell('B' . $r)->getValue()));
            $valC = strtoupper(trim((string)$sheet->getCell('C' . $r)->getValue()));
            $valD = strtoupper(trim((string)$sheet->getCell('D' . $r)->getValue()));

            if (str_contains($valA, 'DP') && str_contains($valB, 'NAMA')) {
                $startRow = $r + 1;
                break;
            }
        }

        $dpMap = [];
        $emptyDps = [];
        $parentCache = [];
        $subCache = [];
        $parentCount = 0;
        $subCount = 0;
        $mappedCount = 0;

        DB::beginTransaction();
        try {
            for ($r = $startRow; $r <= $highestRow; $r++) {
                $dpCell = $sheet->getCell('A' . $r);
                $dpVal = trim((string)$dpCell->getFormattedValue());
                if ($dpVal === '' || !is_numeric($dpVal)) continue;

                $dpInt = (int)$dpVal;

                $catVal = $sheet->getCell('C' . $r)->getValue();
                $catName = ($catVal instanceof RichText) ? trim($catVal->getPlainText()) : trim((string)$catVal);

                $subVal = $sheet->getCell('D' . $r)->getValue();
                $subName = ($subVal instanceof RichText) ? trim($subVal->getPlainText()) : trim((string)$subVal);

                $cleanCat = strtoupper(trim(preg_replace('/\s+/', ' ', $catName)));
                $cleanSub = strtoupper(trim(preg_replace('/\s+/', ' ', $subName)));

                // Normalizations
                $cleanCat = str_replace('KEBERSIHAN &PERAWATAN RUMAH', 'KEBERSIHAN & PERAWATAN RUMAH', $cleanCat);
                $cleanSub = str_replace('BISKUIT&WAFER', 'BISKUIT & WAFER', $cleanSub);
                $cleanSub = str_replace('DETERJEN,PELEMBUT,DAN PEWANGI PAKAIAN', 'DETERJEN, PELEMBUT, DAN PEWANGI PAKAIAN', $cleanSub);
                $cleanSub = str_replace('SAOS,KECAP, MAYONAISE & CUKA', 'SAOS, KECAP, MAYONAISE & CUKA', $cleanSub);
                $cleanSub = str_replace('MENTEGA,MARGARINE,OLESAN,& SELAI', 'MENTEGA, MARGARINE, OLESAN, & SELAI', $cleanSub);
                $cleanSub = str_replace('MINUMAN HERBAL,TEH ,KOPI,JUS &SYRUP', 'MINUMAN HERBAL, TEH, KOPI, JUS & SYRUP', $cleanSub);
                if ($cleanSub === 'MAKNAN BEKU') $cleanSub = 'MAKANAN BEKU';

                $isKosong = ($cleanCat === '' || $cleanCat === '-' || $cleanSub === '' || $cleanSub === '-');

                if ($isKosong) {
                    $emptyDps[] = $dpInt;
                    continue;
                }

                // 1. Parent Category
                if (!isset($parentCache[$cleanCat])) {
                    $parent = ProductCategory::where('category_name', $cleanCat)->first();
                    if (!$parent) {
                        $parent = ProductCategory::create([
                            'category_name' => $cleanCat,
                            'parent_id' => null,
                        ]);
                    } elseif ($parent->parent_id !== null) {
                        $parent->update(['parent_id' => null]);
                    }
                    $parentCache[$cleanCat] = $parent->id;
                    $parentCount++;
                }
                $parentId = $parentCache[$cleanCat];

                // 2. Subcategory
                $subCacheKey = "{$parentId}:{$cleanSub}";
                if (!isset($subCache[$subCacheKey])) {
                    $sub = ProductCategory::where('category_name', $cleanSub)
                        ->where('parent_id', $parentId)
                        ->first();
                    if (!$sub) {
                        $sub = ProductCategory::where('category_name', $cleanSub)->first();
                    }
                    if ($sub) {
                        if ($sub->parent_id !== $parentId) {
                            $sub->update(['parent_id' => $parentId]);
                        }
                    } else {
                        $sub = ProductCategory::create([
                            'category_name' => $cleanSub,
                            'parent_id' => $parentId,
                        ]);
                    }
                    $subCache[$subCacheKey] = $sub->id;
                    $subCount++;
                }
                $targetCatId = $subCache[$subCacheKey];

                // 3. Map DP code
                $dpMap[$dpInt] = $targetCatId;
                $dpMap[(string)$dpInt] = $targetCatId;
                $dpMap[str_pad($dpInt, 2, '0', STR_PAD_LEFT)] = $targetCatId;
                $dpMap[str_pad($dpInt, 3, '0', STR_PAD_LEFT)] = $targetCatId;
                $mappedCount++;
            }

            // Save DP mapping in Setting
            Setting::updateOrCreate(
                ['key' => 'bpos_dp_category_map'],
                ['value' => json_encode($dpMap)]
            );

            // Update existing products with department_code
            $updatedProducts = 0;
            foreach ($dpMap as $code => $catId) {
                $affected = Product::where('department_code', (string)$code)
                    ->where('category_id', '!=', $catId)
                    ->update(['category_id' => $catId]);
                $updatedProducts += $affected;
            }

            // Deactivate products in empty DPs ("dan yg kosong harus nya tdk masuk")
            $emptyCodes = [];
            foreach ($emptyDps as $edp) {
                $emptyCodes[] = (string)$edp;
                $emptyCodes[] = str_pad($edp, 2, '0', STR_PAD_LEFT);
                $emptyCodes[] = str_pad($edp, 3, '0', STR_PAD_LEFT);
            }
            $emptyCodes = array_unique($emptyCodes);
            if (!empty($emptyCodes)) {
                Product::whereIn('department_code', $emptyCodes)->update([
                    'is_active' => false,
                    'category_id' => null,
                ]);
            }

            // Safely delete obsolete categories (like Lain-lain)
            $validIds = array_merge(array_values($parentCache), array_values($subCache));
            ProductCategory::whereNotIn('id', $validIds)->delete();

            DB::commit();

            // Clear cache
            Cache::forget('global_categories_tree');
            Cache::forget('home_category_sections');
            Cache::forget('home_weekly_products');
            Cache::forget('home_best_products');

            return [
                'parent_categories' => count($parentCache),
                'sub_categories' => count($subCache),
                'mapped_dps' => $mappedCount,
                'updated_products' => $updatedProducts,
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}
