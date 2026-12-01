import React from "react";
import Guest from "@/Layouts/Guest";
import Footer from "@/Components/Footer";
import { Button, Card, CardBody, Typography } from "@material-tailwind/react";
import { Head, Link } from "@inertiajs/react";

export default function OrderSuccess({ auth, order, storeSettings }) {
    const formattedTotal = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(order.total_price);

    // Format WA message
    const buildWaLink = () => {
        let itemsText = "";
        order.items.forEach((item, index) => {
            const formattedPrice = new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
            }).format(item.price);
            itemsText += `${index + 1}. ${item.product.product_name} (x${item.quantity}) - ${formattedPrice}\n`;
        });

        const messageText = 
`Halo Admin Batam Teknik, saya ingin mengonfirmasi pesanan saya:

*Nomor Order:* ${order.order_number}
*Nama:* ${auth.user.name}
*Alamat Pengiriman:* ${order.shipping_address}

*Rincian Barang:*
${itemsText}
*Total Transfer:* ${formattedTotal}
*Metode Pembayaran:*
1. Belanja: Transfer ${storeSettings.bank_name} (${storeSettings.bank_account_number} a/n ${storeSettings.bank_account_name})
2. Ongkir: Transfer ${storeSettings.shipping_bank_name || 'BCA'} (${storeSettings.shipping_bank_account_number || '3831779550'} a/n ${storeSettings.shipping_bank_account_name || 'ARIFIN'})

Mohon segera diproses ya. Terima kasih!`;

        return `https://api.whatsapp.com/send?phone=${storeSettings.whatsapp_number}&text=${encodeURIComponent(messageText)}`;
    };

    return (
        <Guest auth={auth.user} title={"Detail Pesanan"}>
            <Head title="Order Berhasil" />
            <div className="py-12 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <Card className="shadow-xl rounded-2xl border border-gray-100">
                    <CardBody className="p-8">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-check text-2xl" />
                            </div>
                            <Typography className="text-2xl font-extrabold text-gray-900">
                                Pesanan Anda Berhasil Dibuat!
                            </Typography>
                            <Typography className="text-gray-500 mt-1">
                                Nomor Order: <span className="font-semibold text-primary">{order.order_number}</span>
                            </Typography>
                        </div>

                        <hr className="my-6 border-gray-200" />

                        {/* List Items */}
                        <div className="mb-6">
                            <Typography variant="h6" className="text-gray-800 mb-3 font-semibold">
                                Daftar Belanjaan
                            </Typography>
                            <div className="space-y-4">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                                        <div>
                                            <Typography className="font-medium text-gray-800">
                                                {item.product.product_name}
                                            </Typography>
                                            <Typography className="text-xs text-gray-500">
                                                Qty: {item.quantity} x {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(item.price)}
                                            </Typography>
                                        </div>
                                        <Typography className="font-bold text-gray-800">
                                            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(item.price * item.quantity)}
                                        </Typography>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Address */}
                        <div className="mb-6 bg-gray-50 p-4 rounded-xl">
                            <Typography variant="h6" className="text-gray-800 text-sm font-semibold mb-1">
                                Alamat / Metode Pengiriman:
                            </Typography>
                            <Typography className="text-sm text-gray-700">
                                {order.shipping_address}
                            </Typography>
                        </div>

                        {/* Bank Details - Dual Accounts */}
                        <div className="mb-8 space-y-4">
                            <Typography variant="h6" className="text-gray-900 font-bold text-base mb-2">
                                💳 Informasi Transfer Rekening Bank:
                            </Typography>

                            {/* Rekening 1: Belanja */}
                            <div className="border border-blue-200 bg-blue-50/60 p-5 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="bg-blue-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">1. Rekening Belanja</span>
                                </div>
                                <div className="text-sm text-gray-800 space-y-1">
                                    <p className="font-bold text-gray-900">Bank: {storeSettings.bank_name}</p>
                                    <p className="font-bold text-gray-900 text-base select-all">No. Rekening: {storeSettings.bank_account_number}</p>
                                    <p className="font-bold text-gray-900">Atas Nama: {storeSettings.bank_account_name}</p>
                                </div>
                            </div>

                            {/* Rekening 2: Ongkir */}
                            <div className="border border-orange-200 bg-orange-50/60 p-5 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="bg-orange-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">2. Rekening Ongkos Kirim</span>
                                </div>
                                <div className="text-sm text-gray-800 space-y-1">
                                    <p className="font-bold text-gray-900">Bank: {storeSettings.shipping_bank_name || 'BCA'}</p>
                                    <p className="font-bold text-gray-900 text-base select-all">No. Rekening: {storeSettings.shipping_bank_account_number || '3831779550'}</p>
                                    <p className="font-bold text-gray-900">Atas Nama: {storeSettings.shipping_bank_account_name || 'ARIFIN'}</p>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 italic mt-2">
                                *Silakan lakukan transfer sesuai rekening di atas dan kirim bukti transfer ke WhatsApp Admin di bawah ini.
                            </p>
                        </div>

                        {/* Order Summary & Cashback breakdown */}
                        <div className="bg-gray-50 p-5 rounded-xl mb-8 space-y-2.5">
                            <div className="flex justify-between text-sm text-gray-600">
                                <span>Subtotal Produk</span>
                                <span>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(order.total_price)}</span>
                            </div>
                            {parseFloat(order.points_used) > 0 && (
                                <div className="flex justify-between text-sm text-amber-700 font-semibold">
                                    <span>Diskon Poin Cashback</span>
                                    <span>-{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(order.points_used)}</span>
                                </div>
                            )}
                            {parseFloat(order.cashback_earned) > 0 && (
                                <div className="flex justify-between text-xs text-emerald-600 font-bold bg-emerald-50 p-2 rounded-lg">
                                    <span>Cashback Diperoleh</span>
                                    <span>+{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(order.cashback_earned)} Poin</span>
                                </div>
                            )}
                            <hr className="border-gray-200" />
                            <div className="flex justify-between items-center pt-1">
                                <Typography className="font-semibold text-gray-900">
                                    Total Transfer Belanja
                                </Typography>
                                <Typography className="text-xl font-black text-primary">
                                    {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(order.final_price ?? (order.total_price - order.points_used))}
                                </Typography>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            <a href={buildWaLink()} target="_blank" rel="noopener noreferrer">
                                <Button
                                    fullWidth
                                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 text-sm flex items-center justify-center gap-2 rounded-xl"
                                >
                                    <i className="fab fa-whatsapp text-lg" />
                                    Kirim Notifikasi ke WhatsApp Admin
                                </Button>
                            </a>
                            <Link href={route('home.index')}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    className="border-primary text-primary hover:bg-primary/5 font-bold py-3 text-sm rounded-xl"
                                >
                                    Kembali Belanja
                                </Button>
                            </Link>
                        </div>
                    </CardBody>
                </Card>
            </div>
            <Footer />
        </Guest>
    );
}
