"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";
import { ProductCard, ProductCardProps } from "@/components/product-card";
import { useLanguage } from "@/context/language-context";
import { useEffect, useState } from "react";

// ... (comments)

export default function Home() {
  const { t } = useLanguage();
  const [newDrops, setNewDrops] = useState<ProductCardProps[]>([]);

  useEffect(() => {
    const fetchDrops = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
        const res = await fetch(`${apiUrl}/api/products`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setNewDrops((data as ProductCardProps[]).filter(p => p.newDropUntil && new Date(p.newDropUntil) > new Date()).slice(0, 4));
      } catch (err) {
        console.warn("⚠️ Home Page: Backend fetch failed, using local fallback.");
        const { getFallbackProducts } = await import("@/data/products");
        const fallback = getFallbackProducts();
        setNewDrops((fallback as any[]).filter(p => p.newDropUntil && new Date(p.newDropUntil) > new Date()).slice(0, 4));
      }
    };

    fetchDrops();
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <section className="relative flex flex-col items-center justify-center min-h-[calc(100vh-80px)] overflow-hidden">
        {/* Animated Background Blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-30 animate-blob" />
        <div className="absolute top-10 right-1/4 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-25 animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-25 animate-blob animation-delay-4000" />

        <div className="container relative z-10 mx-auto px-4 text-center">
          {/* Badge */}
          <div className="inline-block mb-8 animate-fade-in-up">
            <span className="neu-raised rounded-full px-6 py-2 text-sm font-semibold tracking-wider uppercase text-gradient">
              ✦ {t("hero_badge")}
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-7xl font-black tracking-tighter sm:text-8xl md:text-[10rem] leading-none mb-8 animate-fade-in-up delay-100">
            {t("hero_title_1")} <br />
            <span className="text-gradient">{t("hero_title_2")}</span>
          </h1>

          {/* Neumorphic description card */}
          <div className="neu-flat max-w-xl mx-auto p-8 rounded-[2.5rem] mb-14 animate-fade-in-up delay-200 border-none">
            <p className="text-foreground/80 text-lg md:text-xl font-medium leading-relaxed italic tracking-tight">
              {t("hero_desc")}
            </p>
          </div>

          {/* CTA */}
          <div className="animate-fade-in-up delay-300">
            <Button
              asChild
              size="lg"
              className="rounded-full px-10 h-16 text-lg font-bold shadow-[0_0_30px_rgba(108,99,255,0.4)] hover:shadow-[0_0_40px_rgba(108,99,255,0.6)] hover:scale-105 transition-all duration-300 bg-primary text-primary-foreground"
            >
              <Link href="/shop">
                {t("shop_collection")} <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── New Drops Section ─────────────────────────────────────────────── */}
      {newDrops.length > 0 && (
        <section className="container mx-auto px-4 py-20">
          {/* Section Header */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-5 w-5 text-primary animate-pulse" />
                <span className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("just_dropped")}</span>
              </div>
              <h2 className="text-5xl font-black tracking-tighter md:text-7xl leading-none">
                {t("new_drops")}
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden sm:flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group"
            >
              {t("view_all")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newDrops.map((product: ProductCardProps) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Button asChild variant="outline" className="rounded-full px-8">
              <Link href="/shop">{t("view_all_drops")}</Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
