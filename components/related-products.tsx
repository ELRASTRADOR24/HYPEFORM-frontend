"use client";

import { useEffect, useState } from "react";
import { ProductCard, ProductCardProps } from "@/components/product-card";
import { useLanguage } from "@/context/language-context";

interface RelatedProductsProps {
    currentProductId: number;
    category?: string;
    brand?: string;
}

export function RelatedProducts({ currentProductId, category, brand }: RelatedProductsProps) {
    const { t } = useLanguage();
    const [products, setProducts] = useState<ProductCardProps[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Use environment variable or fallback to localhost
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

        fetch(`${apiUrl}/api/products`)
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch products");
                return res.json();
            })
            .then((data: ProductCardProps[]) => {
                // Simple client-side filtering logic
                // In a real optimized app, this filtering should happen on the backend
                let related = data.filter((p) => p.id !== currentProductId);

                // Filter by category if provided
                if (category) {
                    const categoryMatches = related.filter(p => p.category === category);
                    if (categoryMatches.length > 0) related = categoryMatches;
                }

                // Shuffle and slice
                const finalSelection = related
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 4);

                setProducts(finalSelection);
                setLoading(false);
            })
            .catch(async (err) => {
                console.warn("⚠️ Related Products: Backend fetch failed, using local fallback.");
                const { getFallbackProducts } = await import("@/data/products");
                const data = getFallbackProducts();

                let related = data.filter((p) => p.id !== currentProductId);
                if (category) {
                    const categoryMatches = related.filter(p => p.category === category);
                    if (categoryMatches.length > 0) related = categoryMatches;
                }
                const finalSelection = related
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 4);

                setProducts(finalSelection as ProductCardProps[]);
                setLoading(false);
            });
    }, [currentProductId, category, brand]);

    if (products.length === 0) return null;

    return (
        <section className="py-16 border-t border-border/40">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-black mb-8 tracking-tighter">
                    {t("you_might_also_like") || "You might also like"}
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {products.map((product) => (
                        <ProductCard key={product.id} {...product} />
                    ))}
                </div>
            </div>
        </section>
    );
}
