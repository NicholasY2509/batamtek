import React from "react";
import Guest from "@/Layouts/Guest";
import Footer from "@/Components/Footer";
import { Card, CardBody, Typography, Button } from "@material-tailwind/react";
import { Head, router } from "@inertiajs/react";

export default function Index({ auth, notifications }) {
    const handleMarkAsRead = (id) => {
        router.post(route("user.notifications.read", { notification: id }), {}, {
            preserveScroll: true
        });
    };

    return (
        <Guest auth={auth.user} title="Notifikasi">
            <Head title="Kotak Masuk Notifikasi" />

            <div className="py-12 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <Typography className="text-3xl font-extrabold text-gray-900 mb-8">
                    Notifikasi Saya
                </Typography>

                {notifications.length === 0 ? (
                    <Card className="shadow-md text-center py-16">
                        <CardBody>
                            <i className="fas fa-bell-slash text-5xl text-gray-300 mb-4" />
                            <Typography variant="h5" className="text-gray-500 font-bold">
                                Kotak masuk Anda bersih!
                            </Typography>
                            <Typography className="text-gray-400 mt-1">
                                Belum ada pemberitahuan atau pesan dari supermarket saat ini.
                            </Typography>
                        </CardBody>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {notifications.map((notif) => (
                            <Card
                                key={notif.id}
                                className={`shadow-sm rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 ${
                                    notif.is_read
                                        ? "bg-white opacity-85"
                                        : "bg-blue-50/40 border-blue-100/70 shadow-md"
                                }`}
                            >
                                <CardBody className="p-5 flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            {!notif.is_read && (
                                                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                                            )}
                                            <Typography className="text-xs text-gray-500 font-semibold font-sans">
                                                {new Date(notif.created_at).toLocaleDateString("id-ID", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </Typography>
                                        </div>
                                        <Typography className={`text-sm text-gray-800 leading-relaxed ${!notif.is_read ? 'font-bold' : ''}`}>
                                            {notif.message}
                                        </Typography>
                                    </div>

                                    {!notif.is_read && (
                                        <Button
                                            size="sm"
                                            variant="outlined"
                                            className="border-primary text-primary hover:bg-primary/5 py-1 px-3 text-[10px] font-bold rounded-lg flex-shrink-0"
                                            onClick={() => handleMarkAsRead(notif.id)}
                                        >
                                            Tandai Dibaca
                                        </Button>
                                    )}
                                </CardBody>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </Guest>
    );
}
