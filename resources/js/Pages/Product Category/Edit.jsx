import React, { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Breadcrumbs, Button, Typography } from "@material-tailwind/react";
import PageHeader from "@/Components/PageHeader";
import CustomInput from "@/Components/CustomInput";

export default function Edit({ auth, productCategoryData, parentCategories, page, search, searchBy }) {
    const { data, setData, post, processing, errors } = useForm({
        category_name: productCategoryData.category_name,
        parent_id: productCategoryData.parent_id || "",
        icon: null,
        banner_image: null,
        page: page || 1,
        search: search || "",
        searchBy: searchBy || "category_name",
    });

    const dataID = productCategoryData.id;
    const [previewIcon, setPreviewIcon] = useState(productCategoryData.icon_url);
    const [previewBanner, setPreviewBanner] = useState(productCategoryData.banner_image_url);

    const handleIconChange = (event) => {
        const file = event.target.files[0];
        setData("icon", file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreviewIcon(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleBannerChange = (event) => {
        const file = event.target.files[0];
        setData("banner_image", file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreviewBanner(reader.result);
            reader.readAsDataURL(file);
        }
    };

    function handleSubmit(e) {
        e.preventDefault();
        const queryParams = {};
        if (page) queryParams.page = page;
        if (search) queryParams.search = search;
        if (searchBy) queryParams.searchBy = searchBy;

        post(route("productCategory.update", { id: dataID, ...queryParams }));
    }

    return (
        <AuthenticatedLayout
            auth={auth}
            errors={errors}
            header={
                <h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
                    Edit Data Kategori Produk
                </h2>
            }
        >
            <Head title="Edit Data Kategori Produk" />

            <div className="py-12">
                <div className="mx-auto sm:px-6 lg:px-8">
                    <Breadcrumbs className="ml-[-0.9rem] w-[29rem] bg-transparent">
                        <Link href={route("dashboard")} className="text-secondary opacity-80">
                            Dashboard
                        </Link>
                        <Link
                            href={route("productCategory.index", {
                                page: page || undefined,
                                search: search || undefined,
                                searchBy: searchBy || undefined,
                            })}
                            className="text-secondary opacity-80"
                        >
                            Data Kategori Produk
                        </Link>
                        <Link href={route("productCategory.edit", { id: dataID, page, search, searchBy })} className="opacity-100 text-secondary font-extrabold">
                            Edit Kategori Produk
                        </Link>
                    </Breadcrumbs>

                    <div className="bg-white dark:bg-foreground overflow-hidden sm:rounded-lg shadow-[0_10px_90px_#6F72FF]">
                        <div className="p-6 text-textprimary dark:text-gray-200">
                            <PageHeader
                                description="Form Untuk Mengedit Kategori Utama, Sub-Kategori, Icon & Banner"
                                title="Edit Data Kategori Produk"
                            />
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Nama Kategori */}
                                <CustomInput
                                    title="Nama Kategori Produk"
                                    label="Nama Kategori Produk"
                                    className="w-full"
                                    id="name"
                                    type="text"
                                    value={data.category_name}
                                    onChange={(e) => setData("category_name", e.target.value)}
                                    error={errors.category_name}
                                    message={errors.category_name}
                                />

                                {/* Kategori Induk */}
                                <div>
                                    <Typography variant="h6" className="mb-2 text-sm font-bold">
                                        Tipe / Kategori Induk (Pilih Jika Ini Adalah Sub-Kategori)
                                    </Typography>
                                    <select
                                        value={data.parent_id || ""}
                                        onChange={(e) => setData("parent_id", e.target.value || null)}
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-primary focus:border-primary"
                                    >
                                        <option value="">-- Kategori Utama (Tanpa Induk) --</option>
                                        {parentCategories && parentCategories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                Sub-Kategori dari: {cat.category_name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.parent_id && (
                                        <div className="text-red-500 text-xs mt-1">{errors.parent_id}</div>
                                    )}
                                </div>

                                {/* Upload Icon Kategori */}
                                <div>
                                    <Typography variant="h6" className="mb-2 text-sm font-bold">
                                        Upload Icon Kategori (Opsional)
                                    </Typography>
                                    <input
                                        type="file"
                                        className="border border-gray-300 block w-full text-sm rounded-md p-2"
                                        onChange={handleIconChange}
                                        accept="image/*"
                                    />
                                    {errors.icon && (
                                        <div className="text-red-500 text-xs mt-1">{errors.icon}</div>
                                    )}
                                    {previewIcon && (
                                        <div className="mt-3 border border-dashed border-gray-300 p-2 w-20 h-20 rounded-lg bg-gray-50">
                                            <img
                                                src={previewIcon}
                                                alt="Icon Preview"
                                                className="w-full h-full object-contain mx-auto"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Upload Banner Promo Kategori */}
                                <div>
                                    <Typography variant="h6" className="mb-2 text-sm font-bold">
                                        Upload Banner Promo Kategori (Tampil di atas daftar produk kategori ini)
                                    </Typography>
                                    <input
                                        type="file"
                                        className="border border-gray-300 block w-full text-sm rounded-md p-2"
                                        onChange={handleBannerChange}
                                        accept="image/*"
                                    />
                                    {errors.banner_image && (
                                        <div className="text-red-500 text-xs mt-1">{errors.banner_image}</div>
                                    )}
                                    {previewBanner && (
                                        <div className="mt-3 border border-dashed border-gray-300 p-2 max-w-md h-32 rounded-lg bg-gray-50">
                                            <img
                                                src={previewBanner}
                                                alt="Banner Preview"
                                                className="w-full h-full object-cover rounded-md"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-row items-center gap-3 mt-8">
                                    <Button
                                        type="submit"
                                        variant="fill"
                                        className="bg-green-500"
                                        loading={processing}
                                    >
                                        Update Data
                                    </Button>
                                    <Link
                                        href={route("productCategory.index", {
                                            page: page || undefined,
                                            search: search || undefined,
                                            searchBy: searchBy || undefined,
                                        })}
                                    >
                                        <Button variant="outlined" color="blue-gray">
                                            Batal / Kembali
                                        </Button>
                                    </Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
