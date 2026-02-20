"use client";

import * as React from "react";
import Image from "next/image";
import { ProductCard } from "@/components/product-card";
import { Product } from "@/data/products";
import { useLanguage } from "@/context/language-context";

interface ShopClientProps {
    initialProducts: Product[];
}

const ALL = "All";

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
    const { t } = useLanguage();
    const [timeLeft, setTimeLeft] = React.useState<{ days: number, hours: number, min: number, sec: number } | null>(null);

    React.useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(targetDate) - +new Date();
            if (difference > 0) {
                return {
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    min: Math.floor((difference / 1000 / 60) % 60),
                    sec: Math.floor((difference / 1000) % 60),
                };
            }
            return null;
        };

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        setTimeLeft(calculateTimeLeft());
        return () => clearInterval(timer);
    }, [targetDate]);

    if (!timeLeft) return null;

    return (
        <div className="flex gap-4 mt-6">
            {Object.entries(timeLeft).map(([label, value]) => (
                <div key={label} className="flex flex-col items-center">
                    <div className="neu-inset w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-primary">
                        {value.toString().padStart(2, '0')}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest mt-2 opacity-50">{t(`time_${label}`) || label}</span>
                </div>
            ))}
        </div>
    );
};

export default function ShopClient({ initialProducts }: ShopClientProps) {
    const { t } = useLanguage();
    const [products] = React.useState(initialProducts);
    const [brand, setBrand] = React.useState(ALL);
    const [category, setCategory] = React.useState(ALL);
    const [search, setSearch] = React.useState("");
    const [sort, setSort] = React.useState<"default" | "asc" | "desc">("default");

    // Derive brands and categories from the fetched products
    const brands = React.useMemo(() => [ALL, ...Array.from(new Set(products.map((p) => p.brand ?? ""))).filter(Boolean).sort()], [products]);
    const categories = React.useMemo(() => [ALL, ...Array.from(new Set(products.map((p) => p.category ?? ""))).filter(Boolean).sort()], [products]);

    const filtered = products
        .filter((p) => brand === ALL || p.brand === brand)
        .filter((p) => category === ALL || p.category === category)
        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => {
            if (sort === "asc") return a.price - b.price;
            if (sort === "desc") return b.price - a.price;
            return 0;
        });

    const chipClass = (active: boolean) =>
        `px-4 py-1.5 rounded-full text-sm font-semibold cursor-pointer transition-all duration-200 select-none ${active
            ? "neu-pressed text-primary shadow-inner"
            : "neu-flat text-muted-foreground hover:text-foreground hover:-translate-y-0.5"
        }`;

    // Special Sections Logic
    // 1. New Drop: The absolute latest product with a valid future newDropUntil date
    const newDropProduct = React.useMemo(() => {
        return [...products]
            .filter(p => p.newDropUntil && new Date(p.newDropUntil) > new Date())
            .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())[0];
    }, [products]);

    // 2. Hype / Best Rated: Top 4 products by rating
    const hypeProducts = React.useMemo(() => {
        return [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);
    }, [products]);

    return (
        <div className="container mx-auto py-12">
            {/* Header */}
            <header className="mb-10">
                <h1 className="text-5xl font-black tracking-tighter md:text-7xl">{t("sneakers")}</h1>
                <p className="mt-2 text-muted-foreground text-lg">
                    {filtered.length} {t("styles_available")} — {t("hover_quick_add")}
                </p>
            </header>

            {/* SECTION 1: NEW DROP */}
            {newDropProduct && (
                <section className="mb-20">
                    <div className="flex items-center gap-2 mb-6">
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("shop_new_drop")}</span>
                        <div className="h-[1px] flex-1 bg-border/50"></div>
                    </div>
                    <div className="neu-raised p-8 rounded-[3rem] border-none flex flex-col md:flex-row items-center gap-12 group transition-all relative overflow-hidden">
                        {/* Decorative background element */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-primary/10 transition-colors"></div>

                        <div className="w-full md:w-1/2 relative aspect-square rounded-[2rem] overflow-hidden neu-inset p-3 bg-gradient-to-br from-background to-muted/20">
                            <div className="w-full h-full rounded-[1.5rem] overflow-hidden relative">
                                <Image
                                    src={newDropProduct.images?.[0] || newDropProduct.image}
                                    alt={newDropProduct.name}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />
                                <div className="absolute top-6 left-6 bg-primary text-primary-foreground font-black px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest shadow-xl z-10 flex items-center gap-2">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                                    </span>
                                    {t("shop_in_focus")}
                                </div>
                            </div>
                        </div>

                        <div className="w-full md:w-1/2 text-center md:text-left flex flex-col items-center md:items-start">
                            <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter leading-none">{newDropProduct.name}</h2>
                            <p className="text-muted-foreground mb-8 text-xl font-medium leading-relaxed max-w-md">{newDropProduct.description || "Fresh drop."}</p>

                            {newDropProduct.newDropUntil && (
                                <div className="mb-10">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">{t("shop_ending_in")}</p>
                                    <CountdownTimer targetDate={newDropProduct.newDropUntil} />
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <div className="text-3xl font-black italic text-primary drop-shadow-sm">${newDropProduct.price}</div>
                                <a href={`/product/${newDropProduct._id || newDropProduct.id}`} className="neu-btn px-10 py-4 rounded-2xl text-lg font-black tracking-widest hover:text-primary transition-all hover:scale-105">
                                    {t("shop_view_drop")}
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* SECTION 2: HYPE / BEST RATED */}
            {hypeProducts.length > 0 && (
                <section className="mb-20">
                    <div className="flex items-center gap-2 mb-6">
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-orange-500">{t("shop_hype_meter")}</span>
                        <div className="h-[1px] flex-1 bg-border/50"></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {hypeProducts.map(p => (
                            <ProductCard key={p.id} {...p} />
                        ))}
                    </div>
                </section>
            )}

            <div className="flex items-center gap-2 mb-6">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">{t("shop_the_collection")}</span>
                <div className="h-[1px] flex-1 bg-border/50"></div>
            </div>

            {/* Search + Sort */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <input
                    type="text"
                    placeholder={t("search_placeholder")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 rounded-2xl neu-inset px-5 py-3 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                />
                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as typeof sort)}
                    className="rounded-2xl neu-inset px-5 py-3 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                >
                    <option value="default">{t("sort_featured")}</option>
                    <option value="asc">{t("sort_asc")}</option>
                    <option value="desc">{t("sort_desc")}</option>
                </select>
            </div>

            {/* Brand Filter */}
            <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">{t("brand")}</p>
                <div className="flex flex-wrap gap-2">
                    {brands.map((b) => (
                        <button key={b} onClick={() => setBrand(b)} className={chipClass(brand === b)}>
                            {b}
                        </button>
                    ))}
                </div>
            </div>

            {/* Category Filter */}
            <div className="mb-10">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">{t("category")}</p>
                <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                        <button key={c} onClick={() => setCategory(c)} className={chipClass(category === c)}>
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-24 text-muted-foreground">
                    <p className="text-5xl mb-4">👟</p>
                    <p className="text-xl font-semibold">{t("no_results")}</p>
                    <button onClick={() => { setBrand(ALL); setCategory(ALL); setSearch(""); }} className="mt-4 text-primary underline text-sm">
                        {t("clear_filters")}
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((product) => (
                        <ProductCard key={product.id} {...product} />
                    ))}
                </div>
            )}
        </div>
    );
}
