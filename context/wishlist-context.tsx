"use client";

import * as React from "react";

interface WishlistItem {
    id: number;
    name: string;
    price: number;
    image: string;
    brand?: string;
}

interface WishlistContextType {
    items: WishlistItem[];
    addItem: (item: WishlistItem) => void;
    removeItem: (id: number) => void;
    toggleItem: (item: WishlistItem) => void;
    isWishlisted: (id: number) => boolean;
    totalItems: number;
}

const WishlistContext = React.createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = React.useState<WishlistItem[]>([]);

    // Load from localStorage on mount
    React.useEffect(() => {
        try {
            const saved = localStorage.getItem("hypeform_wishlist");
            if (saved) setItems(JSON.parse(saved));
        } catch { }
    }, []);

    // Persist to localStorage
    React.useEffect(() => {
        localStorage.setItem("hypeform_wishlist", JSON.stringify(items));
    }, [items]);

    const addItem = (item: WishlistItem) => {
        setItems((prev) => prev.some((i) => i.id === item.id) ? prev : [...prev, item]);
    };

    const removeItem = (id: number) => {
        setItems((prev) => prev.filter((i) => i.id !== id));
    };

    const toggleItem = (item: WishlistItem) => {
        setItems((prev) =>
            prev.some((i) => i.id === item.id)
                ? prev.filter((i) => i.id !== item.id)
                : [...prev, item]
        );
    };

    const isWishlisted = (id: number) => items.some((i) => i.id === id);

    return (
        <WishlistContext.Provider value={{ items, addItem, removeItem, toggleItem, isWishlisted, totalItems: items.length }}>
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const ctx = React.useContext(WishlistContext);
    if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
    return ctx;
}
