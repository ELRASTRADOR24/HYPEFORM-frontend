"use client";

import * as React from "react";
import { Search, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Product } from "@/data/products";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export function SearchBar() {
    const [query, setQuery] = React.useState("");
    const [results, setResults] = React.useState<Product[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const router = useRouter();
    const searchRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    React.useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length > 1) {
                setLoading(true);
                try {
                    const res = await fetch(`${API_URL}/api/products?q=${encodeURIComponent(query)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setResults(data.slice(0, 5)); // Show top 5
                        setIsOpen(true);
                    }
                } catch (error) {
                    console.error("Search failed:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setResults([]);
                setIsOpen(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    return (
        <div ref={searchRef} className="relative w-full max-w-sm">
            <div className="relative group">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <input
                    type="text"
                    placeholder="Search products..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length > 1 && setIsOpen(true)}
                    className="w-full rounded-2xl neu-inset bg-transparent pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
                {loading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    </div>
                )}
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 z-50 neu-raised rounded-2xl overflow-hidden border border-border/50 backdrop-blur-md bg-background/95 animate-in fade-in zoom-in duration-200 origin-top">
                    <div className="p-2">
                        {results.map((product) => (
                            <button
                                key={product.id}
                                onClick={() => {
                                    router.push(`/product/${product.id}`);
                                    setIsOpen(false);
                                    setQuery("");
                                }}
                                className="w-full flex items-center gap-3 p-2 hover:bg-muted/50 rounded-xl transition-colors text-left group"
                            >
                                <div className="h-10 w-10 relative bg-muted rounded-lg overflow-hidden shrink-0">
                                    <Image
                                        src={product.image}
                                        alt={product.name}
                                        fill
                                        className="object-contain p-1 group-hover:scale-110 transition-transform"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold truncate">{product.name}</p>
                                    <p className="text-xs text-muted-foreground uppercase">{product.brand}</p>
                                </div>
                                <p className="text-sm font-bold text-primary">${product.price}</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
