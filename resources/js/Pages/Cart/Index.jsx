import CustomCartCard from "@/Components/CustomCartCard";
import Footer from "@/Components/Footer";
import Guest from "@/Layouts/Guest";
import { usePage, router } from "@inertiajs/react";
import { Button, Typography, Card, CardBody, Input } from "@material-tailwind/react";
import React, { useState, useEffect, useRef } from "react";

// Leaflet map component (lazy loaded)
function PinpointMap({ lat, lng, onPositionChange }) {
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const mapContainerRef = useRef(null);
    const [leafletReady, setLeafletReady] = useState(false);

    useEffect(() => {
        let L;
        const loadLeaflet = async () => {
            try {
                L = (await import("leaflet")).default;
                await import("leaflet/dist/leaflet.css");

                // Fix default icon issue
                delete L.Icon.Default.prototype._getIconUrl;
                L.Icon.Default.mergeOptions({
                    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
                    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
                    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
                });

                if (mapContainerRef.current && !mapRef.current) {
                    const map = L.map(mapContainerRef.current).setView([lat, lng], 15);
                    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                        attribution: '&copy; OpenStreetMap contributors',
                    }).addTo(map);

                    const marker = L.marker([lat, lng], { draggable: true }).addTo(map);
                    marker.on("dragend", (e) => {
                        const pos = e.target.getLatLng();
                        onPositionChange(pos.lat, pos.lng);
                    });

                    map.on("click", (e) => {
                        marker.setLatLng(e.latlng);
                        onPositionChange(e.latlng.lat, e.latlng.lng);
                    });

                    mapRef.current = map;
                    markerRef.current = marker;
                    setLeafletReady(true);
                }
            } catch (err) {
                console.error("Leaflet load error:", err);
            }
        };

        loadLeaflet();

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // Update marker if lat/lng change externally
    useEffect(() => {
        if (markerRef.current && leafletReady) {
            markerRef.current.setLatLng([lat, lng]);
            if (mapRef.current) {
                mapRef.current.setView([lat, lng], mapRef.current.getZoom());
            }
        }
    }, [lat, lng, leafletReady]);

    return (
        <div
            ref={mapContainerRef}
            style={{ height: "280px", width: "100%", borderRadius: "12px", zIndex: 0 }}
        />
    );
}

export default function Index(props) {
    const { cartItems, cashback_settings } = usePage().props;
    const user = props.auth.user;

    const cashbackSettings = cashback_settings || { min_spend: 2000000, percentage: 1 };

    // Delivery method: 'delivery' (Dikirim) or 'pickup' (Ambil di Toko)
    const [deliveryMethod, setDeliveryMethod] = useState("delivery");

    // Structured address fields
    const [alamatRumah, setAlamatRumah] = useState("");
    const [noRumah, setNoRumah] = useState("");
    const [noTelpon, setNoTelpon] = useState(user?.phone || "");
    const [contactPerson, setContactPerson] = useState(user?.name || "");
    const [mapLat, setMapLat] = useState(3.5952); // Default: Medan
    const [mapLng, setMapLng] = useState(98.6722);

    const [usePoints, setUsePoints] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const userPoints = parseFloat(user?.cashback_points || 0);

    // Calculate active promo or normal price for a product
    const getProductPrice = (product) => {
        const hasPromo = product.promo_price && parseFloat(product.promo_price) > 0 && product.promo_start_date && product.promo_end_date;
        const now = new Date();
        const startDate = new Date(product.promo_start_date);
        const endDate = new Date(product.promo_end_date);
        endDate.setHours(23, 59, 59, 999);
        
        if (hasPromo && now >= startDate && now <= endDate) {
            return parseFloat(product.promo_price);
        }
        return parseFloat(product.price);
    };

    // Calculate total price of cart
    const calculateTotal = () => {
        return cartItems.reduce((acc, item) => {
            const price = getProductPrice(item.product);
            return acc + price * item.quantity;
        }, 0);
    };

    const cartTotal = calculateTotal();
    const isCashbackEligible = cartTotal >= cashbackSettings.min_spend;
    const cashbackEarned = isCashbackEligible ? Math.round(cartTotal * (cashbackSettings.percentage / 100)) : 0;
    const pointsDeducted = usePoints ? Math.min(userPoints, cartTotal) : 0;
    const finalPayable = Math.max(0, cartTotal - pointsDeducted);

    const formatRp = (amount) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const handleMapPositionChange = (lat, lng) => {
        setMapLat(lat);
        setMapLng(lng);
    };

    const handleCheckout = (e) => {
        e.preventDefault();
        
        let fullAddress = "";
        if (deliveryMethod === "pickup") {
            fullAddress = "Metode: Ambil Sendiri di Toko Batam Teknik";
        } else {
            if (!alamatRumah.trim()) {
                alert("Harap isi alamat rumah terlebih dahulu!");
                return;
            }
            if (!contactPerson.trim()) {
                alert("Harap isi nama contact person!");
                return;
            }
            if (!noTelpon.trim()) {
                alert("Harap isi nomor telepon!");
                return;
            }

            fullAddress = [
                `Metode: Dikirim ke Alamat`,
                `Alamat: ${alamatRumah}`,
                noRumah ? `No. Rumah: ${noRumah}` : null,
                `No. Telp: ${noTelpon}`,
                `Contact Person: ${contactPerson}`,
                `Koordinat: ${mapLat.toFixed(6)}, ${mapLng.toFixed(6)}`,
                `Maps: https://www.google.com/maps?q=${mapLat.toFixed(6)},${mapLng.toFixed(6)}`,
            ].filter(Boolean).join("\n");
        }

        setSubmitting(true);
        router.post(route("cart.checkout"), {
            delivery_method: deliveryMethod,
            shipping_address: fullAddress,
            use_points: usePoints,
            points_to_use: pointsDeducted,
        }, {
            onFinish: () => setSubmitting(false)
        });
    };

    return (
        <Guest auth={props.auth.user} title={"Keranjang Belanja"}>
            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <Typography className="text-3xl font-extrabold text-gray-900 mb-6">
                    Keranjang Belanja Anda
                </Typography>

                {cartItems.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-md">
                        <i className="fas fa-shopping-cart text-5xl text-gray-300 mb-4" />
                        <Typography className="text-2xl font-bold text-gray-500 mb-4">
                            Tidak Ada Barang di Keranjang
                        </Typography>
                        <Button
                            className="bg-primary text-white px-6 py-3 font-semibold rounded-xl"
                            onClick={() => router.visit(route("home.index"))}
                        >
                            Mulai Belanja
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Cashback Banner */}
                        <div className={`p-4 rounded-2xl border shadow-sm flex items-center justify-between transition-all duration-300 ${
                            isCashbackEligible 
                                ? "bg-gradient-to-r from-amber-500/10 via-yellow-400/10 to-amber-500/10 border-amber-300 text-amber-900" 
                                : "bg-blue-50/70 border-blue-200 text-blue-900"
                        }`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-md ${
                                    isCashbackEligible ? "bg-gradient-to-tr from-amber-500 to-yellow-400 text-white" : "bg-blue-500 text-white"
                                }`}>
                                    <i className="fa-solid fa-coins" />
                                </div>
                                <div>
                                    <Typography className="font-extrabold text-base">
                                        {isCashbackEligible ? (
                                            <>🎉 Anda Mendapatkan Cashback {cashbackSettings.percentage}% (+{formatRp(cashbackEarned)} Poin)!</>
                                        ) : (
                                            <>🎁 Promo Cashback {cashbackSettings.percentage}% Poin Belanja!</>
                                        )}
                                    </Typography>
                                    <Typography className="text-xs text-gray-600">
                                        {isCashbackEligible ? (
                                            <>Total belanjaan Anda telah memenuhi syarat minimal belanja {formatRp(cashbackSettings.min_spend)}.</>
                                        ) : (
                                            <>Belanja min. {formatRp(cashbackSettings.min_spend)} untuk dapatkan Cashback Poin. (Kurang {formatRp(cashbackSettings.min_spend - cartTotal)} lagi)</>
                                        )}
                                    </Typography>
                                </div>
                            </div>

                            {isCashbackEligible && (
                                <span className="bg-amber-500 text-white text-xs font-black px-3 py-1.5 rounded-full shadow">
                                    +{formatRp(cashbackEarned)} Poin
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-3 tablet:grid-cols-1 gap-8 items-start">
                            {/* Cart items list */}
                            <div className="col-span-2 space-y-4">
                                {cartItems.map((cart) => {
                                    const currentPrice = getProductPrice(cart.product);
                                    return (
                                        <CustomCartCard
                                            key={cart.id}
                                            imageUrl={cart.product.image_url}
                                            price={currentPrice}
                                            productName={cart.product.product_name}
                                            stockQty={cart.product.quantity}
                                            productToBuyQty={cart.quantity}
                                            cartId={cart.id}
                                        />
                                    );
                                })}
                            </div>

                            {/* Checkout details Card */}
                            <div className="col-span-1">
                                <Card className="shadow-xl rounded-2xl border border-gray-100 sticky top-6">
                                    <CardBody className="p-6">
                                        <Typography variant="h5" className="text-gray-900 font-bold mb-4">
                                            Ringkasan Belanja
                                        </Typography>
                                        
                                        <div className="space-y-3 mb-6">
                                            <div className="flex justify-between text-sm text-gray-600">
                                                <span>Total Produk</span>
                                                <span>{cartItems.reduce((acc, item) => acc + item.quantity, 0)} Barang</span>
                                            </div>
                                            <div className="flex justify-between text-sm text-gray-600">
                                                <span>Subtotal</span>
                                                <span className="font-semibold text-gray-900">{formatRp(cartTotal)}</span>
                                            </div>

                                            {/* Cashback Points Redemption Toggle */}
                                            {userPoints > 0 && (
                                                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-3 rounded-xl border border-amber-200 mt-2">
                                                    <div className="flex items-center justify-between">
                                                        <label htmlFor="use-points" className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-900">
                                                            <input
                                                                type="checkbox"
                                                                id="use-points"
                                                                checked={usePoints}
                                                                onChange={(e) => setUsePoints(e.target.checked)}
                                                                className="rounded text-amber-600 focus:ring-amber-500 h-4 w-4"
                                                            />
                                                            <span>Gunakan Poin Cashback</span>
                                                        </label>
                                                        <span className="text-xs font-extrabold text-amber-700">
                                                            {formatRp(userPoints)} Poin
                                                        </span>
                                                    </div>
                                                    {usePoints && (
                                                        <p className="text-[11px] text-amber-700 mt-1 pl-6">
                                                            Potongan {formatRp(pointsDeducted)} digunakan untuk belanja ini.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {usePoints && pointsDeducted > 0 && (
                                                <div className="flex justify-between text-sm text-amber-700 font-semibold">
                                                    <span>Diskon Poin Cashback</span>
                                                    <span>-{formatRp(pointsDeducted)}</span>
                                                </div>
                                            )}

                                            {isCashbackEligible && (
                                                <div className="flex justify-between text-xs text-emerald-600 font-bold bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                                                    <span>Estimasi Poin Diperoleh</span>
                                                    <span>+{formatRp(cashbackEarned)} Poin</span>
                                                </div>
                                            )}

                                            <hr className="border-gray-150" />
                                            <div className="flex justify-between items-center font-bold text-lg text-gray-900">
                                                <span>Total Bayar</span>
                                                <span className="text-primary">{formatRp(finalPayable)}</span>
                                            </div>
                                        </div>

                                        <form onSubmit={handleCheckout} className="space-y-4">
                                            {/* Delivery Option Selector */}
                                            <div>
                                                <Typography variant="h6" className="text-gray-800 text-sm font-bold mb-3">
                                                    🚚 Pilih Metode Pengiriman
                                                </Typography>
                                                <div className="grid grid-cols-2 gap-2 mb-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeliveryMethod("delivery")}
                                                        className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                                                            deliveryMethod === "delivery"
                                                                ? "border-primary bg-primary/10 text-primary shadow-sm"
                                                                : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                                                        }`}
                                                    >
                                                        <i className="fa-solid fa-truck text-base" />
                                                        <span>Dikirim ke Alamat</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setDeliveryMethod("pickup")}
                                                        className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                                                            deliveryMethod === "pickup"
                                                                ? "border-primary bg-primary/10 text-primary shadow-sm"
                                                                : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                                                        }`}
                                                    >
                                                        <i className="fa-solid fa-store text-base" />
                                                        <span>Ambil di Toko</span>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Show delivery address fields if delivery method is 'delivery' */}
                                            {deliveryMethod === "delivery" ? (
                                                <div>
                                                    <Typography variant="h6" className="text-gray-800 text-xs font-bold mb-3">
                                                        📍 Detail Alamat Pengiriman
                                                    </Typography>
                                                    
                                                    <div className="space-y-3">
                                                        {/* Alamat Rumah */}
                                                        <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                                Alamat Rumah <span className="text-red-500">*</span>
                                                            </label>
                                                            <textarea
                                                                placeholder="Jalan, Gang, Komplek, RT/RW..."
                                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none"
                                                                value={alamatRumah}
                                                                onChange={(e) => setAlamatRumah(e.target.value)}
                                                                rows={2}
                                                                required={deliveryMethod === "delivery"}
                                                            />
                                                        </div>

                                                        {/* No Rumah */}
                                                        <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                                No. Rumah
                                                            </label>
                                                            <input
                                                                type="text"
                                                                placeholder="Contoh: No. 12A"
                                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                                                value={noRumah}
                                                                onChange={(e) => setNoRumah(e.target.value)}
                                                            />
                                                        </div>

                                                        {/* No Telpon */}
                                                        <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                                No. Telepon <span className="text-red-500">*</span>
                                                            </label>
                                                            <input
                                                                type="tel"
                                                                placeholder="08xxxxxxxxxx"
                                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                                                value={noTelpon}
                                                                onChange={(e) => setNoTelpon(e.target.value)}
                                                                required={deliveryMethod === "delivery"}
                                                            />
                                                        </div>

                                                        {/* Contact Person */}
                                                        <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                                Contact Person <span className="text-red-500">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                placeholder="Nama penerima"
                                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                                                value={contactPerson}
                                                                onChange={(e) => setContactPerson(e.target.value)}
                                                                required={deliveryMethod === "delivery"}
                                                            />
                                                        </div>

                                                        {/* Pinpoint Map */}
                                                        <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                                📌 Pinpoint Lokasi di Map
                                                            </label>
                                                            <p className="text-[10px] text-gray-500 mb-2">
                                                                Klik pada peta atau geser pin untuk menentukan lokasi pengiriman.
                                                            </p>
                                                            <PinpointMap
                                                                lat={mapLat}
                                                                lng={mapLng}
                                                                onPositionChange={handleMapPositionChange}
                                                            />
                                                            <p className="text-[10px] text-gray-400 mt-1">
                                                                Koordinat: {mapLat.toFixed(6)}, {mapLng.toFixed(6)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-xs text-blue-900 space-y-1">
                                                    <p className="font-bold flex items-center gap-1 text-sm">
                                                        <i className="fa-solid fa-store" /> Lokasi Pengambilan Toko:
                                                    </p>
                                                    <p className="font-semibold text-gray-900">Batam Teknik</p>
                                                    <p className="text-gray-600">Pesanan dapat diambil langsung di kasir Batam Teknik setelah konfirmasi pembayaran.</p>
                                                </div>
                                            )}

                                            <Button
                                                fullWidth
                                                type="submit"
                                                className="bg-primary hover:bg-primary/95 text-white font-bold py-3.5 text-sm rounded-xl mt-4"
                                                disabled={submitting}
                                                loading={submitting}
                                            >
                                                Checkout Sekarang
                                            </Button>
                                        </form>
                                    </CardBody>
                                </Card>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </Guest>
    );
}
