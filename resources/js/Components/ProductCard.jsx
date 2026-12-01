import React, { useState } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    CardFooter,
    Typography,
    Button,
} from "@material-tailwind/react";
import { Link, router } from "@inertiajs/react";
import LoginModal from "./LoginModal";

export default function ProductCard({
    name,
    price,
    isDiscount,
    image,
    id = 1,
    user,
    promo_price,
    promo_start_date,
    promo_end_date,
    category,
}) {
    const parsedPrice = parseFloat(price) || 0;
    const parsedPromoPrice = parseFloat(promo_price) || 0;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let isFuture = false;
    if (promo_start_date) {
        const [sYear, sMonth, sDay] = String(promo_start_date).split('T')[0].split('-').map(Number);
        const startDate = new Date(sYear, sMonth - 1, sDay);
        if (today < startDate) {
            isFuture = true;
        }
    }

    let isExpired = false;
    if (promo_end_date) {
        const [eYear, eMonth, eDay] = String(promo_end_date).split('T')[0].split('-').map(Number);
        const endDate = new Date(eYear, eMonth - 1, eDay);
        if (today > endDate) {
            isExpired = true;
        }
    }

    const promoActive = parsedPromoPrice > 0 && parsedPromoPrice < parsedPrice && !isFuture && !isExpired;
    const promoExpired = isExpired;

    const discountPercentage = promoActive && parsedPrice > 0 
        ? Math.round(((parsedPrice - parsedPromoPrice) / parsedPrice) * 100) 
        : 0;

    const formattedPrice = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(price);

    const formattedPromoPrice = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(promo_price);

    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen((cur) => !cur);

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setLoading(true);
        if (user) {
            router.post(
                route("cart.add"),
                {
                    user_id: user.id,
                    product_id: id,
                    quantity: 1,
                },
                {
                    onFinish: () => setLoading(false),
                }
            );
        } else {
            handleOpen();
            setLoading(false);
        }
    };

    return (
        <>
            <div className="w-44 sm:w-48 mx-1.5 my-2">
                <Card className="h-full flex flex-col justify-between border border-gray-200 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group bg-white relative">
                    {/* Badge Discount / Low Price on top right */}
                    {promoActive && (
                        <div className="absolute top-2 right-2 z-10 bg-amber-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-br-lg rounded-tl-lg shadow-md flex items-center gap-0.5">
                            <span>LOW PRICE</span>
                        </div>
                    )}

                    <Link href={route("product.view", { id })} className="block flex-1">
                        {/* Image Container */}
                        <CardHeader shadow={false} floated={false} className="h-44 p-2 bg-gray-50 flex items-center justify-center m-0 rounded-none relative">
                            <img
                                src={image}
                                alt={name}
                                className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "/products/default.jpg";
                                }}
                            />
                        </CardHeader>

                        {/* Card Body */}
                        <CardBody className="p-3 flex-1 flex flex-col justify-between">
                            <div>
                                {/* Product Title */}
                                <Typography
                                    color="blue-gray"
                                    className="font-bold text-xs text-left h-8 overflow-hidden text-ellipsis line-clamp-2 text-gray-800 leading-tight mb-2"
                                >
                                    {name}
                                </Typography>

                                {/* Prices & Discount (Matching Reference Image 2) */}
                                {promoActive ? (
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1">
                                            <span className="font-extrabold text-sm text-red-600">
                                                {formattedPromoPrice}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px]">
                                            <span className="line-through text-gray-400">
                                                {formattedPrice}
                                            </span>
                                            {discountPercentage > 0 && (
                                                <span className="text-red-500 font-bold bg-red-50 px-1 py-0.2 rounded">
                                                    {discountPercentage}%
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="font-extrabold text-sm text-gray-900">
                                        {formattedPrice}
                                    </div>
                                )}
                            </div>

                            {/* Category Badge & Sales Estimate */}
                            <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
                                {category && (
                                    <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded text-[9px] text-gray-600 font-medium truncate max-w-[100px]">
                                        {category.icon ? (
                                            <img
                                                src={category.icon.startsWith('http') ? category.icon : `/${category.icon}`}
                                                alt={category.category_name}
                                                className="w-3 h-3 object-contain shrink-0"
                                            />
                                        ) : (
                                            <i className="fa-solid fa-tag text-[8px] text-gray-400" />
                                        )}
                                        <span className="truncate">{category.category_name}</span>
                                    </div>
                                )}
                                <span className="text-[9px] text-gray-400 font-sans">
                                    900+ terjual
                                </span>
                            </div>
                        </CardBody>
                    </Link>

                    {/* Card Footer with compact + button */}
                    <CardFooter className="p-3 pt-0 flex justify-between items-center bg-white border-t border-gray-50">
                        <Button
                            ripple={false}
                            fullWidth
                            size="sm"
                            className={`rounded-xl text-xs py-2 flex items-center justify-center gap-1 font-bold ${
                                promoExpired 
                                    ? "bg-gray-200 text-gray-500 cursor-not-allowed" 
                                    : "bg-primary hover:bg-primary/95 text-white shadow-sm"
                            }`}
                            onClick={promoExpired ? undefined : handleClick}
                            disabled={loading || promoExpired}
                        >
                            <i className="fa-solid fa-plus text-xs" />
                            <span>{loading ? "..." : "Keranjang"}</span>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
            <LoginModal handleOpen={handleOpen} open={open} />
        </>
    );
}
