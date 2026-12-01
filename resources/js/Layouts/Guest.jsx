import ApplicationLogo from "@/Components/ApplicationLogo";
import { Link, Head, router, usePage } from "@inertiajs/react";
import {
    Navbar,
    Typography,
    Button,
    IconButton,
    Dialog,
    DialogHeader,
    DialogBody,
    DialogFooter,
} from "@material-tailwind/react";
import React, { useState, useEffect } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/solid";
import "@fortawesome/fontawesome-free/css/all.min.css";
import LoginModal from "@/Components/LoginModal";
import UserIcon from "@/Components/UserIcon";

export default function Guest({ children, auth, title, showSearch = true }) {
    const { global_categories, whatsapp_number, unread_notifications_count, terms_settings } = usePage().props;

    const [openModal, setOpenModal] = useState(false);
    const handleOpenModal = () => setOpenModal((cur) => !cur);

    // Modals for Cara Belanja & Pengiriman
    const [openCaraBelanja, setOpenCaraBelanja] = useState(false);
    const [openPengiriman, setOpenPengiriman] = useState(false);

    const [searchValue, setSearchValue] = useState("");
    const [openCategoryMenu, setOpenCategoryMenu] = useState(false);

    // Live Clock WIB
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            const timeString = now.toLocaleTimeString("id-ID", {
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                timeZone: "Asia/Jakarta",
            }) + " WIB";
            setCurrentTime(timeString);
        };
        updateClock();
        const timer = setInterval(updateClock, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleSearch = () => {
        if (!searchValue.trim()) return;
        router.visit(
            `/product/search?search=${encodeURIComponent(
                searchValue
            )}&searchBy=product_name`
        );
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    const formattedWa = whatsapp_number || "6285260988988";

    // Dynamic Terms text or Fallback
    const caraBelanjaText = terms_settings?.cara_belanja;
    const pengirimanText = terms_settings?.pengiriman;

    return (
        <>
            <Head title={title} />

            {/* Header Main Wrapper */}
            <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-md">
                {/* Top Main Navigation Bar */}
                <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
                    {/* Logo & Category Button */}
                    <div className="flex items-center gap-4">
                        <Link href="/" className="flex items-center group py-1" title="Kembali ke Beranda (Back)">
                            <ApplicationLogo className="h-10 sm:h-12 w-auto object-contain" showBack={true} />
                        </Link>

                        {/* Dropdown Kategori (Majushop Style) */}
                        <div className="relative">
                            <button
                                onClick={() => setOpenCategoryMenu(!openCategoryMenu)}
                                className="flex items-center gap-2 bg-gray-50 border border-gray-300 hover:border-primary px-3.5 py-2 rounded-xl text-xs font-bold text-gray-800 hover:text-primary transition-all shadow-sm"
                            >
                                <i className="fa-solid fa-bars text-sm text-primary" />
                                <span>Kategori</span>
                                <i className={`fa-solid fa-chevron-down text-[10px] transition-transform ${openCategoryMenu ? "rotate-180" : ""}`} />
                            </button>

                            {/* Dropdown Menu (Parent -> Sub Categories) */}
                            {openCategoryMenu && (
                                <div
                                    onMouseLeave={() => setOpenCategoryMenu(false)}
                                    className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
                                >
                                    <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                                        <span className="text-xs font-black uppercase text-gray-400 tracking-wider">Pilih Kategori</span>
                                        <button onClick={() => setOpenCategoryMenu(false)} className="text-xs text-gray-400 hover:text-gray-600">✕</button>
                                    </div>
                                    <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-50">
                                        {global_categories && global_categories.length > 0 ? (
                                            global_categories.map((cat) => (
                                                <div key={cat.id} className="group px-4 py-2.5 hover:bg-primary/5 transition-colors">
                                                    <Link
                                                        href={`/product/search?category_id=${cat.id}`}
                                                        onClick={() => setOpenCategoryMenu(false)}
                                                        className="flex items-center justify-between text-xs font-bold text-gray-800 group-hover:text-primary"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            {cat.icon ? (
                                                                <img src={`/${cat.icon}`} alt={cat.category_name} className="w-4 h-4 object-contain" />
                                                            ) : (
                                                                <i className="fa-solid fa-tags text-primary/70 text-xs" />
                                                            )}
                                                            <span>{cat.category_name}</span>
                                                        </div>
                                                        {cat.children && cat.children.length > 0 && (
                                                            <i className="fa-solid fa-chevron-right text-[10px] text-gray-400 group-hover:text-primary" />
                                                        )}
                                                    </Link>

                                                    {/* Sub categories list */}
                                                    {cat.children && cat.children.length > 0 && (
                                                        <div className="mt-1.5 pl-6 space-y-1 border-l-2 border-primary/20">
                                                            {cat.children.map((sub) => (
                                                                <Link
                                                                    key={sub.id}
                                                                    href={`/product/search?category_id=${sub.id}`}
                                                                    onClick={() => setOpenCategoryMenu(false)}
                                                                    className="block text-[11px] text-gray-600 hover:text-primary hover:font-semibold transition-colors"
                                                                >
                                                                    ↳ {sub.category_name}
                                                                </Link>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 text-center text-xs text-gray-400">Belum ada kategori</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Search Bar Input */}
                    {showSearch && (
                        <div className="flex-1 max-w-lg min-w-[240px]">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    placeholder="Cari Produk atau Merk..."
                                    className="w-full border border-gray-300 rounded-full pl-4 pr-10 py-2 text-xs focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                />
                                <button
                                    onClick={handleSearch}
                                    className="absolute right-1.5 p-1.5 bg-primary text-white rounded-full hover:bg-primary/90 transition-all shadow"
                                    title="Cari"
                                >
                                    <MagnifyingGlassIcon className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Action Items Bar */}
                    <div className="flex items-center gap-4 flex-wrap">
                        {/* Auth Buttons / Profile */}
                        {auth ? (
                            <div className="flex items-center gap-3">
                                {/* Points Badge */}
                                <div className="hidden sm:flex items-center bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-3 py-1.5 rounded-full text-xs font-extrabold shadow gap-1.5">
                                    <i className="fa-solid fa-coins text-yellow-100 text-xs"></i>
                                    <span>{Number(auth.cashback_points || 0).toLocaleString('id-ID')} Poin</span>
                                </div>

                                {auth.role === 'ADMIN' ? (
                                    <Link href={route("dashboard")} className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                                        <i className="fa-solid fa-gauge" /> Admin
                                    </Link>
                                ) : null}

                                <UserIcon photoProfile={auth.photo_profile} role={auth.role} />
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="outlined"
                                    className="border-primary text-primary hover:bg-primary/5 font-bold rounded-xl text-xs py-1.5 px-3"
                                    onClick={handleOpenModal}
                                >
                                    Masuk
                                </Button>
                                <Button
                                    size="sm"
                                    className="bg-primary hover:bg-primary/95 text-white font-bold rounded-xl text-xs py-1.5 px-3 shadow"
                                    onClick={handleOpenModal}
                                >
                                    Daftar
                                </Button>
                            </div>
                        )}

                        {/* Keranjang */}
                        <Link href={route("cart.index")} className="relative flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-primary">
                            <div className="relative">
                                <i className="fa-solid fa-cart-shopping text-lg text-primary" />
                            </div>
                            <span className="hidden sm:inline">Keranjang</span>
                        </Link>

                        {/* Link Cara Belanja Modal Trigger */}
                        <button
                            onClick={() => setOpenCaraBelanja(true)}
                            className="hidden lg:flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-primary transition-colors"
                        >
                            <i className="fa-solid fa-circle-info text-primary" />
                            <span>Cara Belanja</span>
                        </button>

                        {/* Link Pengiriman Modal Trigger */}
                        <button
                            onClick={() => setOpenPengiriman(true)}
                            className="hidden lg:flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-primary transition-colors"
                        >
                            <i className="fa-solid fa-truck text-primary" />
                            <span>Pengiriman</span>
                        </button>

                        {/* Call Center / WhatsApp */}
                        <a
                            href={`https://wa.me/${formattedWa}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-xl border border-green-200 text-xs font-bold transition-all"
                        >
                            <i className="fab fa-whatsapp text-green-600 text-base" />
                            <div className="flex flex-col text-[10px] leading-tight">
                                <span className="text-gray-500 font-normal">Call Center</span>
                                <span className="font-extrabold text-green-800">+62 852-6098-8988</span>
                            </div>
                        </a>

                        {/* Social Media & Email Suara Konsumen */}
                        <div className="hidden xl:flex items-center gap-2.5 text-gray-500 text-sm">
                            <a href="#" className="hover:text-blue-600 transition-colors" title="Facebook"><i className="fab fa-facebook" /></a>
                            <a href="https://www.tiktok.com/@batamteknik?_r=1&_t=ZS-98ZbvGTS7oi" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors" title="TikTok"><i className="fab fa-tiktok" /></a>
                            <a href="https://www.instagram.com/batamteknik/?hl=en" target="_blank" rel="noopener noreferrer" className="hover:text-pink-600 transition-colors" title="Instagram"><i className="fab fa-instagram" /></a>
                            <a href="mailto:batamtekniksuarakonsumen@gmail.com" className="hover:text-red-600 transition-colors" title="Email Suara Konsumen: batamtekniksuarakonsumen@gmail.com">
                                <i className="fa-solid fa-envelope text-red-500" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Sub Header Bar (Location & Realtime Clock) */}
                <div className="bg-[#0f4c5c] text-white text-xs px-4 py-1.5 flex items-center justify-between">
                    <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold">
                            <span>📍 Batam Teknik</span>
                            <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded">TOKO</span>
                        </div>
                        <div className="font-mono text-[11px] font-bold tracking-wider text-amber-300">
                            {currentTime}
                        </div>
                    </div>
                </div>
            </header>

            {/* Page Content Body */}
            <div className="bg-bgColor min-h-screen">{children}</div>

            <LoginModal handleOpen={handleOpenModal} open={openModal} />

            {/* MODAL CARA BELANJA (Editable via Admin Settings) */}
            <Dialog open={openCaraBelanja} handler={() => setOpenCaraBelanja(false)} size="md" className="rounded-2xl">
                <DialogHeader className="flex justify-between items-center border-b p-4 text-primary font-extrabold text-lg">
                    <div className="flex items-center gap-2">
                        <i className="fa-solid fa-circle-info text-primary" />
                        <span>Panduan Belanja Anda</span>
                    </div>
                    <button onClick={() => setOpenCaraBelanja(false)} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
                </DialogHeader>
                <DialogBody className="p-6 overflow-y-auto max-h-[75vh] space-y-4 text-gray-800 text-xs leading-relaxed">
                    {caraBelanjaText ? (
                        <div className="whitespace-pre-line text-gray-800 font-sans leading-relaxed">
                            {caraBelanjaText}
                        </div>
                    ) : (
                        <>
                            <div>
                                <h4 className="font-bold text-blue-900 text-sm mb-1">Jam Operasional :</h4>
                                <p className="font-medium text-gray-700">Setiap Hari Mulai Jam 09.00 - 20.00 WIB</p>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-bold text-blue-900 text-sm">Pendaftaran :</h4>
                                <p><strong>A. Untuk Member baru Pengguna Website via PC :</strong><br />
                                Klik Daftar Akun Baru di sisi atas Web atau bisa daftar langsung via user Facebook atau Google Anda. Silahkan isi data diri Anda secara lengkap & benar.</p>
                                <p><strong>B. Pengguna aplikasi android/iOS via smartphone :</strong><br />
                                Klik ikon masuk di sisi kiri atas aplikasi, Silahkan isi data diri Anda secara lengkap & benar.</p>
                                <p><strong>A & B :</strong> Buat Password Anda.<br />
                                <em className="text-gray-500">(Wajib mengisi data nomor Handphone & alamat Email Anda dengan Benar untuk keperluan transaksi)</em></p>
                            </div>

                            <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 font-bold text-blue-900 text-xs">
                                Dan selanjutnya Anda akan langsung terdata sebagai member Batam Teknik
                            </div>

                            <div className="space-y-1">
                                <h4 className="font-bold text-blue-900 text-sm">Lupa kata sandi / Password :</h4>
                                <p>A. Klik ikon lupa kata sandi di sisi tengah Web.</p>
                                <p>B. Klik ikon masuk pada Aplikasi kemudian klik lupa kata sandi, setelah itu masukkan alamat email Anda & input kode disamping kotak hitam & kemudian cek inbox email Anda, sistem kami akan segera mendirect Anda ke halaman reset password.</p>
                            </div>
                        </>
                    )}
                </DialogBody>
                <DialogFooter className="p-3 border-t flex justify-end">
                    <Button size="sm" className="bg-primary text-white" onClick={() => setOpenCaraBelanja(false)}>Tutup</Button>
                </DialogFooter>
            </Dialog>

            {/* MODAL PENGIRIMAN (Editable via Admin Settings) */}
            <Dialog open={openPengiriman} handler={() => setOpenPengiriman(false)} size="md" className="rounded-2xl">
                <DialogHeader className="flex justify-between items-center border-b p-4 text-primary font-extrabold text-lg">
                    <div className="flex items-center gap-2">
                        <i className="fa-solid fa-truck text-primary" />
                        <span>Layanan Pengiriman - Antar Ke Tujuan</span>
                    </div>
                    <button onClick={() => setOpenPengiriman(false)} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
                </DialogHeader>
                <DialogBody className="p-6 overflow-y-auto max-h-[75vh] space-y-4 text-gray-800 text-xs leading-relaxed">
                    <div className="text-center space-y-1">
                        <h3 className="font-extrabold text-gray-900 text-base">ANTAR KE TUJUAN...</h3>
                        <p className="text-gray-600 text-xs">Saat ini untuk mempermudah Anda Berbelanja... Kami memberikan Layanan Pengiriman ke Alamat Anda sesuai Tujuan Pesanan.</p>
                    </div>

                    {/* Illustration GoSend / GrabExpress banner */}
                    <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex flex-col items-center justify-center text-center space-y-2">
                        <div className="flex items-center justify-center gap-4 text-emerald-800 font-extrabold text-sm">
                            <i className="fa-solid fa-motorcycle text-xl" />
                            <span>FAST DELIVERY: GoSend | GrabExpress | GoCar | GrabCar</span>
                        </div>
                    </div>

                    {pengirimanText ? (
                        <div className="whitespace-pre-line text-gray-800 font-sans leading-relaxed">
                            {pengirimanText}
                        </div>
                    ) : (
                        <ul className="space-y-2.5 list-disc pl-5 text-xs text-gray-700">
                            <li>Kemudian Klik Metode Pengiriman di Halaman Check Out & Input Alamat Tujuan.</li>
                            <li><strong>Jadwal Pengiriman Setiap Hari Mulai : Jam 09.00 - 20.00 WIB</strong></li>
                            <li>Lama Pengiriman Maksimal 2x24 Jam terhitung sejak Tanggal & Jam pembayaran Kami Terima.</li>
                            <li>Pengiriman via Jasa Kurir Gosend / GrabExpress / GoCar / GrabCar Berlaku sesuai Tarif Jasa Kurir untuk Alamat Pengiriman Kota Medan & Sekitarnya.</li>
                            <li>Jika belanja diatas ketentuan Gosend / GrabExpress akan dialihkan ke pengiriman via GoCar / GrabCar.</li>
                            <li>Pengiriman untuk Alamat Luar Kota Medan akan mengikuti Tarif Jasa Kurir.</li>
                        </ul>
                    )}

                    {/* Email Suara Konsumen */}
                    <div className="bg-red-50 p-3 rounded-xl border border-red-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <i className="fa-solid fa-envelope text-red-500 text-lg" />
                            <div>
                                <div className="font-bold text-red-800 text-xs">batamtekniksuarakonsumen@gmail.com</div>
                                <div className="text-[10px] text-red-600">(Kritik dan Saran dari Konsumen)</div>
                            </div>
                        </div>
                    </div>
                </DialogBody>
                <DialogFooter className="p-3 border-t flex justify-end">
                    <Button size="sm" className="bg-primary text-white" onClick={() => setOpenPengiriman(false)}>Tutup</Button>
                </DialogFooter>
            </Dialog>

            {/* Floating WhatsApp Chat Button */}
            {formattedWa && (
                <a
                    href={`https://wa.me/${formattedWa}?text=${encodeURIComponent("Halo Batam Teknik, saya ingin bertanya...")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#20ba5a] text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group border-2 border-white"
                    title="Chat WhatsApp"
                >
                    <i className="fab fa-whatsapp text-2xl" />
                    <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs group-hover:ml-2 transition-all duration-500 ease-in-out font-sans font-bold text-xs">
                        Chat WhatsApp
                    </span>
                </a>
            )}
        </>
    );
}
