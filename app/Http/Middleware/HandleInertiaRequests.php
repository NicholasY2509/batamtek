<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Tightenco\Ziggy\Ziggy;
use Illuminate\Support\Facades\Cache;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): string|null
    {
        if (file_exists(public_path('build/manifest.json'))) {
            return md5_file(public_path('build/manifest.json'));
        }
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $request->user(),
            ],
            'ziggy' => function () use ($request) {
                return array_merge((new Ziggy)->toArray(), [
                    'location' => $request->url(),
                ]);
            },
            'flash' => [
                'message' => fn () => $request->session()->get('success')
            ],
            'whatsapp_number' => fn () => Cache::remember('setting_wa', 3600, fn () => \App\Models\Setting::where('key', 'whatsapp_number')->value('value') ?? '6285260988988'),
            'unread_notifications_count' => fn () => $request->user()
                ? \App\Models\Notification::where('user_id', $request->user()->id)->where('is_read', false)->count()
                : 0,
            'cashback_settings' => fn () => Cache::remember('cashback_settings', 3600, fn () => [
                'min_spend' => (float)(\App\Models\Setting::where('key', 'cashback_min_spend')->value('value') ?? 2000000),
                'percentage' => (float)(\App\Models\Setting::where('key', 'cashback_percentage')->value('value') ?? 1),
            ]),
            'global_categories' => fn () => Cache::remember('global_categories_tree', 1800, function () {
                return \App\Models\ProductCategory::whereNull('parent_id')
                    ->select(['id', 'category_name', 'icon', 'parent_id', 'banner_image'])
                    ->where(function ($q) {
                        $q->whereHas('products', function ($pq) {
                            $pq->where('is_active', true);
                        })->orWhereHas('children.products', function ($cq) {
                            $cq->where('is_active', true);
                        });
                    })
                    ->orderBy('category_name', 'asc')
                    ->with(['children' => function ($query) {
                        $query->select(['id', 'category_name', 'icon', 'parent_id', 'banner_image'])
                              ->whereHas('products', function ($q) {
                                  $q->where('is_active', true);
                              })
                              ->orderBy('category_name', 'asc');
                    }])
                    ->get();
            }),
            'terms_settings' => fn () => Cache::remember('terms_settings', 3600, fn () => [
                'cara_belanja' => \App\Models\Setting::where('key', 'terms_cara_belanja')->value('value'),
                'pengiriman' => \App\Models\Setting::where('key', 'terms_pengiriman')->value('value'),
            ]),
        ]);
    }
}
