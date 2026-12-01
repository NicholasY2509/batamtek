import React from "react";
import Guest from "@/Layouts/Guest";
import { Typography } from "@material-tailwind/react";

import "react-multi-carousel/lib/styles.css";
import CustomCarousel from "@/Components/CustomCarousel";
import ProductCard from "@/Components/ProductCard";
import ProductCarousel from "@/Components/ProductCarousel";
import Footer from "@/Components/Footer";
import { usePage, Link } from "@inertiajs/react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Welcome(props) {
    const { flash, weeklyProduct, bestProduct, recentProduct, categorySections, banners, promoTitle } =
        usePage().props;

    if (flash && flash.message) {
        toast.success(flash.message);
    }

    const user = props.auth.user;
    const activeCategories = categorySections || [];

    return (
        <Guest auth={props.auth.user} title={"Home"}>
            <div className="py-4 pb-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    {/* Top Main Banner Slider (Uploadable via Admin Website Data -> Data Banner) */}
                    <div className="overflow-hidden rounded-2xl shadow-md">
                        <CustomCarousel banners={banners} />
                    </div>

                    {/* Promosi Minggu Ini */}
                    {weeklyProduct && weeklyProduct.length > 0 && (
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4">
                            <div className="w-full flex flex-row justify-between items-center mb-2 px-2">
                                <Typography className="text-primary font-extrabold text-xl mobile:text-base flex items-center gap-2">
                                    <i className="fa-solid fa-fire text-amber-500" />
                                    <span>{promoTitle || "Promosi Minggu Ini"}</span>
                                </Typography>
                                <Link href={route("product.search", { promo: 1 })}>
                                    <Typography className="text-primary font-bold text-sm hover:underline cursor-pointer">
                                        Lihat Semua ➔
                                    </Typography>
                                </Link>
                            </div>
                            <ProductCarousel>
                                {weeklyProduct.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        user={user}
                                        id={product.id}
                                        image={product.image}
                                        name={product.product_name}
                                        price={parseFloat(product.price).toFixed(2)}
                                        promo_price={product.promo_price}
                                        promo_start_date={product.promo_start_date}
                                        promo_end_date={product.promo_end_date}
                                        category={product.category}
                                    />
                                ))}
                            </ProductCarousel>
                        </div>
                    )}

                    {/* Produk Terlaris */}
                    {bestProduct && bestProduct.length > 0 && (
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4">
                            <div className="w-full flex flex-row justify-between items-center mb-2 px-2">
                                <Typography className="text-primary font-extrabold text-xl mobile:text-base flex items-center gap-2">
                                    <i className="fa-solid fa-trophy text-yellow-500" />
                                    <span>Produk Terlaris</span>
                                </Typography>
                                <Link href={route("product.search")}>
                                    <Typography className="text-primary font-bold text-sm hover:underline cursor-pointer">
                                        Lihat Semua ➔
                                    </Typography>
                                </Link>
                            </div>
                            <ProductCarousel>
                                {bestProduct.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        user={user}
                                        id={product.id}
                                        image={product.image}
                                        name={product.product_name}
                                        price={parseFloat(product.price).toFixed(2)}
                                        promo_price={product.promo_price}
                                        promo_start_date={product.promo_start_date}
                                        promo_end_date={product.promo_end_date}
                                        category={product.category}
                                    />
                                ))}
                            </ProductCarousel>
                        </div>
                    )}


                    {/* Active Category Sections (Hides Empty Categories per Screenshot 4 instruction) */}
                    {activeCategories.map((cat) => {
                        const catProducts = cat.products || [];
                        return (
                            <div key={cat.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden p-4 space-y-4">
                                {/* Category Banner (If uploaded by Admin) */}
                                {cat.banner_image && (
                                    <div className="w-full h-48 sm:h-64 rounded-xl overflow-hidden shadow-sm relative group">
                                        <img
                                            src={`/${cat.banner_image}`}
                                            alt={cat.category_name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                )}

                                <div className="w-full flex flex-row justify-between items-center px-2">
                                    <div className="flex items-center gap-2">
                                        {cat.icon && (
                                            <img src={`/${cat.icon}`} alt={cat.category_name} className="w-6 h-6 object-contain" />
                                        )}
                                        <Typography className="text-gray-900 font-extrabold text-xl mobile:text-base">
                                            {cat.category_name}
                                        </Typography>
                                    </div>
                                    <Link href={`/product/search?category_id=${cat.id}`}>
                                        <Typography className="text-primary font-bold text-sm hover:underline cursor-pointer">
                                            Lihat Semua ➔
                                        </Typography>
                                    </Link>
                                </div>

                                {catProducts.length > 0 && (
                                    <ProductCarousel>
                                        {catProducts.map((product) => (
                                            <ProductCard
                                                key={product.id}
                                                user={user}
                                                id={product.id}
                                                image={product.image}
                                                name={product.product_name}
                                                price={parseFloat(product.price).toFixed(2)}
                                                promo_price={product.promo_price}
                                                promo_start_date={product.promo_start_date}
                                                promo_end_date={product.promo_end_date}
                                                category={cat}
                                            />
                                        ))}
                                    </ProductCarousel>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
            {/* Footer */}
            <Footer />
            <ToastContainer />
        </Guest>
    );
}
