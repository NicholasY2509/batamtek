import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import {
    Button,
    Card,
    CardBody,
    Input,
    Option,
    Select,
    Typography,
    Dialog,
    DialogHeader,
    DialogBody,
    DialogFooter
} from "@material-tailwind/react";
import PageHeader from "@/Components/PageHeader";

export default function Index({ auth, orders, filters }) {
    const [search, setSearch] = useState(filters.search || "");
    const [status, setStatus] = useState(filters.status || "");
    
    // Edit Modal state
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [openEditModal, setOpenEditModal] = useState(false);

    const handleSearchChange = (e) => setSearch(e.target.value);
    const handleStatusChange = (value) => {
        setStatus(value);
        // Trigger filter reload
        router.get(route("admin.orders.index"), {
            search: search,
            status: value
        }, { preserveState: true });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get(route("admin.orders.index"), {
            search: search,
            status: status
        });
    };

    const handleStatusUpdate = (orderId, newStatus) => {
        router.post(route("admin.orders.updateStatus", { order: orderId }), {
            status: newStatus
        }, {
            onSuccess: () => {
                if (selectedOrder && selectedOrder.id === orderId) {
                    // Update current modal state
                    setSelectedOrder(prev => ({ ...prev, status: newStatus }));
                }
            }
        });
    };

    const handleItemQtyUpdate = (orderId, itemId, newQty) => {
        router.post(route("admin.orders.updateItem", { order: orderId }), {
            item_id: itemId,
            quantity: newQty
        }, {
            onSuccess: (page) => {
                // Refresh modal state with new order details if open
                const updatedOrder = page.props.orders.data.find(o => o.id === orderId);
                if (updatedOrder) {
                    setSelectedOrder(updatedOrder);
                }
            }
        });
    };

    const handleOrderDelete = (orderId) => {
        if (confirm("Apakah Anda yakin ingin menghapus transaksi ini? Stok barang akan dikembalikan jika status pesanan bukan BATAL.")) {
            router.post(route("admin.orders.destroy", { order: orderId }));
        }
    };

    const openEditDialog = (order) => {
        setSelectedOrder(order);
        setOpenEditModal(true);
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(price);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "PENDING": return "bg-blue-100 text-blue-800 border-blue-200";
            case "SEDANG_DIPROSES": return "bg-orange-100 text-orange-800 border-orange-200";
            case "SELESAI": return "bg-green-100 text-green-800 border-green-200";
            case "BATAL": return "bg-red-100 text-red-800 border-red-200";
            default: return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    return (
        <AuthenticatedLayout auth={auth}>
            <Head title="Kelola Transaksi" />

            <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="bg-white dark:bg-foreground rounded-2xl p-6 shadow-xl border border-gray-100">
                    <PageHeader
                        title="Kelola Transaksi Penjualan"
                        description="Daftar transaksi supermarket, edit pesanan, packing status, cetak struk, dan ekspor excel."
                    />

                    {/* Filter and Export tools */}
                    <div className="flex flex-row tablet:flex-col justify-between items-center gap-4 mb-6">
                        <form onSubmit={handleSearchSubmit} className="flex flex-row gap-2 w-full max-w-md">
                            <Input
                                label="Cari No. Order / Pelanggan"
                                value={search}
                                onChange={handleSearchChange}
                                className="focus:!border-primary"
                            />
                            <Button type="submit" className="bg-primary px-4 py-2 text-white">
                                Cari
                            </Button>
                        </form>

                        <div className="flex items-center gap-4 w-full justify-end tablet:justify-between">
                            <div className="w-48">
                                <Select
                                    label="Filter Status"
                                    value={status}
                                    onChange={handleStatusChange}
                                >
                                    <Option value="">Semua Status</Option>
                                    <Option value="PENDING">PENDING</Option>
                                    <Option value="SEDANG_DIPROSES">SEDANG_DIPROSES (PACKING)</Option>
                                    <Option value="SELESAI">SELESAI</Option>
                                    <Option value="BATAL">BATAL</Option>
                                </Select>
                            </div>

                            <a href="/admin/orders/export">
                                <Button className="bg-green-600 hover:bg-green-700 flex items-center gap-2">
                                    <i className="fas fa-file-excel" />
                                    Export Excel
                                </Button>
                            </a>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-max table-auto text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50 text-gray-600 text-sm font-semibold uppercase">
                                    <th className="py-3.5 px-4">No. Order</th>
                                    <th className="py-3.5 px-4">Tanggal</th>
                                    <th className="py-3.5 px-4">Pelanggan</th>
                                    <th className="py-3.5 px-4">Total Harga</th>
                                    <th className="py-3.5 px-4 text-center">Status</th>
                                    <th className="py-3.5 px-4 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-8 text-gray-500 font-semibold">
                                            Belum ada data transaksi yang sesuai
                                        </td>
                                    </tr>
                                ) : (
                                    orders.data.map((order) => (
                                        <tr key={order.id} className="border-b border-gray-50 text-sm hover:bg-gray-50/50">
                                            <td className="py-3 px-4 font-bold text-primary">
                                                {order.order_number}
                                            </td>
                                            <td className="py-3 px-4 text-gray-600">
                                                {new Date(order.created_at).toLocaleDateString("id-ID", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </td>
                                            <td className="py-3 px-4 text-gray-900 font-medium">
                                                {order.user?.name || "Tamu"}
                                            </td>
                                            <td className="py-3 px-4 font-extrabold text-gray-900">
                                                {formatPrice(order.total_price)}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-center flex justify-center gap-2">
                                                <Button
                                                    size="sm"
                                                    color="blue-gray"
                                                    variant="text"
                                                    className="flex items-center gap-1.5 font-bold text-gray-700"
                                                    onClick={() => openEditDialog(order)}
                                                >
                                                    <i className="fas fa-edit text-xs" /> Edit / Detail
                                                </Button>

                                                <a href={route("admin.orders.print", { order: order.id })} target="_blank" rel="noopener noreferrer">
                                                    <Button
                                                        size="sm"
                                                        color="blue"
                                                        variant="text"
                                                        className="flex items-center gap-1.5 font-bold text-blue-600"
                                                    >
                                                        <i className="fas fa-print text-xs" /> Struk
                                                    </Button>
                                                </a>

                                                <Button
                                                    size="sm"
                                                    color="red"
                                                    variant="text"
                                                    className="flex items-center gap-1.5 font-bold text-red-600"
                                                    onClick={() => handleOrderDelete(order.id)}
                                                >
                                                    <i className="fas fa-trash text-xs" /> Hapus
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {orders.links && orders.links.length > 3 && (
                        <div className="flex justify-center items-center mt-6 gap-2">
                            {orders.links.map((link, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        if (link.url) router.visit(link.url);
                                    }}
                                    disabled={!link.url}
                                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition duration-150 ${
                                        link.active
                                            ? "bg-primary border-primary text-white"
                                            : link.url
                                            ? "bg-white text-gray-700 hover:bg-gray-50 border-gray-200"
                                            : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Edit / Details Dialog */}
            {selectedOrder && (
                <Dialog open={openEditModal} handler={() => setOpenEditModal(false)} size="md" className="rounded-2xl shadow-2xl">
                    <DialogHeader className="flex justify-between items-center border-b border-gray-100 p-5">
                        <div>
                            <Typography variant="h5" color="blue-gray" className="font-bold">
                                Transaksi: {selectedOrder.order_number}
                            </Typography>
                            <Typography variant="small" className="text-gray-500 font-normal">
                                Pelanggan: <span className="font-semibold text-gray-800">{selectedOrder.user?.name}</span>
                            </Typography>
                        </div>
                        <Button variant="text" color="blue-gray" size="sm" onClick={() => setOpenEditModal(false)} className="rounded-full">
                            <i className="fas fa-times text-base" />
                        </Button>
                    </DialogHeader>

                    <DialogBody divider className="p-5 max-h-[60vh] overflow-y-auto space-y-5">
                        {/* Status update selector */}
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <Typography variant="h6" className="text-sm font-semibold mb-2 text-gray-800">
                                Ubah Status Packing / Proses:
                            </Typography>
                            <div className="flex gap-2 flex-wrap">
                                {["PENDING", "SEDANG_DIPROSES", "SELESAI", "BATAL"].map((st) => (
                                    <Button
                                        key={st}
                                        size="sm"
                                        variant={selectedOrder.status === st ? "filled" : "outlined"}
                                        className={`rounded-lg ${
                                            selectedOrder.status === st 
                                                ? (st === 'SELESAI' ? 'bg-green-600' : st === 'SEDANG_DIPROSES' ? 'bg-orange-500' : st === 'BATAL' ? 'bg-red-600' : 'bg-blue-600')
                                                : 'text-gray-700 border-gray-300'
                                        }`}
                                        onClick={() => handleStatusUpdate(selectedOrder.id, st)}
                                    >
                                        {st === "SEDANG_DIPROSES" ? "SEDANG DIPROSES (PACKING)" : st}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* List items with editing */}
                        <div>
                            <Typography variant="h6" className="text-sm font-semibold mb-3 text-gray-800">
                                Rincian Barang Belanjaan:
                            </Typography>
                            <div className="space-y-3">
                                {selectedOrder.items.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center border border-gray-100 p-3 rounded-xl bg-white shadow-sm gap-4">
                                        <div className="flex-1 min-w-0">
                                            <Typography className="font-bold text-gray-900 truncate">
                                                {item.product?.product_name || "Produk Tidak Ditemukan"}
                                            </Typography>
                                            <Typography className="text-xs text-gray-500">
                                                Harga: {formatPrice(item.price)} | Stok Sisa: {item.product?.quantity ?? 0}
                                            </Typography>
                                        </div>
                                        
                                        {/* Qty Edit controls */}
                                        <div className="flex items-center gap-2">
                                            <Button
                                                size="sm"
                                                variant="outlined"
                                                className="px-2.5 py-1 text-primary border-primary rounded-lg text-sm"
                                                onClick={() => handleItemQtyUpdate(selectedOrder.id, item.id, item.quantity - 1)}
                                            >
                                                -
                                            </Button>
                                            <span className="font-extrabold text-sm w-6 text-center text-gray-900">
                                                {item.quantity}
                                            </span>
                                            <Button
                                                size="sm"
                                                variant="outlined"
                                                className="px-2.5 py-1 text-primary border-primary rounded-lg text-sm"
                                                onClick={() => handleItemQtyUpdate(selectedOrder.id, item.id, item.quantity + 1)}
                                            >
                                                +
                                            </Button>
                                            <Button
                                                size="sm"
                                                color="red"
                                                variant="text"
                                                className="p-2 text-red-500"
                                                onClick={() => handleItemQtyUpdate(selectedOrder.id, item.id, 0)}
                                                title="Hapus item"
                                            >
                                                <i className="fas fa-trash text-xs" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Shipping Address */}
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <Typography variant="h6" className="text-sm font-semibold mb-1 text-gray-800">
                                Alamat Pengiriman:
                            </Typography>
                            <Typography className="text-sm text-gray-700">
                                {selectedOrder.shipping_address}
                            </Typography>
                        </div>
                    </DialogBody>

                    <DialogFooter className="flex justify-between items-center border-t border-gray-100 p-5 bg-gray-50 rounded-b-2xl">
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-500 font-semibold">Total Pembayaran</span>
                            <span className="text-lg font-black text-primary">{formatPrice(selectedOrder.total_price)}</span>
                        </div>
                        <Button variant="filled" className="bg-primary px-6 py-2.5 rounded-lg text-white" onClick={() => setOpenEditModal(false)}>
                            Tutup
                        </Button>
                    </DialogFooter>
                </Dialog>
            )}
        </AuthenticatedLayout>
    );
}
