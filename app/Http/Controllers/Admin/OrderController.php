<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Notification;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');
        $status = $request->input('status');

        $ordersQuery = Order::with(['user', 'items.product'])->orderBy('id', 'desc');

        if ($search) {
            $ordersQuery->where('order_number', 'like', '%' . $search . '%')
                        ->orWhereHas('user', function ($q) use ($search) {
                            $q->where('name', 'like', '%' . $search . '%');
                        });
        }

        if ($status) {
            $ordersQuery->where('status', $status);
        }

        $orders = $ordersQuery->paginate(10)->withQueryString();

        return Inertia::render('Admin/Order/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'status' => $status
            ]
        ]);
    }

    public function updateStatus(Order $order, Request $request)
    {
        $request->validate([
            'status' => 'required|in:PENDING,SEDANG_DIPROSES,SELESAI,BATAL',
        ]);

        $oldStatus = $order->status;
        $newStatus = $request->status;

        $order->update(['status' => $newStatus]);

        // Generate customer notification message
        $message = "";
        if ($newStatus === 'SEDANG_DIPROSES') {
            $message = "Pesanan Anda dengan nomor order {$order->order_number} sedang dalam proses packing oleh supermarket.";
        } elseif ($newStatus === 'SELESAI') {
            $message = "Pesanan Anda dengan nomor order {$order->order_number} telah selesai diproses dan siap dikirim/diambil.";
        } elseif ($newStatus === 'BATAL') {
            $message = "Pesanan Anda dengan nomor order {$order->order_number} telah dibatalkan.";
            
            // If order is cancelled, return the product stocks back and adjust points
            if ($oldStatus !== 'BATAL') {
                foreach ($order->items as $item) {
                    $item->product->increment('quantity', $item->quantity);
                }

                // Adjust user cashback points
                if ($order->user) {
                    $refundedPoints = (float)$order->points_used;
                    $deductedEarned = (float)$order->cashback_earned;
                    $newPoints = max(0, $order->user->cashback_points + $refundedPoints - $deductedEarned);
                    $order->user->update(['cashback_points' => $newPoints]);
                }
            }
        }

        if ($message) {
            Notification::create([
                'user_id' => $order->user_id,
                'message' => $message,
                'is_read' => false,
            ]);
        }

        return redirect()->back()->with('success', 'Status transaksi berhasil diubah.');
    }

    public function updateItemQuantity(Order $order, Request $request)
    {
        $request->validate([
            'item_id' => 'required|exists:order_items,id',
            'quantity' => 'required|integer|min:0',
        ]);

        $item = OrderItem::with('product')->findOrFail($request->item_id);
        $oldQty = $item->quantity;
        $newQty = $request->quantity;

        if ($newQty === 0) {
            // Delete item and restore stock
            $item->product->increment('quantity', $oldQty);
            $item->delete();
        } else {
            $diff = $newQty - $oldQty;

            // Check if stock is sufficient if quantity is increased
            if ($diff > 0 && $item->product->quantity < $diff) {
                return redirect()->back()->with('error', 'Stok produk ' . $item->product->product_name . ' tidak mencukupi.');
            }

            // Update item quantity
            $item->update(['quantity' => $newQty]);

            // Adjust stock
            if ($diff > 0) {
                $item->product->decrement('quantity', $diff);
            } else {
                $item->product->increment('quantity', abs($diff));
            }
        }

        // Recalculate order total price
        $totalPrice = (float) $order->items()->sum(\DB::raw('quantity * price'));
        $finalPrice = max(0, $totalPrice - (float)$order->points_used);
        $order->update([
            'total_price' => $totalPrice,
            'final_price' => $finalPrice,
        ]);

        return redirect()->back()->with('success', 'Jumlah barang transaksi berhasil diubah.');
    }

    public function destroy(Order $order)
    {
        // Restore product stock if the status wasn't cancelled yet
        if ($order->status !== 'BATAL') {
            foreach ($order->items as $item) {
                $item->product->increment('quantity', $item->quantity);
            }
        }

        $order->delete();

        return redirect()->back()->with('success', 'Transaksi berhasil dihapus.');
    }

    public function printReceipt(Order $order)
    {
        $order->load(['user', 'items.product']);
        return Inertia::render('Admin/Order/PrintReceipt', [
            'order' => $order,
        ]);
    }

    public function export()
    {
        $orders = Order::with('user')->orderBy('id', 'desc')->get();
        
        $filename = "laporan_penjualan_" . date('Ymd_His') . ".csv";
        $headers = [
            "Content-type" => "text/csv; charset=UTF-8",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        ];

        $callback = function() use($orders) {
            $file = fopen('php://output', 'w');
            
            // Add UTF-8 BOM for proper excel loading
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            fputcsv($file, [
                'Nomor Order', 
                'Tanggal', 
                'Nama Pelanggan', 
                'Alamat Pengiriman', 
                'Subtotal Harga', 
                'Poin Dipakai',
                'Cashback Diperoleh',
                'Total Bayar',
                'Status'
            ], ';');

            foreach ($orders as $order) {
                $final = $order->final_price ?? ($order->total_price - $order->points_used);
                fputcsv($file, [
                    $order->order_number,
                    $order->created_at ? $order->created_at->format('Y-m-d H:i:s') : '-',
                    $order->user?->name ?? 'User Dihapus',
                    $order->shipping_address,
                    $order->total_price,
                    $order->points_used,
                    $order->cashback_earned,
                    $final,
                    $order->status
                ], ';');
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
