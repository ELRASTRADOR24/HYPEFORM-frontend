"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { Newsletter } from "@/components/newsletter";

export function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="mt-20 py-12 text-center text-sm text-muted-foreground neu-raised rounded-t-[3rem] border-none">
            <div className="container mx-auto px-4 mb-16">
                <Newsletter />
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 max-w-6xl mx-auto px-6 border-t border-border/10 pt-12">
                <div className="flex items-center gap-2 group">
                    <div className="w-8 h-8 neu-icon-btn text-xs font-black text-primary">H</div>
                    <p className="font-black tracking-tighter text-foreground text-lg">HYPEFORM</p>
                </div>
                <p className="font-medium">© 2026 HYPEFORM. {t("all_rights_reserved")}</p>
                <div className="flex gap-8 font-bold uppercase tracking-widest text-[10px]">
                    <Link href="/legal" className="hover:text-primary transition-colors">{t("legal")}</Link>
                    <Link href="/privacy" className="hover:text-primary transition-colors">{t("privacy")}</Link>
                    <Link href="/terms" className="hover:text-primary transition-colors">{t("terms")}</Link>
                </div>
            </div>
        </footer>
    );
}
