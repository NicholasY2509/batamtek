import React, { useState, useEffect } from "react";
import {
    Button,
    Dialog,
    Card,
    CardBody,
    CardFooter,
    Typography,
    Input,
} from "@material-tailwind/react";
import InputError from "@/Components/InputError";
import { useForm } from "@inertiajs/react";

export default function RegisterModal({ setOpenRegister, openRegister }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        phone_number: "",
        email: "",
        password: "",
        password_confirmation: "",
        terms: false,
    });

    const [showTerms, setShowTerms] = useState(false);

    useEffect(() => {
        return () => {
            reset("password", "password_confirmation");
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route("register"), {
            onSuccess: () => {
                setOpenRegister();
                // You can perform additional actions after successful register if needed
            },
        });
    };

    return (
        <Dialog
            size="xs"
            open={openRegister}
            handler={() => setOpenRegister((cur) => !cur)}
            className="bg-transparent shadow-none"
        >
            <form onSubmit={submit}>
                <Card className="mx-auto w-full max-w-[24rem] bg-white">
                    <CardBody className="flex flex-col gap-4 text-text_color">
                        <Typography
                            variant="h4"
                            className="text-primary font-extrabold text-center"
                        >
                            Daftar
                        </Typography>
                        <Typography
                            className=" font-normal "
                            variant="paragraph"
                        >
                            Masukan Nama, Nomor HP dan Password Anda untuk
                            Mendaftar.
                        </Typography>
                        <Typography className="-mb-2 " variant="h6">
                            Nama
                        </Typography>
                        <Input
                            label="Nama"
                            size="lg"
                            className="text-text_color"
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            required
                            error={errors.name}
                        />
                        <InputError message={errors.name} className="" />

                        <Typography className="-mb-2 " variant="h6">
                            Nomor HP
                        </Typography>
                        <Input
                            label="Nomor HP"
                            size="lg"
                            className="text-text_color"
                            id="phone_number"
                            type="text"
                            placeholder="Contoh: 081234567890"
                            value={data.phone_number}
                            onChange={(e) => setData("phone_number", e.target.value)}
                            required
                            error={errors.phone_number}
                        />
                        <InputError message={errors.phone_number} className="" />

                        <Typography className="-mb-2 " variant="h6">
                            Email (Opsional)
                        </Typography>
                        <Input
                            label="Email (Opsional)"
                            size="lg"
                            className="text-text_color"
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            error={errors.email}
                        />
                        <InputError message={errors.email} className="" />
                        <Typography className="-mb-2 mt-2 " variant="h6">
                            Password
                        </Typography>
                        <Input
                            label="Password"
                            size="lg"
                            className="text-text_color"
                            type="password"
                            id="password"
                            name="password"
                            value={data.password}
                            autoComplete="new-password"
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            error={errors.password}
                        />
                        <InputError message={errors.password} className="" />
                        <Typography className="-mb-2 mt-2 " variant="h6">
                            Konfirmasi Password
                        </Typography>
                        <Input
                            label="Confirm Password"
                            size="lg"
                            className="text-text_color"
                            type="password"
                            id="password_confirmation"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            autoComplete="new-password"
                            onChange={(e) =>
                                setData("password_confirmation", e.target.value)
                            }
                            error={errors.password_confirmation}
                        />
                        <InputError
                            message={errors.password_confirmation}
                            className=""
                        />
                        
                        <div className="mt-2 flex items-start">
                            <div className="flex items-center h-5">
                                <input
                                    id="modal-terms"
                                    name="terms"
                                    type="checkbox"
                                    checked={data.terms}
                                    onChange={(e) => setData('terms', e.target.checked)}
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded cursor-pointer"
                                    required
                                />
                            </div>
                             <div className="ml-2 text-xs">
                                 <label className="font-semibold text-gray-700">
                                     Saya menyetujui <span className="text-primary font-bold underline cursor-pointer" onClick={(e) => { e.preventDefault(); setShowTerms(true); }}>Syarat & Ketentuan</span> yang berlaku sewaktu mendaftar.
                                 </label>
                                 <InputError message={errors.terms} className="mt-1" />
                             </div>
                        </div>
                    </CardBody>

                    <CardFooter className="pt-0">
                        <Button
                            fullWidth
                            className="border border-secondaryColor bg-primary hover:bg-secondaryColor "
                            type="submit"
                            disabled={processing}
                            loading={processing}
                        >
                            Sign Up
                        </Button>
                    </CardFooter>
                </Card>
            </form>

            {/* Terms & Conditions Popup Modal */}
            <Dialog
                size="xs"
                open={showTerms}
                handler={() => setShowTerms(false)}
                className="bg-white rounded-2xl shadow-2xl p-6 border border-gray-100"
            >
                <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
                    <Typography variant="h5" color="blue-gray" className="font-extrabold">
                        Syarat & Ketentuan
                    </Typography>
                    <button
                        onClick={() => setShowTerms(false)}
                        className="text-gray-500 hover:text-gray-700 font-bold"
                    >
                        ✕
                    </button>
                </div>
                <div className="max-h-[50vh] overflow-y-auto space-y-3 text-xs text-gray-700 leading-relaxed pr-1 font-sans">
                    <p className="font-bold text-gray-900">1. Ketentuan Umum</p>
                    <p>Dengan mendaftar dan berbelanja di website Batam Teknik, Anda setuju untuk mematuhi seluruh syarat dan ketentuan yang berlaku di toko kami.</p>
                    <p className="mt-2">Akun Anda bersifat pribadi. Anda bertanggung jawab penuh atas aktivitas yang terjadi pada akun Anda.</p>
                    <p className="mt-2">
                    Anda bertanggung jawab untuk menjaga kerahasiaan informasi akun dan password Anda. Batam Teknik tidak bertanggung jawab atas kerugian akibat penyalahgunaan akun Anda.
                    </p>
                    <p className="mt-2">
                    Semua harga dan ketersediaan barang di website dapat berubah sewaktu-waktu sesuai dengan kebijakan toko.
                    </p>
                    <p className="mt-2">
                    Batam Teknik berhak membatalkan pesanan secara sepihak jika persediaan stok fisik tidak mencukupi atau pembayaran tidak diselesaikan dalam 1x24 jam.
                    </p>
                </div>
                <div className="flex justify-end pt-3 border-t border-gray-100 mt-4">
                    <Button
                        size="sm"
                        className="bg-primary text-white font-bold rounded-lg px-5 py-2 text-[10px]"
                        onClick={() => setShowTerms(false)}
                    >
                        Saya Mengerti
                    </Button>
                </div>
            </Dialog>
        </Dialog>
    );
}
