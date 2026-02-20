"use client";

import * as React from "react";

export interface CartItem {
    id: number;
    name: string;
    price: number;
    image: string;
    quantity: number;
    size?: string | number;
}

interface CartContextValue {
    items: CartItem[];
    totalItems: number;
    totalPrice: number;
    subtotal: number;
    discount: number;
    coupon: { code: string; discountPercent: number; } | null;
    addItem: (product: Omit<CartItem, "quantity">) => void;
    removeItem: (id: number) => void;
    updateQuantity: (id: number, delta: number) => void;
    clearCart: () => void;
    applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
    removeCoupon: () => void;
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = React.useState<CartItem[]>([]);
    const [coupon, setCoupon] = React.useState<{ code: string; discountPercent: number; } | null>(null);

    // Load from localStorage on mount
    React.useEffect(() => {
        try {
            const stored = localStorage.getItem("hypeform-cart");
            if (stored) setItems(JSON.parse(stored));
            const storedCoupon = localStorage.getItem("hypeform-coupon");
            if (storedCoupon) setCoupon(JSON.parse(storedCoupon));
        } catch {
            // ignore
        }
    }, []);

    // Persist to localStorage on change
    React.useEffect(() => {
        localStorage.setItem("hypeform-cart", JSON.stringify(items));
        if (coupon) localStorage.setItem("hypeform-coupon", JSON.stringify(coupon));
        else localStorage.removeItem("hypeform-coupon");
    }, [items, coupon]);

    const addItem = (product: Omit<CartItem, "quantity">) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.id === product.id && i.size === product.size);
            if (existing) {
                return prev.map((i) =>
                    (i.id === product.id && i.size === product.size) ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const removeItem = (id: number) => {
        setItems((prev) => prev.filter((i) => i.id !== id));
    };

    const updateQuantity = (id: number, delta: number, size?: string | number) => {
        setItems((prev) =>
            prev
                .map((i) =>
                    (i.id === id && i.size === size) ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i
                )
                .filter((i) => i.quantity > 0)
        );
    };

    const clearCart = () => {
        setItems([]);
        setCoupon(null);
    };

    const applyCoupon = async (code: string) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const res = await fetch(`${apiUrl}/api/coupons/validate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });
            const data = await res.json();
            if (res.ok) {
                setCoupon({ code: data.code, discountPercent: data.discountPercent });
                return { success: true, message: data.message };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            return { success: false, message: "Error applying coupon" };
        }
    };

    const removeCoupon = () => setCoupon(null);

    const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const discount = coupon ? (subtotal * coupon.discountPercent) / 100 : 0;
    const totalPrice = subtotal - discount;

    return (
        <CartContext.Provider
            value={{ items, totalItems, totalPrice, subtotal, discount, coupon, addItem, removeItem, updateQuantity, clearCart, applyCoupon, removeCoupon }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = React.useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used within CartProvider");
    return ctx;
}
