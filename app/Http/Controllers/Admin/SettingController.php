<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Cache;

class SettingController extends Controller
{
    public function index()
    {
        $settingsData = Setting::all()->pluck('value', 'key')->toArray();

        $defaultCaraBelanja = "Jam Operasional :\nSetiap Hari Mulai Jam 09.00-20.00 Wib\n\nPendaftaran :\nA. Untuk Member baru Pengguna Website via PC :\nKlik Daftar Akun Baru ( warna Biru ) di sisi atas Web atau bisa daftar langsung via user Facebook atau Google Anda.\nSilahkan isi data diri Anda secara lengkap & benar.\n\nB. Pengguna aplikasi android/IOS via smartphone :\nKlik ikon masuk disisi kiri atas aplikasi Batam Teknik,\nSilahkan isi data diri Anda secara lengkap & benar.\n\nA & B : Buat Password Anda.\n( Wajib mengisi data nomor Handphone & alamat Email Anda dengan Benar untuk keperluan transaksi )\n\nDan selanjutnya Anda akan langsung terdata sebagai member Batam Teknik\n\nLupa kata sandi / Password :\nA.Klik ikon lupa kata sandi di sisi tengah Web.\nB.Klik ikon masuk di pada Aplikasi Batam Teknik kemudian klik lupa kata sandi setelah itu masukkan alamat email Anda & input kode disamping kotak hitam & kemudian cek inbox email Anda ,sistem kami akan segera mendirect Anda ke halaman Batam Teknik";

        $defaultPengiriman = "ANTAR KE TUJUAN...\n\nSaat ini untuk mempermudah Anda Berbelanja...\nKami memberikan Layanan Pengiriman ke Alamat Anda sesuai Tujuan Pesanan...\n\n• Kemudian Klik Metode Pengiriman di Halaman Check Out & Input Alamat Tujuan.\n• Jadwal Pengiriman Setiap Hari Mulai : Jam 09.00 - 20.00 Wib\n• Lama Pengiriman Maksimal 2x24 Jam terhitung sejak Tanggal & Jam pembayaran Kami Terima.\n• Pengiriman via Jasa Kurir Gosend / GrabExpress / GoCar / GrabCar Berlaku sesuai Tarif Jasa Kurir untuk Alamat Pengiriman Kota Medan & Sekitarnya.\n• Jika belanja diatas ketentuan Gosend / GrabExpress akan di alihkan ke pengiriman via GoCar / GrabCar.\n• Pengiriman untuk Alamat Luar Kota Medan akan mengikuti Tarif Jasa Kurir.";

        $settings = [
            'cashback_min_spend' => $settingsData['cashback_min_spend'] ?? '2000000',
            'cashback_percentage' => $settingsData['cashback_percentage'] ?? '1',
            'whatsapp_number' => $settingsData['whatsapp_number'] ?? '6285260988988',
            'bank_name' => $settingsData['bank_name'] ?? 'BCA',
            'bank_account_number' => $settingsData['bank_account_number'] ?? '3830418899',
            'bank_account_name' => $settingsData['bank_account_name'] ?? 'Wahyudi Salim',
            'shipping_bank_name' => $settingsData['shipping_bank_name'] ?? 'BCA',
            'shipping_bank_account_number' => $settingsData['shipping_bank_account_number'] ?? '3831779550',
            'shipping_bank_account_name' => $settingsData['shipping_bank_account_name'] ?? 'ARIFIN',
            'terms_cara_belanja' => $settingsData['terms_cara_belanja'] ?? $defaultCaraBelanja,
            'terms_pengiriman' => $settingsData['terms_pengiriman'] ?? $defaultPengiriman,
            'promo_section_title' => $settingsData['promo_section_title'] ?? 'Promosi Minggu Ini',
        ];

        return Inertia::render('Admin/Setting/Index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'promo_section_title' => 'nullable|string|max:100',
            'cashback_min_spend' => 'required|numeric|min:0',
            'cashback_percentage' => 'required|numeric|min:0|max:100',
            'whatsapp_number' => 'required|string|max:50',
            'bank_name' => 'required|string|max:100',
            'bank_account_number' => 'required|string|max:100',
            'bank_account_name' => 'required|string|max:200',
            'shipping_bank_name' => 'required|string|max:100',
            'shipping_bank_account_number' => 'required|string|max:100',
            'shipping_bank_account_name' => 'required|string|max:200',
            'terms_cara_belanja' => 'nullable|string',
            'terms_pengiriman' => 'nullable|string',
        ]);

        $keys = [
            'promo_section_title',
            'cashback_min_spend',
            'cashback_percentage',
            'whatsapp_number',
            'bank_name',
            'bank_account_number',
            'bank_account_name',
            'shipping_bank_name',
            'shipping_bank_account_number',
            'shipping_bank_account_name',
            'terms_cara_belanja',
            'terms_pengiriman',
        ];

        foreach ($keys as $key) {
            Setting::updateOrInsert(
                ['key' => $key],
                ['value' => $request->input($key, ''), 'updated_at' => now()]
            );
        }

        Cache::forget('terms_settings');
        Cache::forget('setting_wa');
        Cache::forget('cashback_settings');
        Cache::forget('home_promo_title');
        Cache::forget('home_weekly_products');

        return redirect()->back()->with('success', 'Pengaturan Toko, Cashback, dan Syarat & Ketentuan berhasil diperbarui.');
    }
}
