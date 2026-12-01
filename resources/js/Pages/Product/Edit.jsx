import React, { useEffect, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Breadcrumbs, Button, Typography } from "@material-tailwind/react";
import PageHeader from "@/Components/PageHeader";
import CustomInput from "@/Components/CustomInput";
import InputSelect from "@/Components/InputSelect";
import CustomeTextArea from "@/Components/CustomTextArea";
import InputLabel from "@/Components/InputLabel";
import InputError from "@/Components/InputError";

export default function Store({ auth, productCategoryList, productData, page, search, searchBy, status }) {
    const cleanInitialPrice = productData.price
        ? Math.round(Number(productData.price)).toString()
        : "";
    const cleanInitialPromoPrice = productData.promo_price
        ? Math.round(Number(productData.promo_price)).toString()
        : "";

    const { data, setData, post, processing, errors } = useForm({
        product_name: productData.product_name,
        product_code: productData.product_code || "",
        barcode: productData.barcode || "",
        description: productData.description,
        price: cleanInitialPrice,
        promo_price: cleanInitialPromoPrice,
        promo_start_date: productData.promo_start_date || "",
        promo_end_date: productData.promo_end_date || "",
        quantity: productData.quantity,
        weight: productData.weight,
        image: productData.image,
        category_id: productData.category_id,
        is_active: productData.is_active !== undefined ? Boolean(productData.is_active) : true,
    });

    const [previewImage, setPreviewImage] = useState(null);

    useEffect(() => {
        setPreviewImage(productData.image_url);
    }, []);

    // useEffect(() => {
    //     setPreviewImage(`${window.location.origin}/${productData.image}`);
    // }, []);

    const handleThumbnailChange = (event) => {
        const file = event.target.files[0];
        setData((data) => ({
            ...data,
            image: file,
        }));

        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewImage(reader.result);
        };
        if (file) {
            reader.readAsDataURL(file);
        }
    };

    // const [productCategory, setProductCategory] = useState(
    //     productCategoryList[0]
    // );

    const [productCategory, setProductCategory] = useState(
        productCategoryList.find(
            (item) => item.value === productData.category_id
        ) || productCategoryList[0]
    );

    const dataID = productData.id;

    const handleCategoryChange = (value) => {
        setProductCategory(value);
        setData((prevValues) => ({
            ...prevValues,
            category_id: value.value,
        }));
    };

    // ! Handle submit
    function handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData();

        formData.append("product_name", data.product_name);
        formData.append("product_code", data.product_code || "");
        formData.append("barcode", data.barcode || "");
        formData.append("description", data.description);
        formData.append("price", data.price);
        formData.append("promo_price", data.promo_price || "");
        formData.append("promo_start_date", data.promo_start_date || "");
        formData.append("promo_end_date", data.promo_end_date || "");
        formData.append("quantity", data.quantity);
        formData.append("category_id", data.category_id);
        formData.append("weight", data.weight);
        formData.append("image", data.image);
        formData.append("is_active", data.is_active ? "1" : "0");
        formData.append("page", page || 1);
        if (search) formData.append("search", search);
        if (searchBy) formData.append("searchBy", searchBy);
        if (status) formData.append("status", status);

        const queryParams = {};
        if (page) queryParams.page = page;
        if (search) queryParams.search = search;
        if (searchBy) queryParams.searchBy = searchBy;
        if (status) queryParams.status = status;

        post(route("product.update", { id: dataID, ...queryParams }), formData);
    }

    // Helper to format rupiah with dots
    const formatRupiah = (val) => {
        if (val === undefined || val === null || val === "") return "";
        const clean = val.toString().replace(/\D/g, "");
        if (!clean) return "";
        return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            errors={errors}
            header={
                <h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
                    Edit Data Produk
                </h2>
            }
        >
            <Head title="Edit  Data Produk" />

            <div className="py-12">
                <div className=" mx-auto sm:px-6 lg:px-8">
                    <Breadcrumbs className="ml-[-0.9rem] w-[29rem] bg-transparent">
                        <Link
                            href={route("dashboard")}
                            className=" text-secondary opacity-80 "
                        >
                            Dashboard
                        </Link>
                        <Link
                            href={route("product.index", {
                                page: page || undefined,
                                search: search || undefined,
                                searchBy: searchBy || undefined,
                                status: status || undefined,
                            })}
                            className=" text-secondary opacity-80 "
                        >
                            Data Produk
                        </Link>
                        <Link
                            href={route("product.edit", {
                                id: dataID,
                                page,
                                search,
                                searchBy,
                                status,
                            })}
                            className="opacity-100 text-secondary font-extrabold "
                        >
                            Edit Produk
                        </Link>
                        <a href="#"></a>
                    </Breadcrumbs>
                    <div className="bg-white dark:bg-foreground overflow-hidden  sm:rounded-lg shadow-[0_10px_90px_#6F72FF]">
                        <div className="p-6 text-textprimary dark:text-gray-200">
                            <PageHeader
                                description="Form Untuk Mengedit Data Kategori Produk"
                                title="Edit  Data Produk"
                            />
                            <form onSubmit={handleSubmit}>
                                <div className="flex gap-4 mobile:flex-col">
                                    <CustomInput
                                        title="Nama Produk"
                                        label="Nama Produk"
                                        className="w-full"
                                        id="product_name"
                                        type="text"
                                        value={data.product_name}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                product_name: e.target.value,
                                            })
                                        }
                                        error={errors.product_name}
                                        message={errors.product_name}
                                    />
                                    <div className="flex flex-col gap-3 w-full">
                                        <Typography
                                            className="-mb-2"
                                            variant="h6"
                                        >
                                            Pilih Kategori Produk
                                        </Typography>
                                        <InputSelect
                                            value={productCategory}
                                            onChange={handleCategoryChange}
                                            options={productCategoryList}
                                        />
                                        {errors.category_id && (
                                            <InputError
                                                message={errors.category_id}
                                                className=""
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-4 mobile:flex-col mt-4">
                                    <CustomInput
                                        title="Kode Barang"
                                        label="Kode Barang"
                                        className="w-full"
                                        id="product_code"
                                        type="text"
                                        value={data.product_code}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                product_code: e.target.value,
                                            })
                                        }
                                        error={errors.product_code}
                                        message={errors.product_code}
                                    />
                                    <CustomInput
                                        title="Barcode Barang"
                                        label="Barcode Barang"
                                        className="w-full"
                                        id="barcode"
                                        type="text"
                                        value={data.barcode}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                barcode: e.target.value,
                                            })
                                        }
                                        error={errors.barcode}
                                        message={errors.barcode}
                                    />
                                </div>

                                <div className="flex gap-4 mobile:flex-col mt-4">
                                    <CustomInput
                                        title="Harga Normal"
                                        label="Harga Normal (Rp)"
                                        className="w-full font-semibold"
                                        id="price"
                                        type="text"
                                        value={formatRupiah(data.price)}
                                        onChange={(e) => {
                                            const raw = e.target.value.replace(/\D/g, "");
                                            setData("price", raw);
                                        }}
                                        error={errors.price}
                                        message={errors.price}
                                    />
                                    <CustomInput
                                        title="Harga Promo (Opsional)"
                                        label="Harga Promo (Rp)"
                                        className="w-full font-semibold"
                                        id="promo_price"
                                        type="text"
                                        value={formatRupiah(data.promo_price)}
                                        onChange={(e) => {
                                            const raw = e.target.value.replace(/\D/g, "");
                                            setData("promo_price", raw);
                                        }}
                                        error={errors.promo_price}
                                        message={errors.promo_price}
                                    />
                                </div>

                                <div className="flex gap-4 mobile:flex-col mt-4">
                                    <CustomInput
                                        title="Tanggal Mulai Promo (Opsional)"
                                        label="Tanggal Mulai Promo (Opsional)"
                                        className="w-full"
                                        id="promo_start_date"
                                        type="date"
                                        value={data.promo_start_date}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                promo_start_date: e.target.value,
                                            })
                                        }
                                        error={errors.promo_start_date}
                                        message={errors.promo_start_date}
                                    />
                                    <CustomInput
                                        title="Tanggal Selesai Promo (Opsional)"
                                        label="Tanggal Selesai Promo (Opsional)"
                                        className="w-full"
                                        id="promo_end_date"
                                        type="date"
                                        value={data.promo_end_date}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                promo_end_date: e.target.value,
                                            })
                                        }
                                        error={errors.promo_end_date}
                                        message={errors.promo_end_date}
                                    />
                                </div>

                                <div className="flex gap-4 mobile:flex-col mt-4">
                                    <CustomInput
                                        title="Berat (Kg)"
                                        label="Berat (Kg)"
                                        className="w-full"
                                        id="weight"
                                        type="text"
                                        value={data.weight}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                weight: e.target.value,
                                            })
                                        }
                                        error={errors.weight}
                                        message={errors.weight}
                                    />
                                    <CustomInput
                                        title="Stok"
                                        label="Stok"
                                        className="w-full"
                                        id="quantity"
                                        type="text"
                                        value={data.quantity}
                                        onChange={(e) =>
                                            setData({
                                                ...data,
                                                quantity: e.target.value,
                                            })
                                        }
                                        error={errors.quantity}
                                        message={errors.quantity}
                                    />
                                </div>

                                <div className="mt-4">
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase">
                                        Status Produk
                                    </label>
                                    <select
                                        value={data.is_active ? "1" : "0"}
                                        onChange={(e) => setData("is_active", e.target.value === "1")}
                                        className="w-full bg-white dark:bg-foreground border border-ring rounded-md px-3 py-2.5 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:border-secondary h-[42px]"
                                    >
                                        <option value="1">Aktif (Tampil di Website & Pencarian)</option>
                                        <option value="0">Tidak Aktif (Disembunyikan dari Website)</option>
                                    </select>
                                </div>

                                <CustomeTextArea
                                    title="Deskripsi Produk"
                                    label="Deskripsi Produk"
                                    className="w-full h-48"
                                    id="description"
                                    type="text"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData({
                                            ...data,
                                            description: e.target.value,
                                        })
                                    }
                                    error={errors.description}
                                    message={errors.description}
                                />

                                {/* Image */}
                                <div className="mt-8">
                                    <div className="flex flex-col justify-left">
                                        <label
                                            htmlFor="image"
                                            className="bg-transparent dark:bg-background hover:bg-popover dark:hover:bg-popover text-secondary dark:text-gray-200 border border-secondary dark:border-ring font-bold py-2 px-4 rounded cursor-pointer text-base mb-3 w-60 mobile:w-full text-center transition duration-300 ease-in-out	tablet:w-full  "
                                        >
                                            Pilih gambar Produk
                                        </label>
                                        <div>
                                            <InputLabel>
                                                <span className="text-red-400">
                                                    (Pastikan Dimensi Image yang
                                                    Anda Upload Memiliki Ukuran
                                                    Maksimum 5MB)
                                                </span>
                                            </InputLabel>
                                            <InputLabel>
                                                <span className="text-red-400">
                                                    (Preview Image di Bawah ini,
                                                    Akan menjadi Tampilan Final
                                                    di Website Pembelian Produk
                                                    dengan Resolusi 1:1)
                                                </span>
                                            </InputLabel>
                                        </div>
                                        <input
                                            type="file"
                                            id="image"
                                            name="image"
                                            className="hidden"
                                            onChange={handleThumbnailChange}
                                            // required
                                        />
                                    </div>
                                    {previewImage && (
                                        <div className="mt-2 border-dashed border-2 border-gray-400 p-2">
                                            <img
                                                src={previewImage}
                                                alt="Thumbnail Preview"
                                                className="h-64 w-64 object-cover mx-auto"
                                            />
                                        </div>
                                    )}
                                    {errors.image && (
                                        <InputError message={errors.image} />
                                    )}
                                </div>

                                <div className="flex flex-row mt-8">
                                    <div className="flex w-max items-center gap-4 ml-0">
                                        <Button
                                            variant="fill"
                                            onClick={handleSubmit}
                                            className="bg-green-500"
                                            loading={processing}
                                        >
                                            Update Data
                                        </Button>
                                        <Link
                                            href={route("product.index", {
                                                page: page || undefined,
                                                search: search || undefined,
                                                searchBy: searchBy || undefined,
                                                status: status || undefined,
                                            })}
                                        >
                                            <Button variant="outlined" color="blue-gray">
                                                Batal / Kembali
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
