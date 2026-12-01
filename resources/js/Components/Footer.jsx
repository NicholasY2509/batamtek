import React from "react";
import { Typography } from "@material-tailwind/react";
import ApplicationLogo from "./ApplicationLogo";

export default function Footer() {
    return (
        <footer className="w-full bg-white p-8 mt-8 border-t border-gray-100">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-y-6 gap-x-12 text-center md:text-left">
                <div className="flex flex-col items-center md:items-start gap-1">
                    <ApplicationLogo className="h-12 w-auto" />
                    <Typography className="text-xs text-gray-500">
                        Batam Teknik - Belanja Mudah, Murah & Lengkap
                    </Typography>
                </div>
                <ul className="flex flex-wrap items-center justify-center gap-y-2 gap-x-8">
                    <li>
                        <Typography
                            as="a"
                            href="/product/search"
                            color="blue-gray"
                            className="font-semibold text-xs transition-colors hover:text-primary focus:text-primary"
                        >
                            Produk Kami
                        </Typography>
                    </li>
                    <li>
                        <Typography
                            as="a"
                            href="/contact-us"
                            color="blue-gray"
                            className="font-semibold text-xs transition-colors hover:text-primary focus:text-primary"
                        >
                            Hubungi Kami
                        </Typography>
                    </li>
                </ul>
                <div className="flex items-center gap-4 text-gray-600 text-lg">
                    <a href="https://wa.me/6285260988988" target="_blank" rel="noopener noreferrer" className="hover:text-green-600 transition-colors" title="WhatsApp Call Center">
                        <i className="fab fa-whatsapp text-xl text-green-600" />
                    </a>
                    <a href="https://www.instagram.com/batamteknik/?hl=en" target="_blank" rel="noopener noreferrer" className="hover:text-pink-600 transition-colors" title="Instagram">
                        <i className="fab fa-instagram text-xl text-pink-600" />
                    </a>
                    <a href="https://www.tiktok.com/@batamteknik?_r=1&_t=ZS-98ZbvGTS7oi" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors" title="TikTok">
                        <i className="fab fa-tiktok text-xl text-black" />
                    </a>
                    <a href="mailto:batamtekniksuarakonsumen@gmail.com" className="hover:text-red-600 transition-colors" title="Email Suara Konsumen">
                        <i className="fa-solid fa-envelope text-xl text-red-500" />
                    </a>
                </div>
            </div>
            <hr className="my-6 border-gray-200" />
            <Typography color="blue-gray" className="text-center text-xs font-medium text-gray-500">
                &copy; {new Date().getFullYear()} Batam Teknik. All Rights Reserved.
            </Typography>
        </footer>
    );
}
