"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ShoppingCart, Truck, ShieldCheck, Heart } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { cn } from "@/lib/utils";
import { ReviewSection } from "@/components/ReviewSection";
import { useLanguage } from "@/context/language-context";
import { RelatedProducts } from "@/components/related-products";
import { ProductGallery3D } from "@/components/product-gallery-3d";

const SIZES = [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12];

export default function ProductPage() {
    const params = useParams();
    const productIdParam = params.id as string;
    const id = productIdParam; // Support both string and number as string

    const { addItem } = useCart();
    const { t } = useLanguage();

    const [product, setProduct] = React.useState<any>(null);
    const [loading, setLoading] = React.useState(true);
    const [selectedSize, setSelectedSize] = React.useState<number | string | null>(null);
    const [isZoomed, setIsZoomed] = React.useState(false);
    const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });
    const [sizeError, setSizeError] = React.useState(false);

    React.useEffect(() => {
        const fetchProduct = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                const res = await fetch(`${apiUrl}/api/products/${id}`);
                if (!res.ok) throw new Error("Product not found");
                const data = await res.json();
                setProduct(data);
            } catch (err) {
                console.warn("⚠️ Product Page: Backend fetch failed, checking local fallback. ID:", id);
                const { getFallbackProductById } = await import("@/data/products");
                const found = getFallbackProductById(Number(id));
                if (found) {
                    setProduct(found);
                } else {
                    console.error("Product not found in fallback either.");
                }
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchProduct();
    }, [id]);

    if (loading) {
        return <div className="flex justify-center items-center min-h-screen font-black text-2xl italic animate-pulse">HYPE LOADING...</div>;
    }

    if (!product) {
        notFound();
        return null;
    }

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setMousePos({ x, y });
    };

    const handleAddToCart = () => {
        if (!selectedSize) {
            setSizeError(true);
            setTimeout(() => setSizeError(false), 2000);
            return;
        }
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: selectedSize
        });
    };

    const handleBuyNow = () => {
        if (!selectedSize) {
            setSizeError(true);
            setTimeout(() => setSizeError(false), 2000);
            return;
        }
        addItem(product);
        window.location.href = "/checkout";
    };

    return (
        <div className="container mx-auto py-8 md:py-16 px-4">
            <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors group"
            >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                {t("back_to_shop")}
            </Link>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20 pb-12 border-b border-border/50">
                {/* Immersive Image Section */}
                {/* Immersive Image Section OR 3D Gallery */}
                {product.images && product.images.length > 0 ? (
                    <div className="w-full h-auto min-h-[500px]">
                        <ProductGallery3D images={[product.image, ...product.images]} productName={product.name} />
                    </div>
                ) : (
                    <div
                        className="relative w-full h-[500px] rounded-3xl overflow-hidden bg-muted/30 neu-flat cursor-zoom-in group mb-8"
                        onMouseEnter={() => setIsZoomed(true)}
                        onMouseLeave={() => setIsZoomed(false)}
                        onMouseMove={handleMouseMove}
                    >
                        <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className={cn(
                                "object-contain p-8 transition-transform duration-200 product-image-glow",
                                isZoomed ? "scale-150" : "scale-100"
                            )}
                            style={{
                                transformOrigin: isZoomed ? `${mousePos.x}% ${mousePos.y}%` : "center center",
                            }}
                            priority
                        />

                        <div className="absolute top-4 right-4 z-10">
                            <Button variant="ghost" size="icon" className="rounded-full bg-background/50 backdrop-blur-md hover:neu-pressed transition-all">
                                <Heart className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold text-muted-foreground bg-background/80 px-4 py-2 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all pointer-events-none tracking-widest uppercase">
                            {t("hover_zoom")}
                        </div>
                    </div>
                )}

                {/* Product Info */}
                <div className="flex flex-col justify-center space-y-8">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary uppercase tracking-wider">
                                {product.brand}
                            </span>
                            {product.category && (
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground uppercase tracking-wider">
                                    {product.category}
                                </span>
                            )}
                        </div>

                        <h1 className="text-4xl font-black tracking-tighter md:text-6xl mb-4 text-glow leading-tight">
                            {product.name}
                        </h1>
                        <p className="text-3xl font-bold text-primary italic tracking-tight">
                            ${product.price}
                        </p>
                    </div>

                    <p className="text-muted-foreground text-lg leading-relaxed max-w-md font-medium">
                        {product.description || `Engineered for perfection using premium materials. Experience authentic style and comfort with every step. Limited stock available for this exclusive ${product.brand} drop.`}
                    </p>

                    {/* Size Selector */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className={cn("font-bold text-sm uppercase tracking-widest transition-colors", sizeError ? "text-destructive" : "text-muted-foreground")}>
                                {sizeError ? t("pick_size_warning") : t("select_size")}
                            </span>
                            <button className="text-xs text-muted-foreground underline hover:text-primary transition-colors">{t("size_guide")}</button>
                        </div>

                        {product.variants && product.variants.length > 0 ? (
                            <div className="grid grid-cols-5 gap-3">
                                {product.variants.map((variant: any) => {
                                    const isOutOfStock = variant.stock <= 0;
                                    return (
                                        <button
                                            key={variant.size}
                                            onClick={() => !isOutOfStock && setSelectedSize(variant.size)}
                                            disabled={isOutOfStock}
                                            className={cn(
                                                "h-12 rounded-xl text-sm font-bold transition-all duration-200 relative overflow-hidden",
                                                selectedSize === variant.size
                                                    ? "neu-pressed text-primary ring-2 ring-primary/20"
                                                    : isOutOfStock
                                                        ? "neu-flat opacity-50 cursor-not-allowed bg-muted/20 text-muted-foreground/50"
                                                        : "neu-flat hover:neu-raised text-muted-foreground hover:text-foreground"
                                            )}
                                        >
                                            {variant.size}
                                            {isOutOfStock && (
                                                <span className="absolute inset-0 flex items-center justify-center">
                                                    <div className="h-[1px] w-full bg-destructive/50 rotate-45"></div>
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="grid grid-cols-5 gap-3">
                                {SIZES.map((size) => (
                                    <button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        className={cn(
                                            "h-12 rounded-xl text-sm font-bold transition-all duration-200",
                                            selectedSize === size
                                                ? "neu-pressed text-primary ring-2 ring-primary/20"
                                                : "neu-flat hover:neu-raised text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        {size}
                                    </button>
                                ))}
                                <div className="col-span-5 text-center text-xs text-muted-foreground italic mt-2">
                                    Displaying default sizes (Configure in Admin)
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Button
                            size="lg"
                            className="rounded-full px-8 h-14 text-base font-bold flex-1 shadow-[0_0_20px_rgba(108,99,255,0.3)] hover:shadow-[0_0_30px_rgba(108,99,255,0.5)] transition-all"
                            onClick={handleAddToCart}
                        >
                            <ShoppingCart className="mr-2 h-5 w-5" />
                            {t("add_to_cart")}
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="rounded-full px-8 h-14 text-base font-semibold flex-1 border-2 neu-flat"
                            onClick={handleBuyNow}
                        >
                            {t("buy_now")}
                        </Button>
                    </div>

                    {/* Trust Badges */}
                    <div className="grid grid-cols-2 gap-4 pt-4">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <Truck className="h-5 w-5 text-primary" />
                            <span className="font-medium">{t("free_shipping")}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                            <span className="font-medium">{t("authenticity")}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Related Products */}
            <RelatedProducts currentProductId={product.id} category={product.category} brand={product.brand} />

            {/* Communities / Reviews Section */}
            <ReviewSection productId={product.id.toString()} />
        </div>
    );
}
