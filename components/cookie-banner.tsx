"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Cookie, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

export function CookieBanner() {
    const [isVisible, setIsVisible] = React.useState(false);

    React.useEffect(() => {
        const consent = localStorage.getItem("hype-cookie-consent");
        if (!consent) {
            const timer = setTimeout(() => setIsVisible(true), 2000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem("hype-cookie-consent", "accepted");
        setIsVisible(false);
    };

    const handleDecline = () => {
        localStorage.setItem("hype-cookie-consent", "declined");
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-[440px] z-[100]"
                >
                    <div className="neu-raised rounded-[2.5rem] p-8 border border-primary/10 overflow-hidden relative group">
                        {/* Background Decoration */}
                        <div className="absolute -top-12 -right-12 h-32 w-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />

                        <div className="flex items-start gap-4 mb-6 relative">
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 neu-inset">
                                <Cookie className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black tracking-tighter uppercase italic leading-none mb-2">Cookie Hype</h3>
                                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                                    On utilise des cookies pour optimiser ton expérience et analyser la culture. En continuant, tu acceptes notre <Link href="/privacy" className="text-primary hover:underline font-bold">Privacy Policy</Link>.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4 relative">
                            <Button
                                onClick={handleAccept}
                                className="flex-1 rounded-2xl h-12 font-black italic tracking-tight neu-raised text-primary"
                            >
                                ACCEPTER
                            </Button>
                            <Button
                                onClick={handleDecline}
                                variant="ghost"
                                className="px-6 rounded-2xl h-12 font-bold tracking-tight opacity-40 hover:opacity-100 transition-opacity"
                            >
                                RÉFUSER
                            </Button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
