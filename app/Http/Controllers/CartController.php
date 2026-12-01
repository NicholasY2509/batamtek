<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CartController extends Controller
{

    public function index()
    {
        /** @var \App\Models\User $user **/
        $user = Auth::user();
        $cartItems = $user->cart()->with('product')->get();
        $cartItems->transform(function ($cartItem) {
            $cartItem->product->image_url = asset($cartItem->product->image);
            return $cartItem;
        });

        return Inertia::render('Cart/Index', [
            'cartItems' => $cartItems,
        ]);
    }

    public function add(Request $request)
    {
        $user = Auth::user();

        $product = \App\Models\Product::findOrFail($request->product_id);

        if ($product->is_active === false) {
            return redirect()->back()->with('error', 'Produk ini sedang tidak aktif dan tidak dapat dipesan.');
        }

        // Check if the promo period has expired
        if ($product->promo_price && $product->promo_end_date) {
            $now = now()->startOfDay();
            $endDate = \Carbon\Carbon::parse($product->promo_end_date)->startOfDay();
            if ($now->greaterThan($endDate)) {
                return redirect()->back()->with('error', 'Produk promo ini sudah berakhir dan tidak dapat dipesan.');
            }
        }

        $existingCartItem = Cart::where('user_id', $user->id)
            ->where('product_id', $request->product_id)
            ->first();

        if ($existingCartItem) {
            // Update quantity if the item already exists in the cart
            $existingCartItem->update([
                'quantity' => $existingCartItem->quantity + ($request->quantity ?? 1),
            ]);
        } else {
            // Create a new cart item if it doesn't exist
            Cart::create([
                'user_id' => $user->id,
                'product_id' => $request->product_id,
                'quantity' => $request->quantity ?? 1,
            ]);
        }

        return redirect()->back()->with('success', 'Product Berhasil Ditambahkan ke Dalam Keranjang');
    }

    public function update(Cart $cart, Request $request)
    {
        // dd($cart);
        $cart->update([
            'quantity' => $request->quantity,
        ]);

        return redirect()->back()->with('success', 'Cart item updated successfully.');
    }

    public function remove(Cart $cart)
    {
        // dd($cart);
        $cart->delete();

        return redirect()->back()->with('success', 'Item removed from cart successfully.');
    }

    public function checkout(Request $request)
    {
        $user = Auth::user();
        
        $request->validate([
            'shipping_address' => 'required|string|max:1000',
        ]);

        $cartItems = $user->cart()->with('product')->get();
        if ($cartItems->isEmpty()) {
            return redirect()->back()->with('error', 'Keranjang Anda kosong.');
        }

        $totalPrice = 0;
        
        // Stock check
        foreach ($cartItems as $item) {
            if ($item->product->quantity < $item->quantity) {
                return redirect()->back()->with('error', 'Stok untuk produk ' . $item->product->product_name . ' tidak mencukupi.');
            }
            
            // Check promo status
            $unitPrice = $item->product->price;
            if ($item->product->promo_price && $item->product->promo_start_date && $item->product->promo_end_date) {
                $now = now()->startOfDay();
                $start = \Carbon\Carbon::parse($item->product->promo_start_date)->startOfDay();
                $end = \Carbon\Carbon::parse($item->product->promo_end_date)->startOfDay();
                if ($now->greaterThanOrEqualTo($start) && $now->lessThanOrEqualTo($end)) {
                    $unitPrice = $item->product->promo_price;
                }
            }
            
            $totalPrice += $unitPrice * $item->quantity;
        }

        // Calculate points redemption
        $pointsAvailable = (float) ($user->cashback_points ?? 0);
        $pointsToUse = 0;
        if ($request->boolean('use_points') && $pointsAvailable > 0) {
            $requestedPoints = $request->input('points_to_use') !== null ? (float)$request->input('points_to_use') : $pointsAvailable;
            $pointsToUse = min($pointsAvailable, $totalPrice, max(0, $requestedPoints));
        }

        $finalPrice = max(0, $totalPrice - $pointsToUse);

        // Calculate cashback earnings
        $minSpend = (float) (\App\Models\Setting::where('key', 'cashback_min_spend')->value('value') ?? 2000000);
        $percentage = (float) (\App\Models\Setting::where('key', 'cashback_percentage')->value('value') ?? 1);
        $cashbackEarned = 0;

        if ($totalPrice >= $minSpend && $percentage > 0) {
            $cashbackEarned = round($totalPrice * ($percentage / 100), 2);
        }

        // Create Order
        $deliveryMethod = $request->input('delivery_method', 'delivery');
        $shippingAddress = $deliveryMethod === 'pickup' 
            ? 'Ambil di Toko (Batam Teknik)' 
            : ($request->shipping_address ?: 'Ambil di Toko (Batam Teknik)');

        $orderNumber = 'ORD-' . date('Ymd') . '-' . strtoupper(\Illuminate\Support\Str::random(5));
        $order = \App\Models\Order::create([
            'user_id' => $user->id,
            'order_number' => $orderNumber,
            'shipping_address' => $shippingAddress,
            'delivery_method' => $deliveryMethod,
            'status' => 'PENDING',
            'total_price' => $totalPrice,
            'points_used' => $pointsToUse,
            'cashback_earned' => $cashbackEarned,
            'final_price' => $finalPrice,
        ]);

        // Update User Points: deduct used points & add earned points
        $newPoints = max(0, $user->cashback_points - $pointsToUse + $cashbackEarned);
        $user->update(['cashback_points' => $newPoints]);

        // Create Order Items and decrease stock
        foreach ($cartItems as $item) {
            $unitPrice = $item->product->price;
            if ($item->product->promo_price && $item->product->promo_start_date && $item->product->promo_end_date) {
                $now = now()->startOfDay();
                $start = \Carbon\Carbon::parse($item->product->promo_start_date)->startOfDay();
                $end = \Carbon\Carbon::parse($item->product->promo_end_date)->startOfDay();
                if ($now->greaterThanOrEqualTo($start) && $now->lessThanOrEqualTo($end)) {
                    $unitPrice = $item->product->promo_price;
                }
            }

            \App\Models\OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $item->product_id,
                'quantity' => $item->quantity,
                'price' => $unitPrice,
            ]);

            $item->product->decrement('quantity', $item->quantity);
        }

        // Clear cart
        $user->cart()->delete();

        return redirect()->route('cart.orderSuccess', ['order' => $order->id])->with('success', 'Pesanan berhasil dibuat!');
    }

    public function orderSuccess(\App\Models\Order $order)
    {
        $user = Auth::user();
        if ($order->user_id !== $user->id) {
            abort(403);
        }

        $order->load('items.product');

        // Fetch settings
        $whatsappNumber = \App\Models\Setting::where('key', 'whatsapp_number')->value('value') ?? '6285260988988';
        $bankName = \App\Models\Setting::where('key', 'bank_name')->value('value') ?? 'BCA';
        $bankAccountNumber = \App\Models\Setting::where('key', 'bank_account_number')->value('value') ?? '3830418899';
        $bankAccountName = \App\Models\Setting::where('key', 'bank_account_name')->value('value') ?? 'Wahyudi Salim';

        $shippingBankName = \App\Models\Setting::where('key', 'shipping_bank_name')->value('value') ?? 'BCA';
        $shippingBankAccountNumber = \App\Models\Setting::where('key', 'shipping_bank_account_number')->value('value') ?? '3831779550';
        $shippingBankAccountName = \App\Models\Setting::where('key', 'shipping_bank_account_name')->value('value') ?? 'ARIFIN';

        return Inertia::render('Cart/OrderSuccess', [
            'order' => $order,
            'storeSettings' => [
                'whatsapp_number' => $whatsappNumber,
                'bank_name' => $bankName,
                'bank_account_number' => $bankAccountNumber,
                'bank_account_name' => $bankAccountName,
                'shipping_bank_name' => $shippingBankName,
                'shipping_bank_account_number' => $shippingBankAccountNumber,
                'shipping_bank_account_name' => $shippingBankAccountName,
            ]
        ]);
    }
}
