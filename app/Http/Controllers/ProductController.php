<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductCategory;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Facades\Image;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Cache;



class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->input('search');
        $searchBy = $request->input('searchBy');
        $status = $request->input('status');

        $products = Product::with(['category', 'category.parent'])->orderBy('id', 'desc');

        if ($status === 'active') {
            $products->where('is_active', true);
        } elseif ($status === 'inactive') {
            $products->where('is_active', false);
        }

        if ($query) {
            $products->where(function ($q) use ($query, $searchBy) {
                if ($searchBy === 'sub_category' || $searchBy === 'category') {
                    $q->whereHas('category', function ($catQuery) use ($query) {
                        $catQuery->where('category_name', 'like', '%' . $query . '%')
                                 ->orWhereHas('parent', function ($pQuery) use ($query) {
                                     $pQuery->where('category_name', 'like', '%' . $query . '%');
                                 });
                    });
                } elseif ($searchBy && in_array($searchBy, ['product_name', 'product_code', 'barcode', 'description'])) {
                    $q->where($searchBy, 'like', '%' . $query . '%');
                } else {
                    $q->where('product_name', 'like', '%' . $query . '%')
                      ->orWhere('product_code', 'like', '%' . $query . '%')
                      ->orWhere('barcode', 'like', '%' . $query . '%')
                      ->orWhereHas('category', function ($catQuery) use ($query) {
                          $catQuery->where('category_name', 'like', '%' . $query . '%')
                                   ->orWhereHas('parent', function ($pQuery) use ($query) {
                                       $pQuery->where('category_name', 'like', '%' . $query . '%');
                                   });
                      });
                }
            });
        }
        $products = $products->paginate(10);

        // Append the filter values to the pagination links
        $filterValues = [];
        if ($query) {
            $filterValues['search'] = $query;
        }
        if ($searchBy) {
            $filterValues['searchBy'] = $searchBy;
        }
        if ($status) {
            $filterValues['status'] = $status;
        }
        $products->appends($filterValues);

        return Inertia::render('Product/Index',  [
            'data' => $products,
            'search' => $query,
            'searchBy' => $searchBy,
            'status' => $status ?: 'all',
        ]);
    }

    public function add()
    {
        $productCategoryList = ProductCategory::with('parent')->get()->map(function ($cat) {
            $label = $cat->parent ? "{$cat->parent->category_name} ➔ {$cat->category_name}" : $cat->category_name;
            return ['label' => $label, 'value' => $cat->id];
        })->sortBy('label')->prepend(['label' => 'Pilih Kategori Produk', 'value' => ''])->values()->toArray();

        return Inertia::render('Product/Store',  [
            'productCategoryList' => $productCategoryList,
        ]);
    }

    public function store(Request $request)
    {
        // Validate the request data
        $validatedData = $request->validate([
            'product_name' => 'required|string|max:255',
            'product_code' => 'nullable|string|max:255',
            'barcode' => 'nullable|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'promo_price' => 'nullable|numeric|min:0',
            'promo_start_date' => 'nullable|date',
            'promo_end_date' => 'nullable|date|after_or_equal:promo_start_date',
            'quantity' => 'required|integer|min:0',
            'category_id' => 'required|exists:product_categories,id',
            'weight' => 'required|numeric|min:0',
            'image' => 'required|image|max:5120', // max 5MB
            'is_active' => 'nullable|boolean',
        ]);

        $validatedData['is_active'] = $request->has('is_active') ? $request->boolean('is_active') : true;

        // Handle the file upload if an image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageFileName = time() . '_' . $image->getClientOriginalName();
            $resizedImage = Image::make($image)
                ->fit(1080, 1080, function ($constraint) {
                    $constraint->upsize();
                })
                ->encode('jpg', 100); // Adjust the image quality as needed

            // Determine the full storage path
            $storagePath = public_path('products');

            // Ensure the directory exists; create it if necessary
            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }

            // Save the resized image to the public directory
            $imagePath = $storagePath . '/' . $imageFileName;
            $resizedImage->save($imagePath);

            // Update the validatedData with the public path
            $validatedData['image'] = 'products/' . $imageFileName;
        }

        // Create the product
        Product::create($validatedData);

        Cache::forget('home_weekly_products');
        Cache::forget('home_best_products');
        Cache::forget('home_category_sections');

        // Redirect or return a response
        return redirect()->route('product.index')->with('success', 'Data Produk Baru Berhasil Dibuat.');
    }

    public function edit(Product $productData, Request $request)
    {
        $productCategoryList = ProductCategory::with('parent')->get()->map(function ($cat) {
            $label = $cat->parent ? "{$cat->parent->category_name} ➔ {$cat->category_name}" : $cat->category_name;
            return ['label' => $label, 'value' => $cat->id];
        })->sortBy('label')->prepend(['label' => 'Pilih Kategori Produk', 'value' => ''])->values()->toArray();

        $product = Product::findOrFail($request->id);
        $image = $product->image;

        // Convert image path to URL using asset() function
        $imageUrl = asset($image);

        return Inertia::render('Product/Edit',  [
            'productCategoryList' => $productCategoryList,
            'productData' => array_merge($product->toArray(), ['image_url' => $imageUrl]),
            'page' => $request->query('page', 1),
            'search' => $request->query('search', ''),
            'searchBy' => $request->query('searchBy', 'all'),
            'status' => $request->query('status', 'all'),
        ]);
    }

    public function update(Request $request, $id)
    {
        // Validate the request data
        $validatedData = $request->validate([
            'product_name' => 'required|string|max:255',
            'product_code' => 'nullable|string|max:255',
            'barcode' => 'nullable|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'promo_price' => 'nullable|numeric|min:0',
            'promo_start_date' => 'nullable|date',
            'promo_end_date' => 'nullable|date|after_or_equal:promo_start_date',
            'quantity' => 'required|integer|min:0',
            'category_id' => 'required|exists:product_categories,id',
            'weight' => 'required|numeric|min:0',
            'image' => $request->hasFile('image') ? 'nullable|image|max:5120' : 'nullable', // Conditional validation for image
            'is_active' => 'nullable|boolean',
        ]);

        if ($request->has('is_active')) {
            $validatedData['is_active'] = $request->boolean('is_active');
        }

        // dd($validatedData);

        // Find the product by ID
        $product = Product::findOrFail($id);

        // Handle the file upload if an image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageFileName = time() . '_' . $image->getClientOriginalName();
            $resizedImage = Image::make($image)
                ->fit(1080, 1080, function ($constraint) {
                    $constraint->upsize();
                })
                ->encode('jpg', 100);

            // Determine the full storage path
            $storagePath = public_path('products');

            // Ensure the directory exists; create it if necessary
            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }

            // Save the resized image to the public directory
            $imagePath = $storagePath . '/' . $imageFileName;
            $resizedImage->save($imagePath);

            // Delete old image if exists and is not default
            if ($product->image && $product->image !== 'products/default.jpg' && File::exists(public_path($product->image))) {
                File::delete(public_path($product->image));
            }

            // Update the product with new image path
            $validatedData['image'] = 'products/' . $imageFileName;
        } else {
            unset($validatedData['image']);
        }

        // Update the product with validated data
        $product->update($validatedData);

        Cache::forget('home_weekly_products');
        Cache::forget('home_best_products');
        Cache::forget('home_category_sections');

        // Redirect or return a response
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
        if ($request->filled('status')) {
            $redirectParams['status'] = $request->input('status');
        }

        return redirect()->route('product.index', $redirectParams)->with('success', 'Data Produk Berhasil Di Edit.');
    }

    public function toggleStatus($id)
    {
        $product = Product::findOrFail($id);
        $product->is_active = !$product->is_active;
        $product->save();

        Cache::forget('home_weekly_products');
        Cache::forget('home_best_products');
        Cache::forget('home_category_sections');

        $statusText = $product->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Status produk '{$product->product_name}' berhasil {$statusText}.");
    }

    public function view($id)
    {
        $productData = Product::with('category')->findOrFail($id);
        if (!$productData->is_active && !auth()->check()) {
            return redirect()->route('home.index')->with('error', 'Produk ini sedang tidak aktif.');
        }
        $image = $productData->image;
        $imageUrl = asset($image);

        $recentProduct = Product::with('category')->where('is_active', true)->orderBy('id', 'desc')->take(10)->get()->map(function ($product) {
            $product->image_url = asset($product->image);
            return $product;
        });

        return Inertia::render('Product/View', [
            'productData' => array_merge($productData->toArray(), ['image_url' => $imageUrl]),
            "recentProduct" => $recentProduct,
        ]);
    }

    public function search(Request $request)
    {
        $query = $request->input('search');
        $rawSearchBy = $request->input('searchBy');
        $searchBy = in_array($rawSearchBy, ['product_name', 'product_code', 'barcode', 'description', 'sub_category', 'category']) ? $rawSearchBy : 'product_name';
        $categoryId = $request->input('categoryId') ?: $request->input('category_id');
        $isPromo = $request->boolean('promo') || $request->input('promo') === '1' || $request->input('promo') === 'true';

        $products = Product::with(['category', 'category.parent'])->where('is_active', true)->orderBy('id', 'desc');

        if ($isPromo) {
            $today = now()->toDateString();
            $products->whereNotNull('promo_price')
                ->where('promo_price', '>', 0)
                ->whereColumn('promo_price', '<', 'price')
                ->where(function ($q) use ($today) {
                    $q->whereNull('promo_start_date')
                      ->orWhereDate('promo_start_date', '<=', $today);
                })
                ->where(function ($q) use ($today) {
                    $q->whereNull('promo_end_date')
                      ->orWhereDate('promo_end_date', '>=', $today);
                });
        }

        if ($query) {
            if ($searchBy === 'sub_category' || $searchBy === 'category') {
                $products->whereHas('category', function ($catQuery) use ($query) {
                    $catQuery->where('category_name', 'like', '%' . $query . '%')
                             ->orWhereHas('parent', function ($pQuery) use ($query) {
                                 $pQuery->where('category_name', 'like', '%' . $query . '%');
                             });
                });
            } elseif (in_array($searchBy, ['product_code', 'barcode', 'description'])) {
                $products->where($searchBy, 'like', '%' . $query . '%');
            } else {
                $products->where(function ($q) use ($query, $searchBy) {
                    $q->where($searchBy, 'like', '%' . $query . '%')
                      ->orWhere('product_code', 'like', '%' . $query . '%')
                      ->orWhere('barcode', 'like', '%' . $query . '%')
                      ->orWhereHas('category', function ($catQuery) use ($query) {
                          $catQuery->where('category_name', 'like', '%' . $query . '%')
                                   ->orWhereHas('parent', function ($pQuery) use ($query) {
                                       $pQuery->where('category_name', 'like', '%' . $query . '%');
                                   });
                      });
                });
            }
        }

        if ($categoryId) {
            $subCategoryIds = ProductCategory::where('parent_id', $categoryId)->pluck('id')->toArray();
            $allCategoryIds = array_merge([(int)$categoryId], $subCategoryIds);
            $products->whereIn('category_id', $allCategoryIds);
        }

        $products = $products->paginate(20);

        // Map the products to add image_url
        $products->getCollection()->transform(function ($product) {
            $product->image_url = asset($product->image ?: 'products/default.jpg');
            return $product;
        });

        // Append the filter values to the pagination links
        $filterValues = [];
        if ($query) {
            $filterValues['search'] = $query;
        }
        if ($searchBy) {
            $filterValues['searchBy'] = $searchBy;
        }
        if ($categoryId) {
            $filterValues['categoryId'] = $categoryId;
        }
        if ($isPromo) {
            $filterValues['promo'] = 1;
        }
        $products->appends($filterValues);

        $selectedCategory = $categoryId ? ProductCategory::with('parent')->find($categoryId) : null;

        $productCategoryList = ProductCategory::with('parent')->get()->map(function ($cat) {
            $label = $cat->parent ? "{$cat->parent->category_name} ➔ {$cat->category_name}" : $cat->category_name;
            return ['label' => $label, 'value' => $cat->id];
        })->sortBy('label')->prepend(['label' => 'Semua Kategori', 'value' => ''])->values()->toArray();

        return Inertia::render('Product/Search', [
            'data' => $products,
            'search' => $query,
            'searchBy' => $searchBy,
            'categoryId' => $categoryId,
            'isPromo' => $isPromo,
            'selectedCategory' => $selectedCategory,
            'productCategoryList' => $productCategoryList,
        ]);
    }

    public function destroy(Request $request)
    {
        $product = Product::findOrFail($request->id);

        // Delete product image if it exists and is not the default
        if ($product->image && $product->image !== 'products/default.jpg') {
            $imagePath = public_path($product->image);
            if (File::exists($imagePath)) {
                File::delete($imagePath);
            }
        }

        $product->delete();

        Cache::forget('home_weekly_products');
        Cache::forget('home_best_products');
        Cache::forget('home_category_sections');

        return redirect()->route('product.index')->with('success', 'Data Produk Berhasil Dihapus.');
    }

    public function import(Request $request, \App\Services\PriceImportService $service)
    {
        ini_set('memory_limit', '2048M');
        set_time_limit(1800);

        if (!$request->hasFile('file') || !$request->file('file')->isValid()) {
            $errorMsg = 'Gagal mengimpor file: ';
            if ($request->hasFile('file')) {
                $errorMsg .= $request->file('file')->getErrorMessage();
            } else {
                $errorMsg .= 'File tidak terunggah. Pastikan ukuran file sesuai batas server.';
            }
            return back()->with('error', $errorMsg);
        }

        $request->validate([
            'file' => 'required|file|max:102400',
        ]);

        $file = $request->file('file');
        $filePath = $file->getRealPath();

        try {
            $result = $service->importFromFile($filePath);
            return redirect()->route('product.index')->with(
                'success',
                "Import harga selesai! {$result['imported_count']} produk baru ditambahkan, {$result['updated_count']} diperbarui, {$result['promo_count']} produk promo dihitung, {$result['deactivated_count']} produk lama dinonaktifkan."
            );
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal memproses import data: ' . $e->getMessage());
        }
    }
}
