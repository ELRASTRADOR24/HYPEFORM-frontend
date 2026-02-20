"use client";

import React from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "@/components/CheckoutForm";
import SimulatedCheckout from "@/components/SimulatedCheckout";
import { useCart } from "@/context/cart-context";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { useLanguage } from "@/context/language-context";

// Make sure to call loadStripe outside of a component’s render to avoid
// recreating the Stripe object on every render.
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function CheckoutPage() {
    const { t } = useLanguage();
    const [clientSecret, setClientSecret] = React.useState("");
    const { totalPrice, subtotal, coupon, items, discount, applyCoupon, removeCoupon } = useCart();

    React.useEffect(() => {
        // Create PaymentIntent as soon as the page loads
        // We pass a default amount if cart is empty, mainly for testing dev flow
        const amount = totalPrice > 0 ? totalPrice : 100; // Default $100 if empty
        const couponCode = coupon?.code;

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

        fetch(`${apiUrl}/api/create-payment-intent`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items, couponCode }), // Send items for server-side calc
        })
            .then((res) => res.json())
            .then((data) => setClientSecret(data.clientSecret || "pi_mock_secret_for_ui_only"))
            .catch(() => {
                console.warn("⚠️ Checkout Page: Backend payment intent failed, using mock secret for UI testing.");
                setClientSecret("pi_mock_test_secret");
            });
    }, [totalPrice, items, coupon]);

    const appearance = {
        theme: 'stripe' as const,
        variables: {
            colorPrimary: '#6c63ff',
            colorBackground: '#e0e5ec',
            colorText: '#2d3748',
        },
    };
    const options = {
        clientSecret,
        appearance,
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md">
                <Link href="/cart" className="flex items-center text-muted-foreground hover:text-foreground mb-8 text-sm group">
                    <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" /> {t("back_to_shop")}
                </Link>

                <div className="neu-raised rounded-3xl p-8 mb-8">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-black tracking-tight mb-2 uppercase italic">{t("secure_checkout")}</h1>
                        <p className="text-muted-foreground mb-4">{t("complete_purchase")}</p>

                        <div className="bg-background/50 rounded-2xl p-4 mb-4 text-sm">
                            <div className="flex justify-between mb-2"><span>{t("subtotal")}:</span> <span>${(subtotal).toFixed(2)}</span></div>
                            {discount > 0 && (
                                <div className="flex justify-between mb-2 text-green-500 font-bold">
                                    <span>Discount ({coupon?.code}):</span>
                                    <span>-${discount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-black text-lg border-t pt-2 mt-2"><span>{t("total")}:</span> <span>${totalPrice.toFixed(2)}</span></div>
                        </div>

                        {/* Coupon Input */}
                        {!coupon ? (
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                const res = await applyCoupon((e.target as any).coupon.value);
                                if (!res.success) alert(res.message);
                            }} className="flex gap-2">
                                <input name="coupon" placeholder={t("discount_code")} className="neu-input flex-1 px-4 py-2 rounded-xl text-sm" />
                                <button type="submit" className="neu-btn px-4 py-2 text-xs font-bold uppercase rounded-xl">{t("apply")}</button>
                            </form>
                        ) : (
                            <div className="flex items-center justify-between bg-green-500/10 text-green-600 px-4 py-2 rounded-xl text-xs font-bold">
                                <span>{t("discount_code")} {coupon?.code} {t("code_applied")}</span>
                                <button onClick={removeCoupon} className="hover:text-red-500">{t("remove") || "Remove"}</button>
                            </div>
                        )}
                    </div>

                    {clientSecret && (
                        clientSecret.includes("mock") || clientSecret.includes("test") ? (
                            <SimulatedCheckout />
                        ) : (
                            <Elements options={options} stripe={stripePromise}>
                                <CheckoutForm />
                            </Elements>
                        )
                    )}

                    {!clientSecret && (
                        <div className="flex justify-center p-8">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                        </div>
                    )}
                </div>

                <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" /> {t("test_mode")}
                </p>
            </div>
        </div>
    );
}
