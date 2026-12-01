import React, { useEffect } from "react";
import { Head } from "@inertiajs/react";

export default function PrintReceipt({ order }) {
    useEffect(() => {
        // Automatically open the print dialog when the page loads
        window.print();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(price);
    };

    return (
        <div className="bg-white min-h-screen text-black font-mono p-4 w-[80mm] mx-auto text-xs leading-tight">
            <Head title={`Cetak Struk ${order.order_number}`} />
            
            {/* Store details header */}
            <div className="text-center mb-4 space-y-1">
                <h1 className="text-sm font-bold uppercase">BATAM TEKNIK</h1>
                <p>Belanja Selalu Lebih Hemat</p>
                <p className="border-b border-dashed border-black pb-2"></p>
            </div>

            {/* Order info details */}
            <div className="mb-4 space-y-1">
                <p>No. Order : {order.order_number}</p>
                <p>Tanggal   : {new Date(order.created_at).toLocaleString("id-ID")}</p>
                <p>Kasir     : Admin</p>
                <p>Pelanggan : {order.user?.name || "Tamu"}</p>
                <p className="border-b border-dashed border-black pb-2"></p>
            </div>

            {/* Items list */}
            <div className="mb-4">
                <table className="w-full text-left font-mono text-xs">
                    <thead>
                        <tr className="border-b border-dashed border-black">
                            <th className="pb-1">Nama Barang & Detail (SKU / BC)</th>
                            <th className="pb-1 text-center">Qty</th>
                            <th className="pb-1 text-right">Harga</th>
                            <th className="pb-1 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item) => (
                            <React.Fragment key={item.id}>
                                <tr className="align-top font-bold">
                                    <td colSpan={4} className="pt-2 pb-0.5 text-black">
                                        {item.product?.product_name || "Produk"}
                                    </td>
                                </tr>
                                <tr className="text-[10px] border-b border-gray-200 pb-1">
                                    <td colSpan={2} className="pb-1 text-gray-800">
                                        SKU: <span className="font-semibold">{item.product?.product_code || "-"}</span> | BC: <span className="font-semibold">{item.product?.barcode || "-"}</span>
                                    </td>
                                    <td className="pb-1 text-right">{item.quantity} x {formatPrice(item.price)}</td>
                                    <td className="pb-1 text-right font-bold">{formatPrice(item.price * item.quantity)}</td>
                                </tr>
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
                <p className="border-b border-dashed border-black mt-2"></p>
            </div>

            {/* Total summary */}
            <div className="space-y-1 text-right mb-6">
                <div className="flex justify-between">
                    <span>Total Item:</span>
                    <span>{order.items.reduce((acc, item) => acc + item.quantity, 0)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm">
                    <span>GRAND TOTAL:</span>
                    <span>{formatPrice(order.total_price)}</span>
                </div>
                <p className="border-b border-dashed border-black pt-2"></p>
            </div>

            {/* Delivery address */}
            <div className="mb-6 space-y-1">
                <p className="font-bold">Alamat Pengiriman:</p>
                <p className="whitespace-pre-line">{order.shipping_address}</p>
            </div>

            {/* Footer */}
            <div className="text-center mt-6 space-y-1">
                <p>*** Terima Kasih ***</p>
                <p>Barang yang sudah dibeli</p>
                <p>tidak dapat ditukar / dikembalikan</p>
            </div>
        </div>
    );
}
