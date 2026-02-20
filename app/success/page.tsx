"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Package, Sparkles, ArrowRight } from "lucide-react";
import { useCart } from "@/context/cart-context";

export default function SuccessPage() {
    const { items, totalPrice, clearCart } = useCart();
    const [show, setShow] = React.useState(false);
    const ranRef = React.useRef(false);

    React.useEffect(() => {
        // Clear cart immediately on mount
        clearCart();

        const t = setTimeout(() => setShow(true), 100);

        // Save order if not already saved
        if (!ranRef.current && items.length > 0) {
            ranRef.current = true;
            const token = localStorage.getItem("token");
            if (token) {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                fetch(`${apiUrl}/api/orders`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        items,
                        total: totalPrice,
                        stripePaymentIntentId: "pi_placeholder" // In real app, get from URL query param
                    })
                }).then(() => {
                    clearCart();
                }).catch(console.error);
            } else {
                clearCart();
            }
        }
        return () => clearTimeout(t);
    }, [items, totalPrice, clearCart]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background blobs */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-2000" />

            <div
                className={`relative z-10 max-w-md w-full neu-raised rounded-3xl p-10 text-center transition-all duration-700 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                    }`}
            >
                {/* Animated check icon */}
                <div className="flex justify-center mb-8">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-green-500/10 neu-inset flex items-center justify-center">
                            <CheckCircle2 className="w-12 h-12 text-green-500" />
                        </div>
                        {/* Sparkle rings */}
                        <div className="absolute -inset-2 rounded-full border-2 border-green-500/20 animate-ping" />
                        <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-primary animate-pulse" />
                    </div>
                </div>

                <div className="space-y-3 mb-8">
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-green-500">Order Confirmed</p>
                    <h1 className="text-4xl font-black tracking-tighter leading-none">
                        YOUR DROP<br />
                        <span className="text-gradient">IS SECURED.</span>
                    </h1>
                    <p className="text-muted-foreground text-base leading-relaxed">
                        Your order has been placed successfully. Get ready to step into the future.
                    </p>
                </div>

                {/* Order status steps */}
                <div className="neu-inset rounded-2xl p-5 mb-8 text-left space-y-3">
                    {[
                        { icon: CheckCircle2, label: "Order Placed", done: true },
                        { icon: Package, label: "Processing & Packing", done: false },
                    ].map(({ icon: Icon, label, done }) => (
                        <div key={label} className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-green-500/20 text-green-500" : "bg-muted text-muted-foreground"}`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <span className={`text-sm font-bold ${done ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
                            {done && <span className="ml-auto text-xs text-green-500 font-bold uppercase">Done</span>}
                        </div>
                    ))}
                </div>

                <Button asChild size="lg" className="w-full rounded-2xl h-14 text-base font-black italic tracking-tighter shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] hover:translate-y-[-2px] active:translate-y-[1px] transition-all">
                    <Link href="/shop" className="flex items-center justify-center gap-2">
                        Keep Shopping <ArrowRight className="h-5 w-5" />
                    </Link>
                </Button>
            </div>
        </div>
    );
}
