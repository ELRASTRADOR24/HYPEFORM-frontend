"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";
import { ShoppingCart, Plus, Check, Heart } from "lucide-react";
import { useLanguage } from "@/context/language-context";

export interface ProductCardProps {
  id: number;
  name: string;
  price: number;
  image: string;
  brand?: string;
  category?: string;
  isNewDrop?: boolean;
  newDropUntil?: string; // ISO Date string from JSON
}

export function ProductCard({ id, name, price, image, brand, category, isNewDrop, newDropUntil }: ProductCardProps) {
  const { addItem, items } = useCart();
  const { toggleItem, isWishlisted } = useWishlist();
  const { t } = useLanguage();
  const [added, setAdded] = React.useState(false);
  const isInCart = items.some((i) => i.id === id);
  const wishlisted = isWishlisted(id);

  const isActuallyNewDrop = React.useMemo(() => {
    if (newDropUntil) {
      return new Date(newDropUntil) > new Date();
    }
    return false; // Fallback to false to ignore old `isNewDrop` flags
  }, [newDropUntil]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ id, name, price, image });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Link href={`/product/${id}`} className="block group">
      <div className="neu-raised rounded-3xl overflow-hidden transition-all duration-300 hover:scale-[1.02]">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110 product-image-glow"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* NEW DROP badge */}
          {isActuallyNewDrop && (
            <div className="absolute top-3 left-3 z-10">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary text-primary-foreground shadow-lg shadow-primary/30 animate-pulse">
                {t("new_drop")}
              </span>
            </div>
          )}

          {/* Wishlist heart */}
          <button
            onClick={(e) => { e.preventDefault(); toggleItem({ id, name, price, image, brand }); }}
            className={`absolute top-3 right-3 z-10 h-10 w-10 rounded-full flex items-center justify-center transition-all duration-300 ${wishlisted ? "bg-red-500 text-white scale-110 shadow-lg" : "neu-raised text-muted-foreground opacity-0 group-hover:opacity-100"
              }`}
          >
            <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={handleAddToCart}
            className={`
              absolute bottom-4 left-1/2 -translate-x-1/2
              flex items-center gap-2 px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest
              transition-all duration-300
              ${added
                ? "bg-green-500 text-white translate-y-0 opacity-100 shadow-lg"
                : "neu-raised text-foreground translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:text-primary"
              }
            `}
          >
            {added ? (
              <><Check className="h-4 w-4" /> {t("added")}</>
            ) : (
              <><Plus className="h-4 w-4" /> {t("quick_add")}</>
            )}
          </button>
        </div>

        {/* Info */}
        <div className="p-5 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base tracking-tight text-foreground">{name}</h3>
            <p className="text-xs font-medium text-muted-foreground mt-0.5 uppercase tracking-wider">{brand || ""}</p>
            <p className="text-sm font-bold text-primary mt-0.5">${price}</p>
          </div>

          {/* Cart icon button */}
          <button
            onClick={handleAddToCart}
            className={`
              flex items-center justify-center h-10 w-10 rounded-full transition-all duration-300
              ${isInCart
                ? "bg-primary text-primary-foreground shadow-[0_0_12px_rgba(108,99,255,0.5)]"
                : "neu-inset text-muted-foreground hover:text-primary"
              }
            `}
            title={isInCart ? t("in_cart") : t("add_to_cart")}
          >
            {isInCart ? (
              <Check className="h-4 w-4" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
