import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { useState, useEffect } from "react";
import { router, usePage } from "@inertiajs/react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Breadcrumbs, IconButton, Tooltip } from "@material-tailwind/react";
import { PencilIcon } from "@heroicons/react/24/solid";
import AddDataButton from "@/Components/AddDataButton";
import SearchButton from "@/Components/SearchButton";
import SearchInput from "@/Components/SearchInput";
import PageHeader from "@/Components/PageHeader";

export default function Index(props) {
    const [search, setSearch] = useState(props.search || "");
    const [searchBy, setSearchBy] = useState(props.searchBy || "all");
    const [status, setStatus] = useState(props.status || "all");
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
            status: status,
        };

        router.get(route(route().current()), formData, {
            preserveState: true,
            replace: true,
        });
    };

    const handleToggleStatus = (id, currentStatus, name) => {
        const action = currentStatus ? "menonaktifkan" : "mengaktifkan";
        if (confirm(`Apakah Anda yakin ingin ${action} produk "${name}"?`)) {
            router.post(`/product/${id}/toggle-status`, {}, {
                preserveScroll: true,
            });
        }
    };

    const handleImportCsv = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (confirm(`Apakah Anda yakin ingin mengimpor produk dari file "${file.name}"?`)) {
            const formData = new FormData();
            formData.append("file", file);

            router.post(route("product.import"), formData, {
                onSuccess: () => {
                    toast.success("Impor produk berhasil diproses!");
                    e.target.value = "";
                },
                onError: (err) => {
                    const message = Object.values(err).join(", ");
                    toast.error("Gagal mengimpor file: " + message);
                    e.target.value = "";
                }
            });
        } else {
            e.target.value = "";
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
            <Head title="Data Produk" />

            <div className="py-12">
                <div className=" mx-auto sm:px-6 lg:px-8">
                    <Breadcrumbs className="ml-[-0.9rem] w-96 bg-transparent">
                        <Link
                            href={route("dashboard")}
                            className=" text-secondary opacity-80 "
                        >
                            Dashboard
                        </Link>
                        <Link
                            href={route("product.index")}
                            className="opacity-100 text-secondary font-extrabold "
                        >
                            Data Produk
                        </Link>
                        <a href="#"></a>
                    </Breadcrumbs>
                    <div className="bg-white dark:bg-foreground overflow-hidden  sm:rounded-lg shadow-[0_10px_90px_#6F72FF]">
                        <div className="p-6 text-textprimary dark:text-gray-200">
                            <PageHeader
                                description="Informasi Data Produk Batam Teknik"
                                title="Data Produk"
                            />
                            <div className="flex flex-col">
                                <div className="overflow-x-auto">
                                    <div className="flex justify-between py-3 pl-2">
                                        <form
                                            onSubmit={handleSubmit}
                                            className="w-full desktop:max-w-[50rem]"
                                        >
                                            <div className="flex gap-2 items-center flex-col sm:flex-row">
                                                <div className="flex-1 w-full">
                                                    <SearchInput
                                                        value={search}
                                                        placeholder="Cari produk / sub-kategori / barcode..."
                                                        onChange={(e) =>
                                                            setSearch(e.target.value)
                                                        }
                                                    />
                                                </div>
                                                <select
                                                    value={searchBy}
                                                    onChange={(e) => setSearchBy(e.target.value)}
                                                    className="w-full sm:w-auto text-xs bg-white dark:bg-foreground border border-ring rounded-md px-3 py-2.5 text-gray-700 dark:text-gray-300 focus:outline-none focus:border-secondary h-[42px]"
                                                >
                                                    <option value="all">Semua Kolom</option>
                                                    <option value="product_name">Nama Produk</option>
                                                    <option value="sub_category">Sub-Kategori / Kategori</option>
                                                    <option value="product_code">Kode Produk</option>
                                                    <option value="barcode">Barcode</option>
                                                </select>

                                                <select
                                                    value={status}
                                                    onChange={(e) => {
                                                        const newStatus = e.target.value;
                                                        setStatus(newStatus);
                                                        router.get(route(route().current()), {
                                                            search,
                                                            searchBy,
                                                            status: newStatus,
                                                        }, { preserveState: true, replace: true });
                                                    }}
                                                    className="w-full sm:w-auto text-xs bg-white dark:bg-foreground border border-ring rounded-md px-3 py-2.5 text-gray-700 dark:text-gray-300 focus:outline-none focus:border-secondary h-[42px]"
                                                >
                                                    <option value="all">Semua Status</option>
                                                    <option value="active">Status: Aktif</option>
                                                    <option value="inactive">Status: Tidak Aktif</option>
                                                </select>
                                            </div>

                                            <div className="flex gap-8 tablet:gap-4 items-center tablet:flex-col tablet:items-stretch mt-4">
                                                <div className="flex gap-8 tablet:gap-0 tablet:flex-col flex-1">
                                                    <SearchButton />

                                                    <AddDataButton
                                                        link="product.add"
                                                        title="Tambah Produk"
                                                    />
                                                </div>

                                                {/* CSV Import Widget */}
                                                <div className="flex items-center gap-3 bg-gray-50 dark:bg-popover/40 border border-gray-200 dark:border-gray-800 p-2.5 rounded-xl">
                                                    <input
                                                        type="file"
                                                        accept=".csv,.xls,.xlsx,.ods,.txt"
                                                        onChange={handleImportCsv}
                                                        className="hidden"
                                                        id="csv-import-file"
                                                    />
                                                    <label
                                                        htmlFor="csv-import-file"
                                                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2.5 px-4 rounded-lg cursor-pointer flex items-center gap-1.5 transition-all duration-200"
                                                    >
                                                        <i className="fas fa-file-import" />
                                                        Import CSV / Excel
                                                    </label>
                                                    <span className="text-[10px] text-gray-500 max-w-[200px] leading-tight">
                                                        Format: CSV, XLS, XLSX. Kolom otomatis terdeteksi.
                                                    </span>
                                                </div>
                                            </div>
                                        </form>
                                    </div>

                                    {/* Table */}
                                    <div className="p-1.5 w-full inline-block align-middle">
                                        <div className=" border  dark:border-background rounded-lg  overflow-auto">
                                            <table className="min-w-full divide-y divide-transparent">
                                                <thead className="bg-secondary text-white">
                                                    <tr>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-left  uppercase "
                                                        >
                                                            Gambar
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-left  uppercase "
                                                        >
                                                            Nama Produk
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-left  uppercase "
                                                        >
                                                            Kategori Produk
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-left  uppercase "
                                                        >
                                                            Harga Produk
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-left  uppercase "
                                                        >
                                                            Stok Produk
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-center  uppercase "
                                                        >
                                                            Status
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-6 py-3 text-xs font-bold text-center  uppercase "
                                                        >
                                                            Edit
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className=" bg-secondary/20 ">
                                                    {data.map((data, i) => {
                                                        return (
                                                            <tr
                                                                key={i}
                                                                className="hover:bg-white/50 transition duration-300 ease-in-out "
                                                            >
                                                                <td className="px-6 py-4 text-sm text-gray-100 whitespace-nowrap">
                                                                    {data.image && (
                                                                        <img
                                                                            src={
                                                                                data.image.startsWith('http') ? data.image : `/${data.image}`
                                                                            }
                                                                            alt={
                                                                                data.product_name
                                                                            }
                                                                            className="object-cover w-32 h-32 tablet:max-w-[5rem] tablet:max-h-[5rem] rounded-lg "
                                                                            onError={(e) => {
                                                                                e.target.onerror = null;
                                                                                e.target.src = "/products/default.jpg";
                                                                            }}
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                                                                    {
                                                                        data.product_name
                                                                    }
                                                                </td>
                                                                <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                                                                    {data?.category ? (
                                                                        data.category.parent ? (
                                                                            <div>
                                                                                <span className="text-xs text-gray-400 block font-normal">{data.category.parent.category_name}</span>
                                                                                <span className="font-semibold text-secondary">{data.category.category_name}</span>
                                                                            </div>
                                                                        ) : (
                                                                            <span>{data.category.category_name}</span>
                                                                        )
                                                                    ) : (
                                                                        <span className="text-gray-400">Tanpa Kategori</span>
                                                                    )}
                                                                </td>
                                                                <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                                                                    {data.price}
                                                                </td>
                                                                <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                                                                    {
                                                                        data.quantity
                                                                    }
                                                                </td>
                                                                <td className="px-6 py-4 text-sm font-medium text-center whitespace-nowrap">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleToggleStatus(data.id, data.is_active !== false, data.product_name)}
                                                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer shadow-sm ${
                                                                            data.is_active !== false
                                                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 hover:bg-emerald-200 border border-emerald-300 dark:border-emerald-700'
                                                                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 hover:bg-rose-200 border border-rose-300 dark:border-rose-700'
                                                                        }`}
                                                                        title="Klik untuk mengubah status produk"
                                                                    >
                                                                        <span className={`w-2 h-2 rounded-full ${data.is_active !== false ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                                                                        {data.is_active !== false ? 'Aktif' : 'Tidak Aktif'}
                                                                    </button>
                                                                </td>

                                                                <td className="px-6 py-4 text-sm font-medium text-center whitespace-nowrap">
                                                                    <Link
                                                                        className="text-green-500 hover:text-green-700"
                                                                        href={route(
                                                                            "product.edit",
                                                                            {
                                                                                id: data.id,
                                                                                page: props.data?.current_page || 1,
                                                                                search: props.search || undefined,
                                                                                searchBy: props.searchBy || undefined,
                                                                                status: props.status || undefined,
                                                                            }
                                                                        )}
                                                                        method="get"
                                                                        as="button"
                                                                    >
                                                                        <Tooltip
                                                                            content="Edit Data Produk"
                                                                            animate={{
                                                                                mount: {
                                                                                    scale: 1,
                                                                                    y: 0,
                                                                                },
                                                                                unmount:
                                                                                    {
                                                                                        scale: 0,
                                                                                        y: 25,
                                                                                    },
                                                                            }}
                                                                            className="bg-green-600"
                                                                        >
                                                                            <IconButton
                                                                                variant="fill"
                                                                                color="green"
                                                                            >
                                                                                <PencilIcon className="h-4 w-4" />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    </Link>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="pagination flex justify-center items-center mt-4">
                                        {props.data.prev_page_url && (
                                            <button
                                                onClick={() =>
                                                    router.visit(
                                                        props.data.prev_page_url
                                                    )
                                                }
                                                className="pagination-button  hover:bg-secondary border-secondary  text-secondary dark:text-gray-200 hover:text-gray-200  font-bold py-2 px-4 rounded mr-2 border border-ring dark:border-ring  transition duration-300 ease-in-out "
                                            >
                                                Previous
                                            </button>
                                        )}

                                        {Array.from(
                                            { length: props.data.last_page },
                                            (_, i) => i + 1
                                        ).map((pageNumber, index, array) => {
                                            if (
                                                index === 0 || // always show the first page number
                                                index === array.length - 1 || // always show the last page number
                                                Math.abs(
                                                    pageNumber -
                                                        props.data.current_page
                                                ) <= 2 // show page numbers within 2 of the current page
                                            ) {
                                                return (
                                                    <button
                                                        key={pageNumber}
                                                        onClick={() =>
                                                            router.visit(
                                                                `${props.data.path}?page=${pageNumber}`,
                                                                {
                                                                    data: {
                                                                        search:
                                                                            props.search ||
                                                                            "",
                                                                        searchBy:
                                                                            props.searchBy ||
                                                                            "",
                                                                    },
                                                                }
                                                            )
                                                        }
                                                        className={`pagination-button ${
                                                            props.data
                                                                .current_page ===
                                                            pageNumber
                                                                ? "bg-secondary text-white"
                                                                : "bg-transparent border-secondary"
                                                        } hover:bg-secondary dark:hover:bg-popover hover:text-gray-200 border border-ring text-secondary font-bold py-2 px-4 rounded mx-1 transition duration-300 ease-in-out mobile:hidden`}
                                                    >
                                                        {pageNumber}
                                                    </button>
                                                );
                                            } else if (
                                                Math.abs(
                                                    pageNumber -
                                                        props.data.current_page
                                                ) === 3 &&
                                                index !== 1 &&
                                                index !== array.length - 2
                                            ) {
                                                return (
                                                    <span
                                                        key={pageNumber}
                                                        className="mobile:hidden"
                                                    >
                                                        ...
                                                    </span>
                                                ); // show ellipses for skipped page numbers
                                            } else {
                                                return null; // hide skipped page numbers
                                            }
                                        })}

                                        {props.data.next_page_url && (
                                            <button
                                                onClick={() =>
                                                    router.visit(
                                                        props.data
                                                            .next_page_url,
                                                        {
                                                            data: {
                                                                search:
                                                                    props.search ||
                                                                    "",
                                                                searchBy:
                                                                    props.searchBy ||
                                                                    "",
                                                            },
                                                        }
                                                    )
                                                }
                                                className="pagination-button  hover:bg-secondary  text-secondary border-secondary hover:text-gray-200  font-bold py-2 px-4 rounded mr-2 border border-ring dark:border-ring  transition duration-300 ease-in-out ml-2"
                                            >
                                                Next
                                            </button>
                                        )}
                                    </div>
                                    {/* <Pagination
                                        data={props.data}
                                        extraData={{ search, searchBy }}
                                    /> */}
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
