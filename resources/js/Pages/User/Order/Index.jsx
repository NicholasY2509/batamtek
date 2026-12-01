import React from "react";
import Guest from "@/Layouts/Guest";
import Footer from "@/Components/Footer";
import { Card, CardBody, Typography, Button } from "@material-tailwind/react";
import { Head, Link } from "@inertiajs/react";

export default function Index({ auth, orders }) {
    const formatPrice = (price) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(price);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "PENDING": return "text-blue-600 bg-blue-50 border-blue-100";
            case "SEDANG_DIPROSES": return "text-orange-600 bg-orange-50 border-orange-100";
            case "SELESAI": return "text-green-600 bg-green-50 border-green-100";
            case "BATAL": return "text-red-600 bg-red-50 border-red-100";
            default: return "text-gray-600 bg-gray-50 border-gray-100";
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case "PENDING": return "Menunggu Pembayaran / Konfirmasi";
            case "SEDANG_DIPROSES": return "Sedang Diproses (Packing)";
            case "SELESAI": return "Selesai";
            case "BATAL": return "Dibatalkan";
            default: return status;
        }
    };

    return (
        <Guest auth={auth.user} title="Riwayat Belanja">
            <Head title="Riwayat Belanja" />

            <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Typography className="text-3xl font-extrabold text-gray-900 mb-8">
                    Riwayat Belanja Anda
                </Typography>

                {orders.length === 0 ? (
                    <Card className="shadow-md text-center py-16">
                        <CardBody>
                            <i className="fas fa-receipt text-5xl text-gray-300 mb-4" />
                            <Typography variant="h5" className="text-gray-500 mb-4 font-bold">
                                Belum ada riwayat transaksi
                            </Typography>
                            <Link href="/">
                                <Button className="bg-primary px-6 py-3 font-semibold rounded-xl text-white">
                                    Mulai Belanja Sekarang
                                </Button>
                            </Link>
                        </CardBody>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <Card key={order.id} className="shadow-md hover:shadow-lg transition-shadow rounded-2xl border border-gray-100 overflow-hidden bg-white">
                                <CardBody className="p-6">
                                    {/* Order header */}
                                    <div className="flex justify-between items-start flex-wrap gap-4 pb-4 border-b border-gray-100 mb-4">
                                        <div>
                                            <Typography className="text-xs text-gray-500 font-medium">No. Order</Typography>
                                            <Typography className="text-base font-bold text-primary">{order.order_number}</Typography>
                                            <Typography className="text-xs text-gray-400">
                                                {new Date(order.created_at).toLocaleDateString("id-ID", {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </Typography>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                                                {getStatusText(order.status)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Items details */}
                                    <div className="space-y-3 mb-4">
                                        {order.items.map((item) => (
                                            <div key={item.id} className="flex justify-between items-center text-sm">
                                                <div className="min-w-0">
                                                    <Typography className="font-semibold text-gray-800 truncate">
                                                        {item.product?.product_name || "Produk Dihapus"}
                                                    </Typography>
                                                    <Typography className="text-xs text-gray-500">
                                                        {item.quantity} x {formatPrice(item.price)}
                                                    </Typography>
                                                </div>
                                                <Typography className="font-bold text-gray-800">
                                                    {formatPrice(item.price * item.quantity)}
                                                </Typography>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Shipping details & actions */}
                                    <div className="flex justify-between items-end flex-wrap gap-4 pt-4 border-t border-gray-50 mt-4 bg-gray-50/50 p-4 rounded-xl">
                                        <div className="flex-1 min-w-[200px]">
                                            <Typography className="text-xs text-gray-500 font-semibold mb-1">Alamat Pengiriman:</Typography>
                                            <Typography className="text-xs text-gray-700 leading-normal">{order.shipping_address}</Typography>
                                        </div>
                                        
                                        <div className="text-right space-y-2">
                                            <div>
                                                <Typography className="text-xs text-gray-500">Total Belanja</Typography>
                                                <Typography className="text-lg font-black text-primary">{formatPrice(order.total_price)}</Typography>
                                            </div>
                                            
                                            {order.status === "PENDING" && (
                                                <Link href={route("cart.orderSuccess", { order: order.id })}>
                                                    <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white font-bold text-[10px] rounded-lg">
                                                        Detail & Bayar
                                                    </Button>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </Guest>
    );
}
