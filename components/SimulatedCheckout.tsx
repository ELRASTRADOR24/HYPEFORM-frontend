"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { AlertCircle, CreditCard, ShieldCheck } from "lucide-react";

export default function SimulatedCheckout() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const handleSimulatedPayment = () => {
        setIsLoading(true);
        // Simulate network delay
        setTimeout(() => {
            router.push("/success");
        }, 1500);
    };

    return (
        <div className="space-y-8 p-1">
            <div className="neu-inset p-6 rounded-3xl border-none space-y-4">
                <div className="flex items-center gap-3 p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <p className="text-[10px] font-black uppercase tracking-tight text-amber-600">
                        OFFLINE MODE: Secure gateway simulated for testing.
                    </p>
                </div>

                <div className="space-y-4 opacity-50 pointer-events-none">
                    <div className="space-y-2">
                        <div className="h-4 w-24 bg-foreground/20 rounded-md" />
                        <div className="h-12 w-full bg-foreground/5 rounded-2xl border border-foreground/10 flex items-center px-4">
                            <CreditCard className="w-5 h-5 mr-3" />
                            <span className="text-sm font-bold">4242 4242 4242 4242</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Encryption Simulated</span>
                </div>
            </div>

            <Button
                onClick={handleSimulatedPayment}
                disabled={isLoading}
                className="w-full h-14 text-lg font-black italic uppercase rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.98] bg-primary text-white"
            >
                {isLoading ? (
                    <div className="flex items-center gap-2">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        PROCESSING...
                    </div>
                ) : (
                    "COMPLETE MOCK PURCHASE"
                )}
            </Button>
        </div>
    );
}
