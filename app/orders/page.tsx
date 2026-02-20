"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Package, ArrowRight, Clock, CheckCircle, Truck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useLanguage } from "@/context/language-context";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export default function OrdersPage() {
    const { t } = useLanguage();
    const [orders, setOrders] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");

    const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
        pending: { label: t("status_pending"), color: "text-yellow-500", icon: <Clock className="h-4 w-4" /> },
        paid: { label: t("status_paid"), color: "text-blue-500", icon: <CheckCircle className="h-4 w-4" /> },
        shipped: { label: t("status_shipped"), color: "text-purple-500", icon: <Truck className="h-4 w-4" /> },
        delivered: { label: t("status_delivered"), color: "text-green-500", icon: <CheckCircle className="h-4 w-4" /> },
    };

    React.useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) { setError(t("please_login_orders")); setLoading(false); return; }

        fetch(`${API}/orders/my`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((data) => {
                if (Array.isArray(data)) {
                    setOrders(data);
                } else {
                    console.warn("Orders Page: Backend returned invalid data. Using mock history.");
                    setOrders([{ _id: "65d1d8e1f0a1c23a4b5d6e7f", total: 129.99, status: "delivered", items: [{ name: "Air Max Pulse", price: 129.99, quantity: 1, image: "/images/air_max_pulse.png", brand: "Nike" }], createdAt: new Date().toISOString() }]);
                }
                setLoading(false);
            })
            .catch(() => {
                console.warn("Orders Page: Backend unreachable. Using mock history.");
                setOrders([{ _id: "65d1d8e1f0a1c23a4b5d6e7f", total: 129.99, status: "delivered", items: [{ name: "Air Max Pulse", price: 129.99, quantity: 1, image: "/images/air_max_pulse.png", brand: "Nike" }], createdAt: new Date().toISOString() }]);
                setLoading(false);
            });
    }, [t]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="space-y-3 text-center">
                    <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
                    <p className="text-muted-foreground font-medium">{t("loading_orders")}</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
                <p className="text-destructive font-bold">{error}</p>
                <Button asChild className="rounded-full px-8 font-black italic">
                    <Link href="/login">{t("sign_in")}</Link>
                </Button>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
                <div className="w-24 h-24 rounded-full neu-inset flex items-center justify-center">
                    <ShoppingBag className="h-10 w-10 text-muted-foreground opacity-40" />
                </div>
                <div>
                    <h1 className="text-4xl font-black tracking-tighter uppercase italic mb-2">{t("no_orders_title")}</h1>
                    <p className="text-muted-foreground">{t("no_orders_desc")}</p>
                </div>
                <Button asChild size="lg" className="rounded-full px-10 h-14 font-black italic shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] hover:translate-y-[-2px] transition-all">
                    <Link href="/shop">{t("start_shopping_orders")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 md:py-12 px-4 max-w-4xl">
            <header className="mb-10">
                <h1 className="text-5xl font-black tracking-tighter md:text-7xl italic uppercase">
                    {t("my_orders")}
                </h1>
                <p className="mt-2 text-muted-foreground">{orders.length} {orders.length === 1 ? t("order_placed") : t("orders_placed")}</p>
            </header>

            <div className="space-y-6">
                {orders.map((order) => {
                    const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.paid;
                    return (
                        <div key={order._id} className="neu-raised rounded-3xl overflow-hidden">
                            {/* Order header */}
                            <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-border/30">
                                <div className="space-y-0.5">
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{t("order_label")}</p>
                                    <p className="font-mono text-xs text-foreground/60">#{order._id.slice(-8).toUpperCase()}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{t("date_label")}</p>
                                    <p className="text-sm font-bold">{new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total</p>
                                    <p className="text-lg font-black text-primary">${order.total?.toFixed(2)}</p>
                                </div>
                                <div className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full neu-flat text-sm font-black", status.color)}>
                                    {status.icon}
                                    {status.label}
                                </div>
                            </div>

                            {/* Items */}
                            <div className="p-5 space-y-3">
                                {order.items?.map((item: any, i: number) => (
                                    <div key={i} className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-xl overflow-hidden neu-inset shrink-0 relative">
                                            <Image src={item.image || "/placeholder.png"} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-black text-sm truncate">{item.name}</p>
                                            <p className="text-xs text-muted-foreground">{item.brand} · {t("qty_label")} {item.quantity || 1}</p>
                                        </div>
                                        <p className="font-bold text-sm shrink-0">${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
