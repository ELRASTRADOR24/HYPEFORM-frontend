"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Code2, Database, Layout, Sparkles, Terminal, Rocket } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/language-context";

export default function AboutPage() {
    const { t } = useLanguage();

    return (
        <div className="min-h-screen py-12 md:py-24 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-blob" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-blob animation-delay-2000" />
            </div>

            <div className="container mx-auto px-4 max-w-4xl">
                {/* Header Section */}
                <div className="text-center mb-16 space-y-4">
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight">
                        HYPE<span className="text-gradient">FORM</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
                        {t("about_subtitle")}
                    </p>
                </div>

                {/* Main Card */}
                <div className="neu-raised rounded-3xl p-8 md:p-12 mb-16 relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <div className="relative z-10 grid md:grid-cols-[1.5fr,1fr] gap-10 items-center">
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold tracking-tight">{t("about_title")}</h2>
                            <div className="space-y-4 text-muted-foreground leading-relaxed">
                                <p>
                                    <strong className="text-foreground">HYPEFORM</strong> {t("about_p1")}
                                </p>
                                <p>
                                    {t("about_p2_1")} <strong className="text-foreground">Johanson Nzoda</strong>, {t("about_p2_2")}
                                </p>
                                <div className="p-4 rounded-xl bg-background/50 border border-border/50 text-sm font-medium">
                                    <Rocket className="h-4 w-4 inline-block mr-2 text-primary" />
                                    {t("about_slogan")}
                                </div>
                            </div>
                        </div>

                        {/* Tech Stack Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <TechCard icon={Layout} label="Next.js 14" />
                            <TechCard icon={Code2} label="TypeScript" />
                            <TechCard icon={Sparkles} label="Tailwind CSS" />
                            <TechCard icon={Database} label="MongoDB" />
                        </div>
                    </div>
                </div>

                {/* Call to Action */}
                <div className="text-center space-y-8">
                    <h3 className="text-2xl font-bold tracking-tight">{t("about_cta_title")}</h3>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button asChild size="lg" className="rounded-full px-8 h-14 text-lg font-bold shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] transition-all bg-foreground text-background hover:bg-foreground/90">
                            <a href="https://johansonofficial-git-main-johanson-nzodas-projects.vercel.app" target="_blank" rel="noopener noreferrer">
                                {t("about_cta_btn")} <ArrowRight className="ml-2 h-5 w-5" />
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TechCard({ icon: Icon, label }: { icon: any, label: string }) {
    return (
        <div className="neu-flat p-4 rounded-2xl flex flex-col items-center justify-center gap-2 text-center hover:scale-105 transition-transform duration-300">
            <Icon className="h-6 w-6 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
        </div>
    );
}
