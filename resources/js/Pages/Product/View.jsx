import Footer from "@/Components/Footer";
import LoginModal from "@/Components/LoginModal";
import ProductCard from "@/Components/ProductCard";
import ProductCarousel from "@/Components/ProductCarousel";
import Guest from "@/Layouts/Guest";
import { Link, router, usePage } from "@inertiajs/react";
import { Button, Typography } from "@material-tailwind/react";
import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function View(props) {
    const { productData, recentProduct, flash } = usePage().props;
    const [counter, setCounter] = useState(1);
    const maxQuantity = productData.quantity;
    const incrementCounter = () => {
        if (counter < maxQuantity) {
            setCounter(counter + 1);
        }
    };

    if (flash.message) {
        toast.success(flash.message);
    }

    const decrementCounter = () => {
        if (counter > 1) {
            setCounter(counter - 1);
        }
    };

    const productId = productData.id;
    console.log(productId);

    // router.post(`/cart/add`, {
    //     product_id: productId,
    //     quantity: newCounter,
    // });

    // const incrementCounter = () => {
    //     setCounter((prevCounter) => {
    //         const newCounter =
    //             prevCounter < maxQuantity ? prevCounter + 1 : prevCounter;
    //         // console.log(cartId + ":" + newCounter);
    //         // router.post(`/cart/${cartId}/update`, {
    //         //     quantity: newCounter,
    //         // });
    //         return newCounter;
    //     });
    // };

    // const decrementCounter = () => {
    //     setCounter((prevCounter) => {
    //         const newCounter = prevCounter > 1 ? prevCounter - 1 : prevCounter;
    //         // console.log(cartId + ":" + newCounter);
    //         // router.post(`/cart/${cartId}/update`, {
    //         //     quantity: newCounter,
    //         // });
    //         return newCounter;
    //     });
    // };

    const [loading, setLoading] = useState(false); // Add loading state

    const handleClick = (e) => {
        e.preventDefault(); // Prevent the default link behavior
        setLoading(true); // Start loading
        if (props.auth.user) {
            setTimeout(() => {
                router.post(route("cart.add"), {
                    user_id: props.auth.user.id,
                    product_id: productId,
                    quantity: counter,
                });

                setLoading(false);
            }, 2000);
        } else {
            handleOpen();
            setLoading(false);
        }
    };

    const parsedPrice = parseFloat(productData.price) || 0;
    const parsedPromoPrice = parseFloat(productData.promo_price) || 0;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let isFuture = false;
    if (productData.promo_start_date) {
        const [sYear, sMonth, sDay] = String(productData.promo_start_date).split('T')[0].split('-').map(Number);
        const startDate = new Date(sYear, sMonth - 1, sDay);
        if (today < startDate) {
            isFuture = true;
        }
    }

    let isExpired = false;
    if (productData.promo_end_date) {
        const [eYear, eMonth, eDay] = String(productData.promo_end_date).split('T')[0].split('-').map(Number);
        const endDate = new Date(eYear, eMonth - 1, eDay);
        if (today > endDate) {
            isExpired = true;
        }
    }

    const promoActive = parsedPromoPrice > 0 && parsedPromoPrice < parsedPrice && !isFuture && !isExpired;
    const promoExpired = isExpired;

    const currentPrice = promoActive ? parsedPromoPrice : parsedPrice;

    const TotalformattedPrice = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(currentPrice * counter);

    const formattedPrice = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(productData.price);

    const formattedPromoPrice = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(productData.promo_price);

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen((cur) => !cur);

    return (
        <Guest auth={props.auth.user} title={productData.product_name}>
            {/* <HomeBanner /> */}
            <div className="py-0 tablet:py-0">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className=" overflow-hidden  sm:rounded-lg">
                        <div className="bg-white mt-8 rounded-2xl shadow-xl h-full">
                            <div className="mx-8 py-8  flex flex-row tablet:flex-col gap-8 justify-center items-center">
                                <img
                                    src={productData.image_url}
                                    alt={productData.product_name}
                                    className="object-cover w-80 h-full mobile:w-48  rounded-lg  "
                                />
                                <div className="flex flex-col w-96 h-80 max-w-96 overflow-x-auto max-h-80 scrollbar mobile:h-72 mobile:max-h-72 mobile:max-w-full mobile:w-full  ">
                                    {" "}
                                    <Typography className="text-4xl font-bold mobile:text-2xl">
                                        {productData.product_name}
                                    </Typography>
                                    {promoActive ? (
                                        <div className="flex flex-col gap-0.5 mt-2">
                                            <span className="text-sm line-through text-gray-500">{formattedPrice}</span>
                                            <span className="text-3xl font-bold text-red-500">{formattedPromoPrice}</span>
                                        </div>
                                    ) : (
                                        <Typography className="text-3xl font-bold mt-2 mobile:text-2xl">
                                            {formattedPrice}
                                        </Typography>
                                    )}

                                    {productData.category && (
                                        <div className="flex items-center gap-2 mt-4 bg-gray-50 dark:bg-popover/40 p-2 rounded-lg border border-gray-150 dark:border-gray-800 w-fit">
                                            {productData.category.icon ? (
                                                <img
                                                    src={productData.category.icon.startsWith('http') ? productData.category.icon : `/${productData.category.icon}`}
                                                    alt={productData.category.category_name}
                                                    className="w-6 h-6 object-contain"
                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-[10px] font-bold">
                                                    {productData.category.category_name ? productData.category.category_name.charAt(0) : 'C'}
                                                </div>
                                            )}
                                            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                                Kategori: {productData.category.category_name}
                                            </span>
                                        </div>
                                    )}

                                    <Typography className="text-lg font-regular mt-8 mobile:mt-4 text-justify mobile:text-base ">
                                        {productData.description}
                                    </Typography>
                                </div>

                                <div className="flex flex-col max-w-96 max-h-80 w-96 h-80 mobile:max-w-full mobile:w-full  ">
                                    <div className="flex flex-row items-center justify-between mx-4">
                                        <div className="flex items-center justify-between space-x-2 border-2 border-primary rounded-lg w-48 mobile:w-32">
                                            <Button
                                                onClick={decrementCounter}
                                                className="bg-white  text-primary text-xl  font-bold py-2 px-4 rounded-r shadow-none hover:shadow-none"
                                            >
                                                -
                                            </Button>
                                            <span className="text-lg font-semibold">
                                                {counter}
                                            </span>
                                            <Button
                                                onClick={incrementCounter}
                                                className="bg-white  text-primary text-xl  font-bold py-2 px-4 rounded-r shadow-none hover:shadow-none"
                                            >
                                                +
                                            </Button>
                                        </div>
                                        <Typography className="text-lg font-semibold text-justify mobile:text-base">
                                            Total Stock :{" "}
                                            <span className="text-primary font-extrabold">
                                                {productData.quantity}
                                            </span>
                                        </Typography>
                                    </div>
                                    <div className="flex flex-row items-center justify-between mx-4 mt-8">
                                        Subtotal
                                        <Typography className="text-2xl font-semibold text-justify">
                                            {TotalformattedPrice}
                                        </Typography>
                                    </div>
                                    <Link
                                        href="#"
                                        className="mt-24 tablet:mt-10"
                                    >
                                        <Button
                                            variant="outlined"
                                            ripple={true}
                                            className={`bg-transparent text-white bg-primary font-bold py-3 px-4 rounded-lg mb-4 w-54 w-full tablet:w-full border-primary tablet:mb-[1em] ${
                                                promoExpired ? "bg-gray-300 border-gray-300 cursor-not-allowed text-gray-500" : ""
                                            }`}
                                            onClick={promoExpired ? undefined : handleClick}
                                            disabled={loading || promoExpired}
                                            loading={loading}
                                        >
                                            {promoExpired ? "PROMO HABIS" : "KERANJANG"}
                                        </Button>
                                    </Link>
                                    <Link href="#" className="">
                                        <Button
                                            variant="outlined"
                                            ripple={true}
                                            className={`bg-transparent text-primary bg-white font-bold py-3 px-4 rounded-lg mb-4 w-54 w-full tablet:w-full border-primary tablet:mb-[1em] ${
                                                promoExpired ? "border-gray-300 text-gray-400 cursor-not-allowed" : ""
                                            }`}
                                            disabled={promoExpired}
                                        >
                                            Beli Langsung
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white mt-8 rounded-2xl shadow-xl h-[29rem] tablet:h-[25rem]">
                            <div className="w-full flex flex-row  justify-between items-center">
                                <Typography className="text-primary font-extrabold text-xl mobile:text-base px-6 py-4">
                                    Produk Lainnya
                                </Typography>
                                <Typography className="text-primary font-extrabold text-lg px-6 py-4 cursor-pointer hover:text-primary/65 transition-all duration-300 mobile:text-base">
                                    Lihat Semua
                                </Typography>
                            </div>
                            <ProductCarousel>
                                {recentProduct.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        user={props.auth.user}
                                        id={product.id}
                                        image={product.image_url}
                                        name={product.product_name}
                                        price={parseFloat(
                                            product.price
                                        ).toFixed(2)} // Ensure price is formatted as needed
                                        promo_price={product.promo_price}
                                        promo_start_date={product.promo_start_date}
                                        promo_end_date={product.promo_end_date}
                                        category={product.category}
                                    />
                                ))}
                            </ProductCarousel>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
            <LoginModal handleOpen={handleOpen} open={open} />
            <ToastContainer />
        </Guest>
    );
}
