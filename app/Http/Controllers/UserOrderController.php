<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class UserOrderController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        
        $orders = Order::with(['items.product'])
            ->where('user_id', $user->id)
            ->orderBy('id', 'desc')
            ->get();

        return Inertia::render('User/Order/Index', [
            'orders' => $orders
        ]);
    }

    public function notifications()
    {
        $user = Auth::user();
        
        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('id', 'desc')
            ->get();

        return Inertia::render('User/Notification/Index', [
            'notifications' => $notifications
        ]);
    }

    public function readNotification(Notification $notification)
    {
        $user = Auth::user();
        if ($notification->user_id !== $user->id) {
            abort(403);
        }

        $notification->update(['is_read' => true]);

        return redirect()->back()->with('success', 'Notifikasi ditandai telah dibaca.');
    }
}
