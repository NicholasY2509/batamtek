import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";
import { Button, Card, CardBody, Input, Typography } from "@material-tailwind/react";
import React from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Index({ auth, settings, flash }) {
    const { data, setData, post, processing, errors } = useForm({
        cashback_min_spend: settings.cashback_min_spend || "2000000",
        cashback_percentage: settings.cashback_percentage || "1",
        whatsapp_number: settings.whatsapp_number || "6285260988988",
        bank_name: settings.bank_name || "BCA",
        bank_account_number: settings.bank_account_number || "3830418899",
        bank_account_name: settings.bank_account_name || "Wahyudi Salim",
        shipping_bank_name: settings.shipping_bank_name || "BCA",
        shipping_bank_account_number: settings.shipping_bank_account_number || "3831779550",
        shipping_bank_account_name: settings.shipping_bank_account_name || "ARIFIN",
        terms_cara_belanja: settings.terms_cara_belanja || "",
        terms_pengiriman: settings.terms_pengiriman || "",
        promo_section_title: settings.promo_section_title || "Promosi Minggu Ini",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("admin.settings.update"), {
            onSuccess: () => toast.success("Pengaturan Toko & Syarat Ketentuan berhasil disimpan!"),
        });
    };

    const formatRp = (num) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(num || 0);
    };

    return (
        <AuthenticatedLayout auth={auth}>
            <Head title="Pengaturan Toko & Cashback" />

            <div className="py-8 px-4 max-w-5xl mx-auto space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <Typography variant="h3" className="font-extrabold text-gray-900">
                            Pengaturan Toko, Cashback & Syarat Ketentuan
                        </Typography>
                        <Typography className="text-sm text-gray-500">
                            Kelola aturan cashback, rekening pembayaran, serta teks Panduan Belanja & Pengiriman website.
                        </Typography>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Judul Seksi Promo Beranda Card */}
                    <Card className="shadow-lg rounded-2xl border border-gray-100 border-l-4 border-l-amber-500">
                        <CardBody className="p-6 space-y-4">
                            <div className="flex items-center gap-3 border-b pb-4 border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-lg">
                                    <i className="fa-solid fa-fire" />
                                </div>
                                <div>
                                    <Typography variant="h6" className="font-bold text-gray-900">
                                        Judul Seksi Promosi di Beranda (Homepage)
                                    </Typography>
                                    <Typography className="text-xs text-gray-500">
                                        Ubah teks judul seksi promo yang ditampilkan di halaman depan (misal: "Promosi Minggu Ini", "Promo Gajian", "Super Sale", dsb).
                                    </Typography>
                                </div>
                            </div>

                            <div>
                                <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                    Judul Seksi Promosi
                                </Typography>
                                <Input
                                    type="text"
                                    size="lg"
                                    value={data.promo_section_title}
                                    onChange={(e) => setData("promo_section_title", e.target.value)}
                                    error={!!errors.promo_section_title}
                                    placeholder="Contoh: Promosi Minggu Ini"
                                />
                                <p className="text-[11px] text-gray-400 mt-1">
                                    Judul ini akan langsung menggantikan teks di halaman beranda depan toko online.
                                </p>
                            </div>
                        </CardBody>
                    </Card>

                    {/* Syarat & Ketentuan Modal Text Settings Card */}
                    <Card className="shadow-lg rounded-2xl border border-gray-100 border-l-4 border-l-primary">
                        <CardBody className="p-6 space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4 border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                                    <i className="fa-solid fa-file-contract" />
                                </div>
                                <div>
                                    <Typography variant="h6" className="font-bold text-gray-900">
                                        Kelola Teks Syarat & Ketentuan (Popup Modal Header)
                                    </Typography>
                                    <Typography className="text-xs text-gray-500">
                                        Ubah aturan & panduan belanja / pengiriman yang muncul saat pengunjung mengklik menu Cara Belanja atau Pengiriman di header website.
                                    </Typography>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <Typography className="text-xs font-bold text-gray-800 mb-1 flex items-center gap-1.5">
                                        <i className="fa-solid fa-circle-info text-primary" />
                                        <span>Teks Panduan "Cara Belanja"</span>
                                    </Typography>
                                    <textarea
                                        rows={8}
                                        value={data.terms_cara_belanja}
                                        onChange={(e) => setData("terms_cara_belanja", e.target.value)}
                                        className="w-full text-xs p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary font-mono leading-relaxed"
                                        placeholder="Ketik teks panduan belanja di sini..."
                                    />
                                    <p className="text-[11px] text-gray-400 mt-1">Teks di atas akan otomatis tampil pada Modal Popup Cara Belanja saat pembeli mengkliknya.</p>
                                </div>

                                <div>
                                    <Typography className="text-xs font-bold text-gray-800 mb-1 flex items-center gap-1.5">
                                        <i className="fa-solid fa-truck text-primary" />
                                        <span>Teks Ketentuan "Pengiriman"</span>
                                    </Typography>
                                    <textarea
                                        rows={8}
                                        value={data.terms_pengiriman}
                                        onChange={(e) => setData("terms_pengiriman", e.target.value)}
                                        className="w-full text-xs p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary font-mono leading-relaxed"
                                        placeholder="Ketik ketentuan pengiriman di sini..."
                                    />
                                    <p className="text-[11px] text-gray-400 mt-1">Teks di atas akan otomatis tampil pada Modal Popup Pengiriman saat pembeli mengkliknya.</p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    {/* Cashback Settings Card */}
                    <Card className="shadow-lg rounded-2xl border border-gray-100">
                        <CardBody className="p-6 space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4 border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-lg">
                                    <i className="fa-solid fa-coins" />
                                </div>
                                <div>
                                    <Typography variant="h6" className="font-bold text-gray-900">
                                        Aturan Cashback Poin
                                    </Typography>
                                    <Typography className="text-xs text-gray-500">
                                        Poin yang diperoleh dapat digunakan pembeli untuk potongan belanja berikutnya (1 Poin = Rp 1).
                                    </Typography>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 tablet:grid-cols-1 gap-6">
                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Minimal Belanja untuk Cashback (Rp)
                                    </Typography>
                                    <Input
                                        type="number"
                                        size="lg"
                                        value={data.cashback_min_spend}
                                        onChange={(e) => setData("cashback_min_spend", e.target.value)}
                                        error={!!errors.cashback_min_spend}
                                        placeholder="Contoh: 2000000"
                                        required
                                    />
                                    <p className="text-[11px] text-gray-500 mt-1">
                                        Nilai minimal: <span className="font-bold text-amber-700">{formatRp(data.cashback_min_spend)}</span>
                                    </p>
                                </div>

                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Persentase Cashback (%)
                                    </Typography>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        size="lg"
                                        value={data.cashback_percentage}
                                        onChange={(e) => setData("cashback_percentage", e.target.value)}
                                        error={!!errors.cashback_percentage}
                                        placeholder="Contoh: 1"
                                        required
                                    />
                                    <p className="text-[11px] text-gray-500 mt-1">
                                        Pelanggan mendapat <span className="font-bold text-emerald-600">{data.cashback_percentage}%</span> poin dari total belanja.
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    {/* WhatsApp Settings Card */}
                    <Card className="shadow-lg rounded-2xl border border-gray-100">
                        <CardBody className="p-6 space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4 border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-green-500/10 text-green-600 flex items-center justify-center font-bold text-lg">
                                    <i className="fab fa-whatsapp" />
                                </div>
                                <div>
                                    <Typography variant="h6" className="font-bold text-gray-900">
                                        Kontak WhatsApp Admin
                                    </Typography>
                                    <Typography className="text-xs text-gray-500">
                                        Nomor ini ditampilkan pada tombol chat floating & konfirmasi order.
                                    </Typography>
                                </div>
                            </div>

                            <div>
                                <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                    Nomor WhatsApp Admin (Format 628...)
                                </Typography>
                                <Input
                                    type="text"
                                    size="lg"
                                    value={data.whatsapp_number}
                                    onChange={(e) => setData("whatsapp_number", e.target.value)}
                                    error={!!errors.whatsapp_number}
                                    placeholder="6285260988988"
                                    required
                                />
                            </div>
                        </CardBody>
                    </Card>

                    {/* Rekening Belanja Card */}
                    <Card className="shadow-lg rounded-2xl border border-gray-100">
                        <CardBody className="p-6 space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4 border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-lg">
                                    <i className="fa-solid fa-building-columns" />
                                </div>
                                <div>
                                    <Typography variant="h6" className="font-bold text-gray-900">
                                        Rekening Pembayaran Belanja
                                    </Typography>
                                    <Typography className="text-xs text-gray-500">
                                        Rekening ini ditampilkan kepada pelanggan untuk transfer pembayaran barang belanja.
                                    </Typography>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 tablet:grid-cols-1 gap-6">
                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Nama Bank
                                    </Typography>
                                    <Input
                                        type="text"
                                        size="lg"
                                        value={data.bank_name}
                                        onChange={(e) => setData("bank_name", e.target.value)}
                                        error={!!errors.bank_name}
                                        placeholder="BCA"
                                        required
                                    />
                                </div>

                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Nomor Rekening
                                    </Typography>
                                    <Input
                                        type="text"
                                        size="lg"
                                        value={data.bank_account_number}
                                        onChange={(e) => setData("bank_account_number", e.target.value)}
                                        error={!!errors.bank_account_number}
                                        placeholder="3830418899"
                                        required
                                    />
                                </div>

                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Atas Nama
                                    </Typography>
                                    <Input
                                        type="text"
                                        size="lg"
                                        value={data.bank_account_name}
                                        onChange={(e) => setData("bank_account_name", e.target.value)}
                                        error={!!errors.bank_account_name}
                                        placeholder="Wahyudi Salim"
                                        required
                                    />
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    {/* Rekening Ongkos Kirim Card */}
                    <Card className="shadow-lg rounded-2xl border border-gray-100">
                        <CardBody className="p-6 space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4 border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold text-lg">
                                    <i className="fa-solid fa-truck" />
                                </div>
                                <div>
                                    <Typography variant="h6" className="font-bold text-gray-900">
                                        Rekening Ongkos Kirim
                                    </Typography>
                                    <Typography className="text-xs text-gray-500">
                                        Rekening ini ditampilkan kepada pelanggan untuk transfer ongkos kirim (terpisah dari belanja).
                                    </Typography>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 tablet:grid-cols-1 gap-6">
                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Nama Bank (Ongkir)
                                    </Typography>
                                    <Input
                                        type="text"
                                        size="lg"
                                        value={data.shipping_bank_name}
                                        onChange={(e) => setData("shipping_bank_name", e.target.value)}
                                        error={!!errors.shipping_bank_name}
                                        placeholder="BCA"
                                        required
                                    />
                                </div>

                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Nomor Rekening (Ongkir)
                                    </Typography>
                                    <Input
                                        type="text"
                                        size="lg"
                                        value={data.shipping_bank_account_number}
                                        onChange={(e) => setData("shipping_bank_account_number", e.target.value)}
                                        error={!!errors.shipping_bank_account_number}
                                        placeholder="3831779550"
                                        required
                                    />
                                </div>

                                <div>
                                    <Typography className="text-xs font-semibold text-gray-700 mb-2">
                                        Atas Nama (Ongkir)
                                    </Typography>
                                    <Input
                                        type="text"
                                        size="lg"
                                        value={data.shipping_bank_account_name}
                                        onChange={(e) => setData("shipping_bank_account_name", e.target.value)}
                                        error={!!errors.shipping_bank_account_name}
                                        placeholder="ARIFIN"
                                        required
                                    />
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            size="lg"
                            className="bg-primary text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg"
                            disabled={processing}
                            loading={processing}
                        >
                            Simpan Pengaturan
                        </Button>
                    </div>
                </form>
            </div>
            <ToastContainer />
        </AuthenticatedLayout>
    );
}
