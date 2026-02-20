"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Frown } from "lucide-react";

export default function NotFound() {
    return (
        <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-160px)] overflow-hidden text-center px-4">
            {/* Background blobs */}
            <div className="absolute top-0 left-1/4 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-pink-400 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-2000" />

            <div className="relative z-10 space-y-6 animate-fade-in-up">
                {/* Giant 404 */}
                <div className="relative">
                    <p className="text-[12rem] font-black tracking-tighter leading-none text-gradient opacity-20 select-none">
                        404
                    </p>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 rounded-full neu-raised flex items-center justify-center">
                            <Frown className="h-12 w-12 text-primary" />
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <h1 className="text-4xl font-black tracking-tighter md:text-6xl">
                        PAGE NOT FOUND
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-md mx-auto">
                        This drop doesn&apos;t exist. Maybe it sold out, or you typed the wrong URL.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                    <Button asChild size="lg" className="rounded-full px-10 h-14 font-black italic shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] hover:translate-y-[-2px] transition-all">
                        <Link href="/shop">Browse Shop</Link>
                    </Button>
                    <Button asChild variant="ghost" size="lg" className="rounded-full px-10 h-14 font-bold neu-flat">
                        <Link href="/" className="flex items-center gap-2">
                            <ArrowLeft className="h-4 w-4" /> Go Home
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
