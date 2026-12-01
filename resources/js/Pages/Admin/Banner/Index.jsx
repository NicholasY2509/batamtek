import React, { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, router } from "@inertiajs/react";
import { Button, Card, CardBody, Typography, IconButton, Tooltip } from "@material-tailwind/react";
import PageHeader from "@/Components/PageHeader";
import { TrashIcon } from "@heroicons/react/24/solid";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Index({ auth, banners, flash }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        title: "",
        image: null,
        link: "",
    });

    const [previewImage, setPreviewImage] = useState(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setData("image", file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreviewImage(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("admin.banners.store"), {
            onSuccess: () => {
                reset();
                setPreviewImage(null);
                toast.success("Banner berhasil di-upload!");
            },
        });
    };

    const handleDelete = (id) => {
        if (confirm("Apakah Anda yakin ingin menghapus banner ini?")) {
            router.post(route("admin.banners.destroy", { id }), {}, {
                onSuccess: () => toast.success("Banner berhasil dihapus!"),
            });
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            header={
                <h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
                    Kelola Data Banner Homepage
                </h2>
            }
        >
            <Head title="Kelola Data Banner Homepage" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    <Card className="shadow-lg">
                        <CardBody className="p-6">
                            <PageHeader
                                title="Kelola Data Banner Carousel Homepage"
                                description="Upload gambar banner promo baru untuk ditampilkan di slider bagian atas website"
                            />

                            {/* Form Upload Banner Baru */}
                            <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-gray-50 p-4 rounded-xl border">
                                <Typography variant="h6" className="text-gray-900 font-bold text-sm">
                                    + Upload Banner Baru
                                </Typography>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                                            Judul Banner (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Contoh: Promo Beras Hemat Minggu Ini"
                                            value={data.title}
                                            onChange={(e) => setData("title", e.target.value)}
                                            className="w-full text-xs p-2.5 border rounded-lg focus:ring-primary"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                                            Pilih File Gambar Banner (Rekomendasi 1200 x 400 px)
                                        </label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="w-full text-xs p-2 border rounded-lg bg-white"
                                        />
                                        {errors.image && (
                                            <span className="text-red-500 text-xs mt-1">{errors.image}</span>
                                        )}
                                    </div>
                                </div>

                                {previewImage && (
                                    <div className="mt-2 max-w-md h-32 border rounded-lg overflow-hidden bg-white p-1">
                                        <img src={previewImage} alt="Preview" className="w-full h-full object-cover rounded" />
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    size="sm"
                                    className="bg-primary hover:bg-primary/90 text-white font-bold"
                                    loading={processing}
                                >
                                    Simpan Banner
                                </Button>
                            </form>

                            {/* List Banner Aktif */}
                            <div className="mt-8">
                                <Typography variant="h6" className="text-gray-900 font-bold mb-4">
                                    Daftar Banner Utama Aktif ({banners ? banners.length : 0})
                                </Typography>

                                {banners && banners.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {banners.map((item) => (
                                            <div key={item.id} className="border rounded-2xl p-3 bg-white shadow-sm flex flex-col justify-between space-y-3">
                                                <div className="h-44 w-full rounded-xl overflow-hidden bg-gray-100 relative">
                                                    <img
                                                        src={`/${item.image}`}
                                                        alt={item.title || "Banner"}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between px-1">
                                                    <span className="text-xs font-bold text-gray-800">
                                                        {item.title || "Banner Promo"}
                                                    </span>
                                                    <Tooltip content="Hapus Banner">
                                                        <IconButton
                                                            size="sm"
                                                            color="red"
                                                            onClick={() => handleDelete(item.id)}
                                                        >
                                                            <TrashIcon className="h-4 w-4" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-8 text-center bg-gray-50 rounded-xl text-gray-400 text-sm border border-dashed">
                                        Belum ada banner di-upload. Silakan upload banner pertama di atas.
                                    </div>
                                )}
                            </div>
                        </CardBody>
                    </Card>
                </div>
            </div>
            <ToastContainer />
        </AuthenticatedLayout>
    );
}
