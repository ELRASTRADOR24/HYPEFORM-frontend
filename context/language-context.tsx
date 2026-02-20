"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en";

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations = {
    en: {
        shop: "Shop",
        login: "Login",
        cart: "Cart",
        profile: "Profile",
        logout: "Log Out",
        search: "Search...",
        admin: "Admin",
        orders: "Orders",
        wishlist: "Wishlist",
        // Homepage
        hero_badge: "New Collection 2026",
        hero_title_1: "STEP INTO",
        hero_title_2: "THE FUTURE.",
        hero_desc: "Discover the most exclusive sneakers and streetwear. Premium quality, neumorphic design, and unmatched style.",
        shop_collection: "Shop Collection",
        just_dropped: "Just Dropped",
        new_drops: "NEW DROPS",
        view_all: "View All",
        view_all_drops: "View All Drops",
        // Shop
        sneakers: "SNEAKERS",
        styles_available: "styles available",
        hover_quick_add: "hover to quick-add",
        search_placeholder: "Search sneakers...",
        sort_featured: "Sort: Featured",
        sort_asc: "Price: Low → High",
        sort_desc: "Price: High → Low",
        brand: "Brand",
        category: "Category",
        no_results: "No results found",
        clear_filters: "Clear filters",
        // Product Card / Page
        add_to_cart: "Add to Cart",
        quick_add: "Quick Add",
        added: "Added!",
        in_cart: "In cart",
        out_of_stock: "Out of Stock",
        new_drop: "NEW DROP",
        back_to_shop: "Back to Shop",
        hover_zoom: "Hover to Zoom",
        select_size: "Select Size (US)",
        pick_size_warning: "⚠ Pick a size first!",
        size_guide: "Size Guide",
        buy_now: "Buy Now",
        free_shipping: "Free shipping over $200",
        authenticity: "Authenticity Verified",
        // Cart
        your_cart: "YOUR CART",
        item: "item",
        items: "items",
        cart_empty: "Cart is Empty",
        cart_empty_desc: "Your bag is looking lonely. Fix that.",
        browse_shop: "Browse Shop",
        order_summary: "Order Summary",
        subtotal: "Subtotal",
        shipping: "Shipping",
        free: "Free",
        total: "Total",
        checkout: "Checkout",
        continue_shopping: "Continue Shopping",
        // About Page
        about_subtitle: "A definitive Full-Stack E-Commerce Portfolio Project designed to showcase modern web development capabilities.",
        about_title: "Full-Stack Development Showcase",
        about_p1: "is a comprehensive portfolio project created to demonstrate advanced capabilities in modern web development, bridging the gap between high-end UI/UX design and robust backend architecture.",
        about_p2_1: "Developed entirely by",
        about_p2_2: "a 22-year-old Full-Stack Developer. This project features a custom-built API, secure authentication, modern state management, and a premium neumorphic design system.",
        about_slogan: "Built for performance. Designed for impact.",
        about_cta_title: "Explore the Creator's Portfolio",
        about_cta_btn: "View Main Portfolio",
        // Shop missing keys & Time
        shop_new_drop: "New Drop",
        shop_in_focus: "In Focus",
        shop_ending_in: "Ending in:",
        shop_view_drop: "VIEW DROP",
        shop_hype_meter: "Hype Meter",
        shop_the_collection: "The Collection",
        time_days: "days",
        time_hours: "hours",
        time_min: "min",
        time_sec: "sec",
        // Profile Page
        profile_settings: "Profile Settings",
        click_to_change: "Click to change photo",
        full_name: "Full Name",
        bio_label: "Bio",
        bio_placeholder: "Tell the community about your sneaker collection...",
        update_profile: "Update Profile",
        saving: "Saving...",
        profile_updated: "Profile updated successfully!",
        update_failed: "Update failed",
        network_error: "Network error. Please try again.",
        // Inbox
        inbox_title: "Inbox",
        search_users: "Search users...",
        no_products_found: "No products found",
        searching: "Searching...",
        no_users_found: "No users found",
        find_new_friends: "Search the HYPEFORM Community",
        type_to_search: "Type a name or email to find and message users...",
        master_directory: "Master Directory",
        admin_access_active: "Admin Access Active",
        directory_sync: "Directory sync in progress...",
        no_chats_found: "No chats found",
        active_chat: "Active Chat",
        type_message: "Type a message...",
        select_conversation: "Select a conversation to start chatting",
        you_prefix: "You: ",
        // Auth
        welcome_back: "WELCOME BACK",
        sign_in_desc: "Sign in to your account",
        email_address: "Email Address",
        security_key: "Password",
        password: "Password",
        password_verification: "Password Verification",
        forgot_password: "Forgot Password?",
        authenticating: "AUTHENTICATING...",
        sign_in: "SIGN IN",
        no_account: "Don't have an account?",
        join_culture: "JOIN THE CULTURE",
        join_hypeform: "JOIN HYPEFORM",
        create_account_desc: "Create your account and start shopping",
        confirm_password: "Confirm Password",
        password_placeholder: "•••••••• (Min. 6 chars)",
        creating_account: "Creating Account...",
        already_account: "Already have an account?",
        register_success_title: "Welcome to the Club",
        register_success_desc: "Account created successfully. You can now login.",
        proceed_login: "Proceed to Login",
        // Checkout
        secure_checkout: "Secure Checkout",
        complete_purchase: "Complete your purchase",
        discount_code: "Discount Code",
        apply: "Apply",
        test_mode: "Test Mode Active",
        code_applied: "applied!",
        // Orders
        loading_orders: "Loading orders...",
        please_login_orders: "Please log in to view your orders.",
        no_orders_title: "No Orders Yet",
        no_orders_desc: "Your order history will appear here after your first purchase.",
        start_shopping_orders: "Start Shopping",
        my_orders: "MY ORDERS",
        order_placed: "order placed",
        orders_placed: "orders placed",
        order_label: "Order",
        date_label: "Date",
        qty_label: "Qty:",
        status_pending: "Pending",
        status_paid: "Paid",
        status_shipped: "Shipped",
        status_delivered: "Delivered",
        // Wishlist
        no_favorites_title: "No Favorites Yet",
        no_favorites_desc: "Hit the ❤️ on products you love.",
        browse_shop_wishlist: "Browse Shop",
        my_wishlist: "MY WISHLIST",
        item_saved: "item saved",
        items_saved: "items saved",
        // Header & Footer
        home: "Home",
        admin_panel: "Admin Panel",
        language: "Language",
        theme: "Theme",
        all_rights_reserved: "All rights reserved.",
        legal: "Legal",
        privacy: "Privacy",
        terms: "Terms"
    }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguage] = useState<Language>("en");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const changeLanguage = (lang: Language) => {
        setLanguage(lang);
    };

    const t = (key: string) => {
        const langData = translations[language] as Record<string, string>;
        return langData[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
    return context;
};
