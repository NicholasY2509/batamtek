<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class BannerController extends Controller
{
    public function index()
    {
        $banners = Banner::orderBy('order_priority', 'asc')->orderBy('id', 'desc')->get();

        return Inertia::render('Admin/Banner/Index', [
            'banners' => $banners,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'image' => 'required|image|max:5120', // max 5MB
            'link' => 'nullable|string|max:255',
        ]);

        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = time() . '_' . $image->getClientOriginalName();
            $storagePath = public_path('banners');

            if (!File::isDirectory($storagePath)) {
                File::makeDirectory($storagePath, 0777, true, true);
            }

            $image->move($storagePath, $imageName);
            $validated['image'] = 'banners/' . $imageName;
        }

        Banner::create($validated);
        \Illuminate\Support\Facades\Cache::forget('home_banners');

        return redirect()->back()->with('success', 'Banner baru berhasil ditambahkan!');
    }

    public function destroy($id)
    {
        $banner = Banner::findOrFail($id);

        if ($banner->image && File::exists(public_path($banner->image))) {
            File::delete(public_path($banner->image));
        }

        $banner->delete();
        \Illuminate\Support\Facades\Cache::forget('home_banners');

        return redirect()->back()->with('success', 'Banner berhasil dihapus!');
    }
}
