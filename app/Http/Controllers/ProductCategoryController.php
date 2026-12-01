<?php

namespace App\Http\Controllers;

use App\Models\ProductCategory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\File;

class ProductCategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->input('search');
        $searchBy = $request->input('searchBy') ?: 'category_name';

        $productCategory = ProductCategory::with('parent')->orderBy('category_name', 'asc');

        if ($query) {
            $productCategory->where(function ($q) use ($query) {
                $q->where('category_name', 'like', '%' . $query . '%')
                  ->orWhereHas('parent', function ($pQuery) use ($query) {
                      $pQuery->where('category_name', 'like', '%' . $query . '%');
                  });
            });
        }
        $productCategory = $productCategory->paginate(20);

        $filterValues = [];
        if ($query) {
            $filterValues['search'] = $query;
        }
        if ($searchBy) {
            $filterValues['searchBy'] = $searchBy;
        }
        $productCategory->appends($filterValues);

        $parentCategories = ProductCategory::whereNull('parent_id')->orderBy('category_name', 'asc')->get(['id', 'category_name']);

        return Inertia::render('Product Category/Index', [
            'data' => $productCategory,
            'search' => $query,
            'searchBy' => $searchBy,
            'parentCategories' => $parentCategories,
        ]);
    }

    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'category_name' => 'required|unique:product_categories,category_name|string|max:255',
            'parent_id' => 'nullable|exists:product_categories,id',
            'icon' => 'nullable|image|max:2048',
            'banner_image' => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('icon')) {
            $icon = $request->file('icon');
            $iconFileName = time() . '_' . $icon->getClientOriginalName();
            $storagePath = public_path('categories/icons');
            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }
            $icon->move($storagePath, $iconFileName);
            $validatedData['icon'] = 'categories/icons/' . $iconFileName;
        }

        if ($request->hasFile('banner_image')) {
            $banner = $request->file('banner_image');
            $bannerFileName = time() . '_banner_' . $banner->getClientOriginalName();
            $storagePath = public_path('categories/banners');
            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }
            $banner->move($storagePath, $bannerFileName);
            $validatedData['banner_image'] = 'categories/banners/' . $bannerFileName;
        }

        ProductCategory::create($validatedData);
        \Illuminate\Support\Facades\Cache::forget('global_categories_tree');
        \Illuminate\Support\Facades\Cache::forget('home_category_sections');

        return redirect('/product-category')->with('success', 'Data Kategori Produk Baru Berhasil Dibuat!');
    }

    public function edit(ProductCategory $productCategory, Request $request)
    {
        $category = ProductCategory::with('parent')->findOrFail($request->id);
        if ($category->icon) {
            $category->icon_url = asset($category->icon);
        }
        if ($category->banner_image) {
            $category->banner_image_url = asset($category->banner_image);
        }

        $parentCategories = ProductCategory::whereNull('parent_id')
            ->where('id', '!=', $category->id)
            ->get(['id', 'category_name']);

        return Inertia::render("Product Category/Edit", [
            "productCategoryData" => $category,
            "parentCategories" => $parentCategories,
            "page" => $request->query('page', 1),
            "search" => $request->query('search', ''),
            "searchBy" => $request->query('searchBy', 'category_name'),
        ]);
    }

    public function update(Request $request, $id)
    {
        $productCategory = ProductCategory::findOrFail($id);

        $validatedData = $request->validate([
            'category_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('product_categories')->ignore($productCategory->id),
            ],
            'parent_id' => 'nullable|exists:product_categories,id',
            'icon' => $request->hasFile('icon') ? 'nullable|image|max:2048' : 'nullable',
            'banner_image' => $request->hasFile('banner_image') ? 'nullable|image|max:5120' : 'nullable',
        ]);

        if ($request->hasFile('icon')) {
            $icon = $request->file('icon');
            $iconFileName = time() . '_' . $icon->getClientOriginalName();
            $storagePath = public_path('categories/icons');
            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }
            $icon->move($storagePath, $iconFileName);

            if ($productCategory->icon && File::exists(public_path($productCategory->icon))) {
                File::delete(public_path($productCategory->icon));
            }

            $validatedData['icon'] = 'categories/icons/' . $iconFileName;
        } else {
            unset($validatedData['icon']);
        }

        if ($request->hasFile('banner_image')) {
            $banner = $request->file('banner_image');
            $bannerFileName = time() . '_banner_' . $banner->getClientOriginalName();
            $storagePath = public_path('categories/banners');
            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }
            $banner->move($storagePath, $bannerFileName);

            if ($productCategory->banner_image && File::exists(public_path($productCategory->banner_image))) {
                File::delete(public_path($productCategory->banner_image));
            }

            $validatedData['banner_image'] = 'categories/banners/' . $bannerFileName;
        } else {
            unset($validatedData['banner_image']);
        }

        $productCategory->update($validatedData);
        \Illuminate\Support\Facades\Cache::forget('global_categories_tree');
        \Illuminate\Support\Facades\Cache::forget('home_category_sections');

        $redirectParams = [];
        if ($request->filled('page')) {
            $redirectParams['page'] = $request->input('page');
        }
        if ($request->filled('search')) {
            $redirectParams['search'] = $request->input('search');
        }
        if ($request->filled('searchBy')) {
            $redirectParams['searchBy'] = $request->input('searchBy');
        }

        return redirect()->route('productCategory.index', $redirectParams)->with('success', 'Data Kategori Produk Berhasil Di-update!');
    }

    public function destroy(Request $request)
    {
        $category = ProductCategory::findOrFail($request->id);

        if ($category->icon && File::exists(public_path($category->icon))) {
            File::delete(public_path($category->icon));
        }

        if ($category->banner_image && File::exists(public_path($category->banner_image))) {
            File::delete(public_path($category->banner_image));
        }

        $category->delete();
        \Illuminate\Support\Facades\Cache::forget('global_categories_tree');
        \Illuminate\Support\Facades\Cache::forget('home_category_sections');

        $redirectParams = [];
        if ($request->filled('page')) {
            $redirectParams['page'] = $request->input('page');
        }
        if ($request->filled('search')) {
            $redirectParams['search'] = $request->input('search');
        }
        if ($request->filled('searchBy')) {
            $redirectParams['searchBy'] = $request->input('searchBy');
        }

        return redirect()->route('productCategory.index', $redirectParams)->with('success', 'Data Kategori Produk Berhasil Dihapus!');
    }

    public function import(Request $request, \App\Services\CategoryImportService $service)
    {
        ini_set('memory_limit', '1024M');
        set_time_limit(600);

        if (!$request->hasFile('file') || !$request->file('file')->isValid()) {
            return back()->with('error', 'File tidak terunggah atau format tidak valid.');
        }

        $request->validate([
            'file' => 'required|file|max:51200',
        ]);

        $file = $request->file('file');
        $filePath = $file->getRealPath();

        try {
            $result = $service->importFromFile($filePath);
            return redirect()->route('productCategory.index')->with(
                'success',
                "Import kategori selesai! {$result['parent_categories']} Kategori Utama, {$result['sub_categories']} Sub-Kategori, {$result['mapped_dps']} DP terpetakan, {$result['updated_products']} produk terupdate."
            );
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal memproses import kategori: ' . $e->getMessage());
        }
    }
}
