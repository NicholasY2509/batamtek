import { useState } from "react";
import { Typography, IconButton, Button } from "@material-tailwind/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import Sidebar from "@/Components/Sidebar";

export default function Authenticated({ auth, children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

    const userName = auth?.user?.name || auth?.name || "Admin";

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            {/* Collapsible Sidebar (Fixed Left, smooth slide animation, no backdrop) */}
            <aside 
                className={`fixed left-0 top-0 h-screen z-30 bg-secondary shadow-xl transition-transform duration-300 ease-in-out ${
                    isSidebarOpen ? "translate-x-0 w-72" : "-translate-x-full w-72"
                }`}
            >
                <Sidebar user={userName} classname="h-full border-r border-blue-gray-100/10" />
            </aside>

            {/* Top Header Navbar */}
            <header 
                className={`fixed top-0 left-0 w-full z-20 bg-secondary shadow-md transition-all duration-300 ${
                    isSidebarOpen ? "lg:pl-72" : "pl-0"
                }`}
            >
                <div className="flex flex-row items-center px-4 justify-between py-2.5">
                    <div className="flex items-center gap-3">
                        <IconButton
                            variant="text"
                            size="lg"
                            onClick={toggleSidebar}
                            className="text-white hover:bg-white/10 rounded-xl"
                            title={isSidebarOpen ? "Sembunyikan Sidebar" : "Tampilkan Sidebar"}
                        >
                            {isSidebarOpen ? (
                                <XMarkIcon className="h-7 w-7 stroke-2" />
                            ) : (
                                <Bars3Icon className="h-7 w-7 stroke-2" />
                            )}
                        </IconButton>
                        <Typography className="text-textColor font-extrabold text-base sm:text-lg">
                            Batam Teknik | Halaman Admin
                        </Typography>
                    </div>

                    <div className="flex items-center gap-3">
                        <a href="/admin/settings">
                            <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center gap-2 rounded-xl shadow-md">
                                <i className="fa-solid fa-gears text-sm" />
                                <span className="hidden sm:inline">Pengaturan & Cashback</span>
                                <span className="sm:hidden">Pengaturan</span>
                            </Button>
                        </a>
                        <a href="/">
                            <Button size="sm" variant="outlined" className="border-white text-white hover:bg-white/10 font-bold rounded-xl">
                                <i className="fa-solid fa-store mr-1" />
                                <span className="hidden sm:inline">Lihat Toko</span>
                            </Button>
                        </a>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main 
                className={`pt-16 min-h-screen transition-all duration-300 ${
                    isSidebarOpen ? "lg:pl-72" : "pl-0"
                }`}
            >
                <div className="p-4 sm:p-6 lg:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
