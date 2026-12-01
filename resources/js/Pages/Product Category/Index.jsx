import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { useState, useEffect } from "react";
import { router, usePage } from "@inertiajs/react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Breadcrumbs, IconButton, Tooltip } from "@material-tailwind/react";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/solid";
import AddDataButton from "@/Components/AddDataButton";
import SearchButton from "@/Components/SearchButton";
import SearchInput from "@/Components/SearchInput";
import PageHeader from "@/Components/PageHeader";

export default function Index(props) {
    const [search, setSearch] = useState(props.search || "");
    const [searchBy, setSearchBy] = useState(props.searchBy || "category_name");
    const [data, setData] = useState(props.data.data);
    const { flash } = usePage().props;

    useEffect(() => {
        setData(props.data.data);
    }, [props.data.data]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = {
            search: search,
            searchBy: searchBy,
        };

        router.get(route(route().current()), formData, {
            preserveState: true,
            replace: true,
        });
    };

    const [importing, setImporting] = useState(false);

    const handleImportExcel = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (confirm(`Apakah Anda yakin ingin mengimpor kategori & sub-kategori dari file "${file.name}"?`)) {
            setImporting(true);
            const formData = new FormData();
            formData.append("file", file);

            router.post(route("productCategory.import"), formData, {
                onSuccess: () => {
                    setImporting(false);
                    e.target.value = "";
                },
                onError: (err) => {
                    setImporting(false);
                    const message = Object.values(err).join(", ");
                    toast.error("Gagal mengimpor file: " + message);
                    e.target.value = "";
                }
            });
        } else {
            e.target.value = "";
        }
    };

    const handleDelete = (id) => {
        if (confirm("Apakah Anda yakin ingin menghapus kategori ini?")) {
            router.post("/product-category/delete", {
                id,
                page: props.data?.current_page || 1,
                search: props.search || "",
                searchBy: props.searchBy || "",
            }, {
                preserveScroll: true,
            });
        }
    };

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    return (
        <AuthenticatedLayout
            auth={props.auth}
            errors={props.errors}
            header={
                <h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
                    Data Kategori Produk
                </h2>
            }
        >
            <Head title="Data Kategori Produk" />

            <div className="py-12">
                <div className="mx-auto sm:px-6 lg:px-8">
                    <Breadcrumbs className="ml-[-0.9rem] w-96 bg-transparent">
                        <Link
                            href={route("dashboard")}
                            className="text-secondary opacity-80"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href={route("productCategory.index")}
                            className="opacity-100 text-secondary font-extrabold"
                        >
                            Data Kategori Produk
                        </Link>
                    </Breadcrumbs>

                    <div className="bg-white dark:bg-foreground overflow-hidden sm:rounded-lg shadow-[0_10px_90px_#6F72FF]">
                        <div className="p-6 text-textprimary dark:text-gray-200">
                            <PageHeader
                                description="Kelola Data Kategori Utama, Sub-Kategori, Icon & Banner Promo Kategori"
                                title="Data Kategori Produk"
                            />

                            <div className="flex flex-col">
                                <div className="overflow-x-auto">
                                    <div className="flex justify-between py-3 pl-2">
                                        <form
                                            onSubmit={handleSubmit}
                                            className="w-full desktop:max-w-[50rem]"
                                        >
                                            <SearchInput
                                                value={search}
                                                placeholder="Cari Kategori atau Sub-Kategori..."
                                                onChange={(e) =>
                                                    setSearch(e.target.value)
                                                }
                                            />

                                            <div className="flex gap-4 tablet:gap-2 items-center flex-wrap mt-4">
                                                <SearchButton />

                                                <AddDataButton
                                                    link="productCategory.add"
                                                    title="Tambah Kategori / Sub-Kategori"
                                                />

                                                {/* Excel Import Widget */}
                                                <div className="flex items-center gap-3 bg-gray-50 dark:bg-popover/40 border border-gray-200 dark:border-gray-800 p-2.5 rounded-xl">
                                                    <input
                                                        type="file"
                                                        accept=".csv,.xls,.xlsx,.ods,.txt"
                                                        onChange={handleImportExcel}
                                                        className="hidden"
                                                        id="excel-category-import-file"
                                                        disabled={importing}
                                                    />
                                                    <label
                                                        htmlFor="excel-category-import-file"
                                                        className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg shadow-sm border border-secondary text-secondary hover:bg-secondary hover:text-white transition cursor-pointer select-none ${importing ? 'opacity-50 pointer-events-none' : ''}`}
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                                        </svg>
                                                        {importing ? "Mengimpor..." : "Import Excel Kategori & Sub-Kategori"}
                                                    </label>
                                                </div>
                                            </div>
                                        </form>
                                    </div>

                                    {/* Table */}
                                    <div className="p-1.5 w-full inline-block align-middle">
                                        <div className="border dark:border-background rounded-lg overflow-auto">
                                            <table className="min-w-full divide-y divide-transparent">
                                                <thead className="bg-secondary text-white">
                                                    <tr>
                                                        <th className="px-6 py-3 text-xs font-bold text-left uppercase">
                                                            Icon & Nama Kategori
                                                        </th>
                                                        <th className="px-6 py-3 text-xs font-bold text-left uppercase">
                                                            Tipe Kategori / Induk
                                                        </th>
                                                        <th className="px-6 py-3 text-xs font-bold text-center uppercase">
                                                            Banner Kategori
                                                        </th>
                                                        <th className="px-6 py-3 text-xs font-bold text-center uppercase">
                                                            Aksi
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-secondary/20">
                                                    {data.map((item) => (
                                                        <tr
                                                            key={item.id}
                                                            className="hover:bg-white/50 transition duration-300 ease-in-out"
                                                        >
                                                            <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                                                                <div className="flex items-center gap-3">
                                                                    {item.icon ? (
                                                                        <img
                                                                            src={`/${item.icon}`}
                                                                            alt={item.category_name}
                                                                            className="w-8 h-8 object-contain rounded-md bg-white p-1 border"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-8 h-8 rounded-md bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                                                                            {item.category_name.charAt(0)}
                                                                        </div>
                                                                    )}
                                                                    <span className="font-bold text-gray-900">
                                                                        {item.category_name}
                                                                    </span>
                                                                </div>
                                                            </td>

                                                            <td className="px-6 py-4 text-sm whitespace-nowrap">
                                                                {item.parent ? (
                                                                    <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                                                                        Sub-Kategori dari: <strong>{item.parent.category_name}</strong>
                                                                    </span>
                                                                ) : (
                                                                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full">
                                                                        Kategori Utama
                                                                    </span>
                                                                )}
                                                            </td>

                                                            <td className="px-6 py-4 text-sm text-center whitespace-nowrap">
                                                                {item.banner_image ? (
                                                                    <img
                                                                        src={`/${item.banner_image}`}
                                                                        alt="Banner"
                                                                        className="h-10 w-28 object-cover rounded-md mx-auto border shadow-sm"
                                                                    />
                                                                ) : (
                                                                    <span className="text-xs text-gray-400 italic">
                                                                        Belum Ada Banner
                                                                    </span>
                                                                )}
                                                            </td>

                                                            <td className="px-6 py-4 text-sm font-medium text-center whitespace-nowrap flex justify-center gap-2">
                                                                <Link
                                                                    href={route("productCategory.edit", {
                                                                        id: item.id,
                                                                        page: props.data?.current_page || 1,
                                                                        search: props.search || undefined,
                                                                        searchBy: props.searchBy || undefined,
                                                                    })}
                                                                >
                                                                    <Tooltip content="Edit Kategori">
                                                                        <IconButton variant="fill" color="green" size="sm">
                                                                            <PencilIcon className="h-4 w-4" />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                </Link>

                                                                <Tooltip content="Hapus Kategori">
                                                                    <IconButton
                                                                        variant="fill"
                                                                        color="red"
                                                                        size="sm"
                                                                        onClick={() => handleDelete(item.id)}
                                                                    >
                                                                        <TrashIcon className="h-4 w-4" />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Pagination Info & Controls */}
                                    {props.data && (
                                        <div className="mt-4 px-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
                                            <div>
                                                Menampilkan{" "}
                                                <span className="font-semibold text-secondary">
                                                    {props.data.from || 0}
                                                </span>{" "}
                                                -{" "}
                                                <span className="font-semibold text-secondary">
                                                    {props.data.to || 0}
                                                </span>{" "}
                                                dari total{" "}
                                                <span className="font-semibold text-secondary">
                                                    {props.data.total || 0}
                                                </span>{" "}
                                                kategori
                                            </div>

                                            {props.data.last_page > 1 && (
                                                <div className="pagination flex items-center justify-center flex-wrap gap-1">
                                                    {props.data.prev_page_url && (
                                                        <button
                                                            onClick={() =>
                                                                router.visit(props.data.prev_page_url, {
                                                                    data: {
                                                                        search: props.search || "",
                                                                        searchBy: props.searchBy || "",
                                                                    },
                                                                })
                                                            }
                                                            className="pagination-button hover:bg-secondary border-secondary text-secondary dark:text-gray-200 hover:text-white font-bold py-1.5 px-3 rounded border border-ring dark:border-ring transition duration-200 text-xs mr-1"
                                                        >
                                                            Previous
                                                        </button>
                                                    )}

                                                    {Array.from(
                                                        { length: props.data.last_page },
                                                        (_, i) => i + 1
                                                    ).map((pageNumber) => {
                                                        if (
                                                            pageNumber === 1 ||
                                                            pageNumber === props.data.last_page ||
                                                            Math.abs(pageNumber - props.data.current_page) <= 2
                                                        ) {
                                                            return (
                                                                <button
                                                                    key={pageNumber}
                                                                    onClick={() =>
                                                                        router.visit(
                                                                            `${props.data.path}?page=${pageNumber}`,
                                                                            {
                                                                                data: {
                                                                                    search: props.search || "",
                                                                                    searchBy: props.searchBy || "",
                                                                                },
                                                                            }
                                                                        )
                                                                    }
                                                                    className={`pagination-button ${
                                                                        props.data.current_page === pageNumber
                                                                            ? "bg-secondary text-white font-bold"
                                                                            : "bg-transparent border-secondary text-secondary"
                                                                    } hover:bg-secondary hover:text-white border border-ring font-bold py-1.5 px-3 rounded transition duration-200 text-xs`}
                                                                >
                                                                    {pageNumber}
                                                                </button>
                                                            );
                                                        } else if (
                                                            Math.abs(pageNumber - props.data.current_page) === 3 &&
                                                            pageNumber !== 2 &&
                                                            pageNumber !== props.data.last_page - 1
                                                        ) {
                                                            return (
                                                                <span
                                                                    key={pageNumber}
                                                                    className="px-1 text-gray-400 font-bold"
                                                                >
                                                                    ...
                                                                </span>
                                                            );
                                                        } else {
                                                            return null;
                                                        }
                                                    })}

                                                    {props.data.next_page_url && (
                                                        <button
                                                            onClick={() =>
                                                                router.visit(props.data.next_page_url, {
                                                                    data: {
                                                                        search: props.search || "",
                                                                        searchBy: props.searchBy || "",
                                                                    },
                                                                })
                                                            }
                                                            className="pagination-button hover:bg-secondary text-secondary border-secondary hover:text-white font-bold py-1.5 px-3 rounded border border-ring dark:border-ring transition duration-200 text-xs ml-1"
                                                        >
                                                            Next
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <ToastContainer />
        </AuthenticatedLayout>
    );
}
