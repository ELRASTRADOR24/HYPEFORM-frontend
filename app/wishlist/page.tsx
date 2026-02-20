"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, ArrowRight, Trash2 } from "lucide-react";
import { useWishlist } from "@/context/wishlist-context";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useLanguage } from "@/context/language-context";

export default function WishlistPage() {
    const { t } = useLanguage();
    const { items, removeItem } = useWishlist();
    const { addItem, items: cartItems } = useCart();
    const [added, setAdded] = React.useState<number | null>(null);

    const handleAddToCart = (item: any) => {
        addItem(item);
        setAdded(item.id);
        setTimeout(() => setAdded(null), 1500);
    };

    if (items.length === 0) {
        return (
            <div className="container mx-auto py-12 flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div className="w-24 h-24 rounded-full neu-inset flex items-center justify-center mb-6">
                    <Heart className="h-10 w-10 text-muted-foreground opacity-40" />
                </div>
                <h1 className="text-4xl font-black tracking-tighter mb-3 uppercase italic">{t("no_favorites_title")}</h1>
                <p className="text-muted-foreground mb-8 text-lg">{t("no_favorites_desc")}</p>
                <Button asChild size="lg" className="rounded-full px-10 h-14 font-black italic shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] hover:translate-y-[-2px] transition-all">
                    <Link href="/shop">{t("browse_shop_wishlist")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 md:py-12 px-4">
            <header className="mb-10">
                <h1 className="text-5xl font-black tracking-tighter md:text-7xl italic uppercase">
                    {t("my_wishlist")}
                </h1>
                <p className="mt-2 text-muted-foreground">{items.length} {items.length === 1 ? t("item_saved") : t("items_saved")}</p>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((item) => {
                    const inCart = cartItems.some((c) => c.id === item.id);
                    return (
                        <div key={item.id} className="neu-raised rounded-3xl overflow-hidden group transition-all hover:scale-[1.02]">
                            <Link href={`/product/${item.id}`} className="block relative aspect-square overflow-hidden">
                                <Image src={item.image} alt={item.name} fill className="object-cover transition-transform duration-500 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Link>
                            <div className="p-4 space-y-3">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{item.brand || ""}</p>
                                    <h3 className="font-black tracking-tight text-sm leading-tight">{item.name}</h3>
                                    <p className="text-primary font-bold mt-0.5">${item.price}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleAddToCart(item)}
                                        className={cn(
                                            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
                                            inCart || added === item.id
                                                ? "bg-green-500/20 text-green-500"
                                                : "neu-flat hover:neu-raised text-foreground"
                                        )}
                                    >
                                        <ShoppingCart className="h-3.5 w-3.5" />
                                        {added === item.id ? (t("added") || "Added!") : inCart ? (t("in_cart") || "In Cart") : (t("add_to_cart") || "Add to Cart")}
                                    </button>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="h-10 w-10 rounded-xl neu-flat flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
