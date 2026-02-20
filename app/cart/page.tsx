"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { CartProgress } from "@/components/cart-progress";
import { useLanguage } from "@/context/language-context";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

export default function CartPage() {
  const { items, totalItems, totalPrice, updateQuantity, removeItem } = useCart();
  const { t } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="container mx-auto py-12 flex flex-col items-center justify-center min-h-[50vh] text-center">
        <div className="w-24 h-24 rounded-full neu-inset flex items-center justify-center mb-6">
          <ShoppingBag className="h-10 w-10 text-muted-foreground opacity-50" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter mb-3 uppercase italic">{t("cart_empty")}</h1>
        <p className="text-muted-foreground mb-8 text-lg">{t("cart_empty_desc")}</p>
        <Button asChild size="lg" className="rounded-full px-10 h-14 text-base font-black italic shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] hover:translate-y-[-2px] transition-all">
          <Link href="/shop">{t("browse_shop")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 md:py-12 px-4">
      <header className="mb-8 md:mb-12">
        <h1 className="text-4xl font-black tracking-tighter md:text-6xl">
          {t("your_cart")}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {totalItems} {totalItems === 1 ? t("item") : t("items")}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          <CartProgress total={totalPrice} />
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-center gap-4 rounded-3xl neu-raised p-4 transition-all hover:scale-[1.01]"
            >
              <Link href={`/product/${item.id}`} className="shrink-0">
                <div className="h-24 w-24 relative overflow-hidden rounded-2xl bg-muted/50 neu-inset">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>

              <div className="flex flex-1 flex-col text-center sm:text-left">
                <h3 className="font-black tracking-tight">{item.name}</h3>
                <p className="text-sm text-muted-foreground font-medium">
                  {formatCurrency(item.price)} each
                </p>
                <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
                  <button
                    className="h-8 w-8 rounded-full neu-flat flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => updateQuantity(item.id, -1)}
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center text-sm font-black">
                    {item.quantity}
                  </span>
                  <button
                    className="h-8 w-8 rounded-full neu-flat flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => updateQuantity(item.id, 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3">
                <p className="font-black text-lg text-primary">
                  {formatCurrency(item.price * item.quantity)}
                </p>
                <button
                  className="h-9 w-9 rounded-full neu-flat flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors"
                  onClick={() => removeItem(item.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl neu-raised p-6 sticky top-24">
          <h2 className="text-xl font-black uppercase tracking-tighter mb-6">{t("order_summary")}</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">{t("subtotal")} ({totalItems} {t("items")})</span>
              <span className="font-bold">{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">{t("shipping")}</span>
              <span className="font-bold text-green-500">{t("free")}</span>
            </div>
            <div className="neu-inset rounded-2xl p-3 flex justify-between text-lg font-black">
              <span>{t("total")}</span>
              <span className="text-primary">{formatCurrency(totalPrice)}</span>
            </div>
          </div>
          <Button asChild className="mt-6 w-full rounded-2xl h-14 text-base font-black italic tracking-tighter shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] hover:translate-y-[-2px] active:translate-y-[1px] transition-all">
            <Link href="/checkout" className="flex items-center justify-center gap-2">
              {t("checkout")} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full rounded-2xl">
            <Link href="/shop">{t("continue_shopping")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
