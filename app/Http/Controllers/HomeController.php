<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Banner;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Cache;

class HomeController extends Controller
{
    public function index()
    {
        $transformProduct = function ($product) {
            $product->image = asset($product->image ?: 'products/default.jpg');
            return $product;
        };

        // Fetch genuinely active promo products (not expired, not future, promo_price < price, is_active true)
        $today = date('Y-m-d');
        $weeklyProduct = Cache::remember('home_weekly_products', 300, function () use ($transformProduct, $today) {
            return Product::with('category')
                ->where('is_active', true)
                ->whereNotNull('promo_price')
                ->where('promo_price', '>', 0)
                ->whereColumn('promo_price', '<', 'price')
                ->where(function ($q) use ($today) {
                    $q->whereNull('promo_start_date')->orWhere('promo_start_date', '<=', $today);
                })
                ->where(function ($q) use ($today) {
                    $q->whereNull('promo_end_date')->orWhere('promo_end_date', '>=', $today);
                })
                ->orderBy('id', 'desc')
                ->take(10)
                ->get()
                ->map($transformProduct);
        });

        // Dynamic promo section title from admin settings
        $promoTitle = Cache::remember('home_promo_title', 600, function () {
            return \App\Models\Setting::where('key', 'promo_section_title')->value('value') ?: 'Promosi Minggu Ini';
        });

        // Detect bestProduct based on highest sales volume (sum of quantity sold in order_items)
        $bestProduct = Cache::remember('home_best_products', 600, function () use ($transformProduct) {
            $products = Product::with('category')
                ->where('is_active', true)
                ->withSum('orderItems as total_sold', 'quantity')
                ->orderByDesc('total_sold')
                ->orderBy('id', 'desc')
                ->take(10)
                ->get();
            return $products->map($transformProduct);
        });

        $recentProduct = [];

        $banners = Cache::remember('home_banners', 1800, function () {
            return Banner::where('is_active', true)->orderBy('order_priority', 'asc')->orderBy('id', 'desc')->get();
        });

        // Fetch active category sections (max 5 categories, including subcategory products, excluding generic Kategori Utama)
        $categorySections = Cache::remember('home_category_sections', 600, function () use ($transformProduct) {
            $mainCategories = ProductCategory::whereNull('parent_id')
                ->where('category_name', 'NOT LIKE', '%Kategori Utama%')
                ->get();

            return $mainCategories->map(function ($cat) use ($transformProduct) {
                $subIds = ProductCategory::where('parent_id', $cat->id)->pluck('id')->toArray();
                $allCatIds = array_merge([(int)$cat->id], array_map('intval', $subIds));

                $catProducts = Product::with('category')
                    ->where('is_active', true)
                    ->whereIn('category_id', $allCatIds)
                    ->orderBy('id', 'desc')
                    ->take(10)
                    ->get()
                    ->map($transformProduct);

                $cat->setRelation('products', $catProducts);
                return $cat;
            })->filter(function ($cat) {
                return $cat->products->count() > 0 || !empty($cat->banner_image);
            })->values()->take(5);
        });

        return Inertia::render("Welcome", [
            "weeklyProduct" => $weeklyProduct,
            "bestProduct" => $bestProduct,
            "recentProduct" => $recentProduct,
            "banners" => $banners,
            "categorySections" => $categorySections,
            "promoTitle" => $promoTitle,
        ]);
    }
}
