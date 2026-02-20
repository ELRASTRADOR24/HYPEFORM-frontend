"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/user-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea"; // Assuming I have this or will use standard
import {
    LayoutDashboard, Package, Tag, MessageSquare, Users,
    Plus, Edit, Trash2, Eye, EyeOff, Search, Save, X, Check, Image as ImageIcon, Loader2,
    ShieldCheck, Ban, ShoppingBag, TrendingUp, DollarSign, Activity
} from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/context/language-context";
import { motion, AnimatePresence } from "framer-motion";

// ── Constants ────────────────────────────────────────────────────────────────
const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop";

// ── Helpers ──────────────────────────────────────────────────────────────────
const ensureValidImage = (src: any): string => {
    if (!src || typeof src !== 'string' || src.trim() === '') return PLACEHOLDER_IMAGE;
    return src;
};

const RevenueLineChart = ({ data }: { data: { _id: string; revenue: number }[] }) => {
    if (!data || data.length === 0) return <div className="h-40 flex items-center justify-center opacity-30 italic">No data for chart</div>;

    const maxRevenue = Math.max(...data.map(d => d.revenue), 10);
    const chartHeight = 160;
    const chartWidth = 800;
    const padding = 40;

    const points = data.map((d, i) => ({
        x: (i / (data.length - 1 || 1)) * (chartWidth - padding * 2) + padding,
        y: chartHeight - ((d.revenue / maxRevenue) * (chartHeight - padding * 2) + padding)
    }));

    const pathD = points.length > 1
        ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
        : "";

    const areaD = points.length > 1
        ? `${pathD} L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`
        : "";

    return (
        <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
                {/* Area Background */}
                <motion.path
                    initial={{ opacity: 0, pathLength: 0 }}
                    animate={{ opacity: 1, pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    d={areaD}
                    fill="url(#chartGradient)"
                    className="opacity-20"
                />

                {/* Main Line */}
                <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    d={pathD}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary"
                />

                {/* Points */}
                {points.map((p, i) => (
                    <motion.circle
                        key={i}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1 * i + 1 }}
                        cx={p.x}
                        cy={p.y}
                        r="6"
                        className="fill-primary stroke-background stroke-2"
                    />
                ))}

                <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="flex justify-between mt-4 px-2">
                {data.map((d, i) => (
                    <div key={i} className="flex flex-col items-center">
                        <span className="text-[9px] font-black uppercase opacity-40">
                            {d._id?.includes('-') ? d._id.split('-').slice(1).join('/') : d._id || '--'}
                        </span>
                        <span className="text-[10px] font-black tracking-tight text-primary">${d.revenue}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ── Types ────────────────────────────────────────────────────────────────────

type Tab = "overview" | "products" | "categories" | "reviews" | "users" | "system" | "orders" | "coupons" | "activity";

interface Category {
    _id: string;
    name: string;
    description: string;
}

interface Product {
    id: number;
    _id: string;
    name: string;
    brand: string;
    category: string;
    price: number;
    image: string;
    images?: string[];
    variants?: { size: string; stock: number }[];
    description: string;
    hidden: boolean;
    isNewDrop: boolean;
    newDropUntil?: string;
    createdAt?: string;
}

interface UserType {
    _id: string;
    name: string;
    email: string;
    role: "user" | "admin";
    isBanned: boolean;
    canMessage?: boolean;
}

interface ReviewType {
    _id: string;
    user: { name: string; email: string; profileImage?: string };
    product: { name: string; brand?: string };
    rating: number;
    comment: string;
    createdAt: string;
}

interface OrderType {
    _id: string;
    user: { name: string; email: string };
    items: any[];
    total: number;
    status: string;
    shippingDetails?: {
        trackingNumber?: string;
        carrier?: string;
        shippedAt?: string;
    };
    createdAt: string;
}

interface AuditLogType {
    _id: string;
    admin: { name: string; email: string };
    action: string;
    targetType: string;
    targetId: string;
    details: string;
    timestamp: string;
}

// ── Component ────────────────────────────────────────────────────────────────

import { Settings, AlertTriangle, Megaphone } from "lucide-react";

export default function AdminPage() {
    const { user, token, logout } = useUser();
    const router = useRouter();
    const { t } = useLanguage();
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
    const [activeTab, setActiveTab] = React.useState<Tab>("products");
    const [loading, setLoading] = React.useState(false);

    // Data State
    const [products, setProducts] = React.useState<Product[]>([]);
    const [categories, setCategories] = React.useState<Category[]>([]);
    const [users, setUsers] = React.useState<UserType[]>([]);
    const [reviews, setReviews] = React.useState<ReviewType[]>([]);
    const [orders, setOrders] = React.useState<OrderType[]>([]);
    const [coupons, setCoupons] = React.useState<any[]>([]); // New Coupons State
    const [auditLogs, setAuditLogs] = React.useState<AuditLogType[]>([]);
    const [stats, setStats] = React.useState<any>(null);
    const [settings, setSettings] = React.useState<any>(null);

    // Edit/Create State
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingItem, setEditingItem] = React.useState<any>(null); // Product, Category, or Order
    const [modalMode, setModalMode] = React.useState<"create" | "edit" | "fulfill">("create");
    const [formData, setFormData] = React.useState<any>({});
    const [imageFile, setImageFile] = React.useState<File | null>(null);
    const [additionalImageFiles, setAdditionalImageFiles] = React.useState<File[]>([]);

    // ── Auth Check ───────────────────────────────────────────────────────────
    const { loading: userLoading } = useUser();


    // ── Data Fetching ────────────────────────────────────────────────────────
    const fetchData = React.useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };

            if (activeTab === "products") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/products`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setProducts(data);
                    } else { throw new Error(); }
                } catch {
                    console.warn("Admin Products fetch failed, using local fallback");
                    const { getFallbackProducts } = await import("@/data/products");
                    setProducts(getFallbackProducts() as any[]);
                }
            } else if (activeTab === "categories") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/categories`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setCategories(data);
                    } else { throw new Error(); }
                } catch {
                    setCategories([
                        { _id: "1", name: "Lifestyle", description: "Daily wear essentials" },
                        { _id: "2", name: "Performance", description: "Pro-level gear" },
                        { _id: "3", name: "Limited Edition", description: "Exclusive drops" }
                    ]);
                }
            } else if (activeTab === "users") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/users`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setUsers(data);
                    } else { throw new Error(); }
                } catch {
                    setUsers([
                        { _id: "1", name: "Admin User", email: "admin@hypeform.com", role: "admin", isBanned: false },
                        { _id: "2", name: "Test Scout", email: "scout@example.com", role: "user", isBanned: false },
                        { _id: "3", name: "Banned User", email: "spam@bot.com", role: "user", isBanned: true }
                    ]);
                }
            } else if (activeTab === "reviews") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/reviews`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setReviews(data);
                    } else { throw new Error(); }
                } catch {
                    setReviews([
                        { _id: "1", user: { name: "John Doe", email: "john@example.com" }, product: { name: "Air Max Pulse", brand: "Nike" }, rating: 5, comment: "Incroyable confort !", createdAt: new Date().toISOString() },
                        { _id: "2", user: { name: "Jane Smith", email: "jane@example.com" }, product: { name: "Gazelle", brand: "Adidas" }, rating: 4, comment: "Style classique parfait.", createdAt: new Date().toISOString() }
                    ]);
                }
            } else if (activeTab === "system") {
                try {
                    const res = await fetch(`${API_URL}/api/settings`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (data && !data.message) {
                            setSettings(data);
                            setFormData({
                                maintenanceMode: data.maintenanceMode,
                                maintenanceMessage: data.maintenanceMessage,
                                maintenanceEndTime: data.maintenanceEndTime ? new Date(data.maintenanceEndTime).toISOString().slice(0, 16) : "",
                                announcementBar: data.announcementBar || { active: false, message: "", bgColor: "#000000", textColor: "#ffffff" },
                                hiddenPages: data.hiddenPages || [],
                                panicModeExceptions: data.panicModeExceptions || ['/']
                            });
                        }
                    } else { throw new Error(); }
                } catch {
                    const mockSettings = {
                        maintenanceMode: false,
                        maintenanceMessage: "HYPEFORM is currently undergoing maintenance.",
                        hiddenPages: [],
                        panicModeExceptions: ['/'],
                        announcementBar: { active: false, message: "Welcome to HYPEFORM", bgColor: "#000000", textColor: "#ffffff" }
                    };
                    setSettings(mockSettings as any);
                    setFormData(mockSettings as any);
                }
            } else if (activeTab === "orders") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/orders`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setOrders(data);
                    } else { throw new Error(); }
                } catch {
                    setOrders([
                        { _id: "ORD001", total: 199.99, status: "paid", user: { name: "Customer One", email: "customer@example.com" }, shippingDetails: { carrier: "DHL", trackingNumber: "ABC123456" }, items: [], createdAt: new Date().toISOString() },
                        { _id: "ORD002", total: 85.50, status: "shipped", user: { name: "Test User", email: "test@example.com" }, shippingDetails: { carrier: "FedEx", trackingNumber: "FED987654" }, items: [], createdAt: new Date().toISOString() }
                    ]);
                }
            } else if (activeTab === "coupons") {
                try {
                    const res = await fetch(`${API_URL}/api/coupons`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setCoupons(data);
                    } else { throw new Error(); }
                } catch {
                    setCoupons([
                        { _id: "1", code: "HYPE20", discountPercent: 20, isActive: true, usageCount: 5, expiryDate: "2026-12-31" },
                        { _id: "2", code: "WELCOME10", discountPercent: 10, isActive: true, usageCount: 12 }
                    ]);
                }
            } else if (activeTab === "overview") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/stats`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (data && !data.message) setStats(data);
                    } else { throw new Error(); }
                } catch {
                    setStats({
                        totalUsers: 42,
                        totalOrders: 156,
                        totalRevenue: 24500,
                        totalProducts: 12,
                        dailyRevenue: [
                            { _id: "2026-02-14", revenue: 1200 },
                            { _id: "2026-02-15", revenue: 1500 },
                            { _id: "2026-02-16", revenue: 900 },
                            { _id: "2026-02-17", revenue: 2100 },
                            { _id: "2026-02-18", revenue: 1800 },
                            { _id: "2026-02-19", revenue: 2400 },
                            { _id: "2026-02-20", revenue: 1900 }
                        ]
                    } as any);
                }
            } else if (activeTab === "activity") {
                try {
                    const res = await fetch(`${API_URL}/api/admin/audit-logs`, { headers });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) setAuditLogs(data);
                    } else { throw new Error(); }
                } catch {
                    setAuditLogs([
                        { _id: "1", action: "USER_BANNED", admin: { name: "System", email: "system@hypeform.com" }, targetType: "User", targetId: "123", details: "Banned spam bot", timestamp: new Date().toISOString() },
                        { _id: "2", action: "PRODUCT_CREATED", admin: { name: "Admin", email: "admin@hypeform.com" }, targetType: "Product", targetId: "456", details: "Added Nike Pulse", timestamp: new Date().toISOString() }
                    ]);
                }
            }
        } catch (err) {
            console.warn("⚠️ Admin Page: Unexpected fetch failure for tab", activeTab);
        } finally {
            setLoading(false);
        }
    }, [activeTab, token]);

    React.useEffect(() => {
        fetchData();
    }, [fetchData]);

    // ── Handlers ─────────────────────────────────────────────────────────────
    // ... (Handlers remain mostly the same, focusing on UI changes in render)

    // System Settings
    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/settings`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                alert("Settings Saved!");
                await fetchData();
            }
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    // Products
    const handleToggleHidden = async (id: number) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, hidden: !p.hidden } : p));
        try {
            await fetch(`${API_URL}/api/admin/products/${id}/toggle-hidden`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchData();
        } catch (err) { console.warn("Offline action: Product hidden state toggled locally."); }
    };

    const handleDeleteProduct = async (id: number) => {
        if (!confirm("Are you sure?")) return;
        setProducts(prev => prev.filter(p => p.id !== id));
        try {
            await fetch(`${API_URL}/api/admin/products/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchData();
        } catch (err) { console.warn("Offline action: Product deleted locally."); }
    };

    const handleSaveProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Construct optimistic product
        const optimisticProduct = {
            ...formData,
            id: editingItem ? editingItem.id : (products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1),
            _id: editingItem ? editingItem._id : `temp-${Date.now()}`,
            image: imageFile ? URL.createObjectURL(imageFile) : (formData.image || formData.imageUrl || PLACEHOLDER_IMAGE),
            images: additionalImageFiles.length > 0
                ? [...(formData.images || []), ...additionalImageFiles.map(f => URL.createObjectURL(f))]
                : (formData.images || []),
            variants: typeof formData.variants === 'string' ? JSON.parse(formData.variants) : formData.variants,
            createdAt: editingItem?.createdAt || new Date().toISOString()
        };

        // Optimistic Update
        if (modalMode === "create") {
            setProducts(prev => [optimisticProduct, ...prev]);
        } else {
            setProducts(prev => prev.map(p => (p.id === optimisticProduct.id || p._id === optimisticProduct._id) ? optimisticProduct : p));
        }

        setIsModalOpen(false);

        try {
            const url = modalMode === "create"
                ? `${API_URL}/api/admin/products`
                : `${API_URL}/api/admin/products/${editingItem?.id || editingItem?._id}`;

            const method = modalMode === "create" ? "POST" : "PUT";

            console.log("Saving product: attempting fetch to", url);
            const data = new FormData();
            data.append("name", formData.name || "");
            data.append("brand", formData.brand || "");
            data.append("category", formData.category || "");
            data.append("price", formData.price || 0);
            data.append("description", formData.description || "");
            data.append("gender", formData.gender || "Unisex");
            data.append("isNewDrop", formData.isNewDrop);
            data.append("newDropUntil", formData.newDropUntil || "");
            if (modalMode === "edit") data.append("hidden", formData.hidden);

            if (imageFile) data.append("image", imageFile);
            else if (formData.image) data.append("imageUrl", formData.image);

            if (additionalImageFiles.length > 0) {
                additionalImageFiles.forEach((file) => data.append("additionalImages", file));
            }

            if (formData.images && formData.images.length > 0) {
                formData.images.forEach((img: string) => data.append("images", img));
            }

            if (formData.variants && formData.variants.length > 0) {
                data.append("variants", JSON.stringify(formData.variants));
            }

            const res = await fetch(url, {
                method,
                headers: { Authorization: `Bearer ${token}` },
                body: data
            });

            if (res.ok) {
                console.log("Product saved successfully on server.");
                await fetchData();
            } else {
                console.warn("Server side save failed (Status:", res.status, "), keeping optimistic local state.");
            }
        } catch (err) {
            console.warn("Fetch failed or offline, saving product locally only:", err);
        } finally {
            setLoading(false);
        }
    };

    // Categories
    const handleDeleteCategory = async (id: string) => {
        if (!confirm("Delete category? logic to unassign products is not automatic, be careful.")) return;
        setCategories(prev => prev.filter(c => c._id !== id));
        try {
            await fetch(`${API_URL}/api/admin/categories/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchData();
        } catch (err) { console.warn("Offline action: Category deleted locally."); }
    };

    const handleSaveCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = modalMode === "create"
                ? `${API_URL}/api/admin/categories`
                : `${API_URL}/api/admin/categories/${editingItem._id}`;

            const method = modalMode === "create" ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error("Failed");
            setIsModalOpen(false);
            fetchData();
        } catch (err) {
            alert("Error saving category");
        } finally {
            setLoading(false);
        }
    };

    // Users
    const handleToggleBan = async (id: string) => {
        setUsers(prev => prev.map(u => u._id === id ? { ...u, isBanned: !u.isBanned } : u));
        try {
            await fetch(`${API_URL}/api/admin/users/${id}/ban`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchData();
        } catch (err) { console.warn("Offline action: User ban status toggled locally."); }
    };

    const handleUpdateOrderStatus = async (id: string, status: string, trackingData?: { trackingNumber: string; carrier: string }) => {
        // Optimistic local update
        setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o));

        try {
            const body: any = { status };
            if (trackingData) {
                body.trackingNumber = trackingData.trackingNumber;
                body.carrier = trackingData.carrier;
            }

            const res = await fetch(`${API_URL}/api/admin/orders/${id}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(body)
            });

            if (!res.ok) throw new Error("Failed to update status");

            setIsModalOpen(false);
            fetchData();
        } catch (err) {
            console.warn("Offline action: Order status updated locally.");
            setIsModalOpen(false);
        }
    };

    const handleFulfillOrder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem) return;
        handleUpdateOrderStatus(editingItem._id, "shipped", {
            trackingNumber: formData.trackingNumber || "",
            carrier: formData.carrier || ""
        });
    };

    const handleDeleteUser = async (id: string) => {
        if (!confirm("Permanently delete this user? Account and data will be lost.")) return;
        setUsers(prev => prev.filter(u => u._id !== id));
        try {
            const res = await fetch(`${API_URL}/api/admin/users/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) await fetchData();
        } catch (err) { console.warn("Offline action: User deleted locally."); }
    };

    // Reviews
    const handleDeleteReview = async (id: string) => {
        if (!confirm("Delete this review?")) return;
        setReviews(prev => prev.filter(r => r._id !== id));
        try {
            const res = await fetch(`${API_URL}/api/admin/reviews/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) await fetchData();
        } catch (err) { console.warn("Offline action: Review deleted locally."); }
    };

    // Coupons
    const handleToggleCoupon = async (id: string) => {
        setCoupons(prev => prev.map(c => c._id === id ? { ...c, isActive: !c.isActive } : c));
        try {
            await fetch(`${API_URL}/api/coupons/${id}/toggle`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchData();
        } catch (err) { console.warn("Offline action: Coupon status toggled locally."); }
    };

    const handleDeleteCoupon = async (id: string) => {
        if (!confirm("Delete this coupon permanently?")) return;
        setCoupons(prev => prev.filter(c => c._id !== id));
        try {
            await fetch(`${API_URL}/api/coupons/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchData();
        } catch (err) { console.warn("Offline action: Coupon deleted locally."); }
    };

    const handleSaveCoupon = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/coupons`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            if (!res.ok) throw new Error("Failed");
            setIsModalOpen(false);
            await fetchData();
        } catch (err) {
            alert("Error saving coupon");
        } finally {
            setLoading(false);
        }
    };

    // ── Render Helpers ───────────────────────────────────────────────────────

    const openForCreate = () => {
        setModalMode("create");
        setEditingItem(null);
        setFormData(activeTab === "products" ? { isNewDrop: true } : {});
        setImageFile(null);
        setAdditionalImageFiles([]); // Reset additional files
        setIsModalOpen(true);
    };

    const openForEdit = (item: any) => {
        setModalMode("edit");
        setEditingItem(item);
        setFormData({ ...item });
        setImageFile(null);
        setAdditionalImageFiles([]); // Reset additional files
        setIsModalOpen(true);
    };

    // ── Auth & Guard Checks ──────────────────────────────────────────────────
    React.useEffect(() => {
        if (!userLoading && (!user || user.role !== "admin")) {
            router.push("/");
        }
    }, [user, userLoading, router]);

    if (userLoading) {
        return <div className="min-h-screen flex items-center justify-center pt-32">Loading Admin Panel...</div>;
    }

    if (!user || user.role !== "admin") return null;

    return (
        <div className="min-h-screen bg-[var(--neu-bg)] pb-20">
            {/* Header */}
            <div className="bg-background/80 backdrop-blur-md sticky top-0 z-30 border-b border-border/40">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 neu-icon-btn flex items-center justify-center text-primary font-black">
                            A
                        </div>
                        <h1 className="text-xl font-black tracking-tighter">ADMIN PANEL</h1>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => router.push("/")} className="neu-icon-btn hover:text-primary border-none">
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                {/* Tabs - Icon Only Mobile, Text Desktop */}
                <div className="container mx-auto px-4 flex flex-wrap justify-center gap-4 md:gap-8 pb-4">
                    {[
                        { id: "overview", icon: Activity, label: "Stats" },
                        { id: "products", icon: Package, label: "Drops" },
                        { id: "categories", icon: Tag, label: "Tags" },
                        { id: "orders", icon: ShoppingBag, label: "Orders" },
                        { id: "users", icon: Users, label: "Users" },
                        { id: "reviews", icon: MessageSquare, label: "Reviews" },
                        { id: "coupons", icon: Tag, label: "Coupons" },
                        { id: "activity", icon: Activity, label: "Activity" },
                        { id: "system", icon: Settings, label: "Config" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as Tab)}
                            className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab.id
                                ? "text-primary scale-110"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            <div className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all duration-300 ${activeTab === tab.id ? "neu-inset" : "neu-raised"}`}>
                                <tab.icon className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Content using Soft Clay Design */}
            <div className="container mx-auto px-4 py-8 max-w-5xl">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-black tracking-tight uppercase italic">{activeTab}</h2>
                    {(activeTab === "products" || activeTab === "categories" || activeTab === "coupons") && (
                        <Button size="icon" onClick={openForCreate} className="neu-icon-btn h-14 w-14 bg-primary text-primary-foreground hover:scale-110 active:scale-95 border-none">
                            <Plus className="w-6 h-6" />
                        </Button>
                    )}
                </div>

                {loading && <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}

                {/* ── OVERVIEW TAB ────────────────────────────────────────── */}
                {!loading && activeTab === "overview" && stats && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="neu-raised p-6 rounded-[2.5rem] flex flex-col items-center gap-2 border-none">
                            <TrendingUp className="w-8 h-8 text-blue-500" />
                            <span className="text-3xl font-black italic tracking-tighter">${stats.totalRevenue}</span>
                            <span className="text-[10px] uppercase font-black opacity-40">Total Revenue</span>
                        </div>
                        <div className="neu-raised p-6 rounded-[2.5rem] flex flex-col items-center gap-2 border-none">
                            <ShoppingBag className="w-8 h-8 text-primary" />
                            <span className="text-3xl font-black italic tracking-tighter">{stats.totalOrders}</span>
                            <span className="text-[10px] uppercase font-black opacity-40">Orders</span>
                        </div>
                        <div className="neu-raised p-6 rounded-[2.5rem] flex flex-col items-center gap-2 border-none">
                            <Users className="w-8 h-8 text-purple-500" />
                            <span className="text-3xl font-black italic tracking-tighter">{stats.totalUsers}</span>
                            <span className="text-[10px] uppercase font-black opacity-40">Users</span>
                        </div>
                        <div className="neu-raised p-6 rounded-[2.5rem] flex flex-col items-center gap-2 border-none">
                            <Package className="w-8 h-8 text-amber-500" />
                            <span className="text-3xl font-black italic tracking-tighter">{stats.totalProducts}</span>
                            <span className="text-[10px] uppercase font-black opacity-40">Drops</span>
                        </div>

                        {/* Chart Section */}
                        <div className="col-span-1 sm:col-span-2 lg:col-span-4 neu-raised p-8 rounded-[3rem] border-none mt-4">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-xl font-black uppercase italic tracking-tight">Revenue Trends</h3>
                                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Last 7 Days Performance</p>
                                </div>
                                <div className="p-3 rounded-2xl neu-inset">
                                    <Activity className="w-5 h-5 text-primary" />
                                </div>
                            </div>
                            <RevenueLineChart data={stats.dailyRevenue || []} />
                        </div>
                    </div>
                )}

                {/* ── PRODUCTS TAB ────────────────────────────────────────── */}
                {!loading && activeTab === "products" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[...products]
                            .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
                            .map((p) => (
                                <div key={p.id} className="neu-raised p-5 rounded-[2.5rem] group hover:scale-[1.02] transition-all duration-300 border-none">
                                    <div className="aspect-square relative rounded-3xl overflow-hidden bg-muted mb-4 neu-inset">
                                        <Image src={ensureValidImage(p.image)} alt={p.name} fill className="object-cover" />
                                        {p.isNewDrop && <span className="absolute top-2 left-2 h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>}
                                        {p.hidden && <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[1px]"><EyeOff className="w-8 h-8 text-foreground/50" /></div>}
                                    </div>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-bold text-sm truncate max-w-[120px]">{p.name}</h3>
                                            <p className="text-xs text-muted-foreground">{p.brand}</p>
                                        </div>
                                        <span className="font-black text-sm">${p.price}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-border/10">
                                        <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none" onClick={() => handleToggleHidden(p.id)}>
                                            {p.hidden ? <EyeOff className="w-4 h-4 text-amber-500" /> : <Eye className="w-4 h-4 text-primary" />}
                                        </Button>
                                        <div className="flex gap-2">
                                            <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none hover:text-primary" onClick={() => openForEdit(p)}>
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none hover:text-destructive" onClick={() => handleDeleteProduct(p.id)}>
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                )}

                {/* ── CATEGORIES TAB ─────────────────────────────────────── */}
                {!loading && activeTab === "categories" && (
                    <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                        {categories.map((c) => (
                            <div key={c._id} className="neu-raised p-6 rounded-[2rem] flex items-center justify-between group border-none">
                                <div>
                                    <h3 className="font-black text-xl">{c.name}</h3>
                                    <p className="text-xs text-muted-foreground mt-1 truncate max-w-[200px]">{c.description}</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none" onClick={() => openForEdit(c)}><Edit className="w-4 h-4" /></Button>
                                    <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none text-destructive" onClick={() => handleDeleteCategory(c._id)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── USERS TAB ─────────────────────────────────────────── */}
                {!loading && activeTab === "users" && (
                    <div className="grid gap-6">
                        {users.map((u) => (
                            <div key={u._id} className="neu-raised p-5 rounded-[2rem] flex items-center justify-between border-none">
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl neu-inset ${u.role === 'admin' ? 'text-purple-600' : 'text-primary'}`}>
                                        {u.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-black text-lg flex items-center gap-2">
                                            {u.name}
                                            {u.role === 'admin' && <ShieldCheck className="w-4 h-4 text-purple-600" />}
                                            {u.isBanned && <Ban className="w-4 h-4 text-destructive animate-pulse" />}
                                        </div>
                                        <div className="text-xs font-bold text-muted-foreground opacity-60 tracking-tight">{u.email}</div>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <Button size="icon" variant="ghost" className="neu-icon-btn h-12 w-12 border-none" onClick={() => router.push(`/inbox?chatWith=${u._id}`)}>
                                        <MessageSquare className="w-5 h-5 text-primary" />
                                    </Button>
                                    {u.role !== 'admin' && (
                                        <>
                                            <Button size="icon" variant="ghost" className={`neu-icon-btn h-12 w-12 border-none ${u.isBanned ? "text-primary" : "text-amber-500"}`} onClick={() => handleToggleBan(u._id)}>
                                                {u.isBanned ? <ShieldCheck className="w-5 h-5" /> : <Ban className="w-5 h-5" />}
                                            </Button>
                                            <Button size="icon" variant="ghost" className="neu-icon-btn h-12 w-12 border-none text-destructive" onClick={() => handleDeleteUser(u._id)}>
                                                <Trash2 className="w-5 h-5" />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── ORDERS TAB ──────────────────────────────────────────── */}
                {!loading && activeTab === "orders" && (
                    <div className="grid gap-6">
                        {orders.length === 0 ? (
                            <div className="text-center py-20 opacity-30 italic">No orders yet</div>
                        ) : (
                            orders.map((o) => (
                                <div key={o._id} className="neu-raised p-6 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 border-none group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center neu-inset text-primary">
                                            <ShoppingBag className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <div className="font-black text-lg">Order #{o._id.slice(-6).toUpperCase()}</div>
                                            <div className="text-xs font-bold text-muted-foreground opacity-60 italic">{o.user?.email || "Guest"}</div>
                                            {o.shippingDetails && o.shippingDetails.trackingNumber && (
                                                <div className="mt-2 flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-lg border border-primary/20 w-fit">
                                                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                                                        {o.shippingDetails.carrier}: {o.shippingDetails.trackingNumber}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-center md:items-end gap-1">
                                        <span className="text-2xl font-black tracking-tighter text-primary">${o.total}</span>
                                        <div className="flex gap-2">
                                            {['paid', 'shipped', 'delivered'].map((s) => (
                                                <button
                                                    key={s}
                                                    onClick={() => {
                                                        if (s === 'shipped') {
                                                            setModalMode("fulfill");
                                                            setEditingItem(o);
                                                            setFormData({ trackingNumber: "", carrier: "" });
                                                            setIsModalOpen(true);
                                                        } else {
                                                            handleUpdateOrderStatus(o._id, s);
                                                        }
                                                    }}
                                                    className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${o.status === s ? 'bg-primary text-white scale-110 shadow-lg' : 'neu-inset opacity-40 hover:opacity-100'}`}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* ── REVIEWS TAB ─────────────────────────────────────────── */}
                {!loading && activeTab === "reviews" && (
                    <div className="grid gap-6">
                        {reviews.length === 0 ? (
                            <div className="text-center py-20 opacity-30 italic">No reviews to moderate</div>
                        ) : (
                            reviews.map((r) => (
                                <div key={r._id} className="neu-raised p-6 rounded-[2.5rem] border-none">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl overflow-hidden neu-inset">
                                                <Image src={r.user?.profileImage || `https://ui-avatars.com/api/?name=${r.user?.name}`} alt={r.user?.name} width={40} height={40} className="object-cover" />
                                            </div>
                                            <div>
                                                <div className="font-black text-sm">{r.user?.name}</div>
                                                <div className="text-[10px] uppercase opacity-50 tracking-widest">{r.product?.brand} {r.product?.name}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i} className={`text-xs ${i < r.rating ? "text-amber-400" : "text-muted-foreground opacity-20"}`}>★</span>
                                            ))}
                                        </div>
                                    </div >
                                    <p className="text-sm italic font-medium mb-4 px-2">"{r.comment}"</p>
                                    <div className="flex justify-between items-center pt-4 border-t border-border/10">
                                        <span className="text-[9px] font-black uppercase tracking-tighter opacity-40">
                                            {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "Pending"}
                                        </span>
                                        <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none text-destructive hover:scale-110" onClick={() => handleDeleteReview(r._id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div >
                            ))
                        )}
                    </div >
                )}

                {/* ── COUPONS TAB ─────────────────────────────────────────── */}
                {
                    !loading && activeTab === "coupons" && (
                        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                            {coupons.map((c) => (
                                <div key={c._id} className={`p-6 rounded-[2.5rem] border-none flex flex-col justify-between group transition-all duration-300 ${!c.isActive ? 'neu-inset opacity-60' : 'neu-raised'}`}>
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="neu-inset px-4 py-2 rounded-xl font-black text-xl tracking-widest uppercase text-primary bg-background/50">
                                                {c.code}
                                            </div>
                                            <div className="text-3xl font-black text-primary/80">
                                                {c.discountPercent}%
                                            </div>
                                        </div>
                                        <div className="space-y-1 mb-6">
                                            <div className="text-xs font-bold uppercase text-muted-foreground flex justify-between">
                                                <span>Expires:</span>
                                                <span className="text-foreground">{c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : "Never"}</span>
                                            </div>
                                            <div className="text-xs font-bold uppercase text-muted-foreground flex justify-between">
                                                <span>Used:</span>
                                                <span className="text-foreground">{c.usageCount || 0} times</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center pt-4 border-t border-border/10">
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                checked={c.isActive}
                                                onCheckedChange={() => handleToggleCoupon(c._id)}
                                            />
                                            <span className="text-[10px] font-black uppercase tracking-widest opacity-50">{c.isActive ? "Active" : "Disabled"}</span>
                                        </div>
                                        <Button size="icon" variant="ghost" className="neu-icon-btn h-10 w-10 border-none text-destructive hover:scale-110" onClick={() => handleDeleteCoupon(c._id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                }

                {/* ── ACTIVITY TAB (Audit Logs) ───────────────────────────── */}
                {!loading && activeTab === "activity" && (
                    <div className="max-w-2xl mx-auto">
                        {auditLogs.length === 0 ? (
                            <div className="text-center py-20 opacity-30 italic">No activity recorded yet</div>
                        ) : (
                            <div className="space-y-6 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-primary/10">
                                {auditLogs.map((log) => (
                                    <div key={log._id} className="relative pl-14">
                                        <div className={`absolute left-0 w-12 h-12 rounded-2xl flex items-center justify-center neu-raised border-none z-10 ${log.action.includes('DELETE') ? 'text-destructive' :
                                            log.action.includes('CREATE') ? 'text-green-500' :
                                                log.action.includes('BAN') ? 'text-amber-500' : 'text-primary'
                                            }`}>
                                            <Activity className="w-5 h-5" />
                                        </div>
                                        <div className="neu-raised p-6 rounded-[2.5rem] border-none group hover:scale-[1.01] transition-all">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-black text-sm tracking-tight uppercase italic">{log.action.replace(/_/g, ' ')}</h4>
                                                <span className="text-[9px] font-black opacity-30 uppercase tracking-widest">
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 mb-3">
                                                <div className="w-5 h-5 rounded-lg neu-inset flex items-center justify-center">
                                                    <Users className="w-3 h-3 text-primary opacity-60" />
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-widest">{log.admin?.name || 'Unknown Admin'}</span>
                                            </div>
                                            <div className="p-3 rounded-2xl bg-muted/30 border border-primary/5 text-xs font-medium text-muted-foreground flex gap-2 items-center">
                                                <div className="px-2 py-0.5 rounded-md bg-background/50 text-[9px] font-black uppercase tracking-tighter shadow-sm">{log.targetType}</div>
                                                <span className="truncate opacity-80">{log.details || `ID: ${log.targetId}`}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── SYSTEM TAB ────────────────────────────────────────── */}
                {
                    !loading && activeTab === "system" && formData && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Maintenance Mode Control */}
                            <div className={`p-8 rounded-[3rem] transition-all duration-500 border-none ${formData.maintenanceMode ? "bg-amber-100/80 ring-4 ring-amber-300 shadow-xl" : "neu-raised"}`}>
                                <div className="flex items-center gap-4 mb-8">
                                    <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center ${formData.maintenanceMode ? "bg-amber-500 text-white" : "neu-inset text-amber-500"}`}>
                                        <AlertTriangle className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tighter">Site Status</h3>
                                        <p className="text-sm font-black uppercase tracking-tighter opacity-50">{formData.maintenanceMode ? "PANIC MODE ACTIVE" : "SYSTEM STABLE"}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" checked={formData.maintenanceMode} onChange={e => setFormData({ ...formData, maintenanceMode: e.target.checked })} />
                                            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-amber-500"></div>
                                        </label>
                                        <span className="font-bold text-sm">Panic Mode (Lock Access)</span>
                                    </div>

                                    {formData.maintenanceMode && (
                                        <div className="animate-in fade-in slide-in-from-top-2 space-y-4 pt-4 border-t border-black/10">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase">Message</label>
                                                <Input
                                                    value={formData.maintenanceMessage}
                                                    onChange={e => setFormData({ ...formData, maintenanceMessage: e.target.value })}
                                                    className="neu-input rounded-2xl h-12 bg-white/50 border-none"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase">Estimated Return Time</label>
                                                <Input
                                                    type="datetime-local"
                                                    value={formData.maintenanceEndTime}
                                                    onChange={e => setFormData({ ...formData, maintenanceEndTime: e.target.value })}
                                                    className="neu-input rounded-2xl h-12 bg-white/50 border-none px-4"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Announcement Bar Control */}
                            <div className="neu-raised p-8 rounded-[3rem] border-none">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-16 h-16 rounded-[2rem] neu-inset text-blue-500 flex items-center justify-center">
                                        <Megaphone className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tighter">Social Bar</h3>
                                        <p className="text-sm font-black uppercase tracking-tighter opacity-50">Top Banner Alert</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={formData.announcementBar?.active || false}
                                                onChange={e => setFormData({ ...formData, announcementBar: { ...formData.announcementBar, active: e.target.checked } })}
                                            />
                                            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-500"></div>
                                        </label>
                                        <span className="font-bold text-sm">Show Bar</span>
                                    </div>

                                    {formData.announcementBar?.active && (
                                        <div className="animate-in fade-in slide-in-from-top-2 space-y-4 pt-4 border-t border-border/50">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase text-muted-foreground">Message</label>
                                                <Input
                                                    value={formData.announcementBar.message}
                                                    onChange={e => setFormData({ ...formData, announcementBar: { ...formData.announcementBar, message: e.target.value } })}
                                                    className="neu-input border-none h-12 rounded-2xl"
                                                    placeholder="e.g. FREE SHIPPING ON ALL ORDERS"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase text-muted-foreground">Bg Color</label>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            type="color"
                                                            value={formData.announcementBar.bgColor}
                                                            onChange={e => setFormData({ ...formData, announcementBar: { ...formData.announcementBar, bgColor: e.target.value } })}
                                                            className="w-12 h-12 rounded-2xl p-1 cursor-pointer neu-raised border-none"
                                                        />
                                                        <Input
                                                            value={formData.announcementBar.bgColor}
                                                            onChange={e => setFormData({ ...formData, announcementBar: { ...formData.announcementBar, bgColor: e.target.value } })}
                                                            className="neu-input border-none h-12 rounded-2xl flex-1"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase text-muted-foreground">Text Color</label>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            type="color"
                                                            value={formData.announcementBar.textColor}
                                                            onChange={e => setFormData({ ...formData, announcementBar: { ...formData.announcementBar, textColor: e.target.value } })}
                                                            className="w-12 h-12 rounded-2xl p-1 cursor-pointer neu-raised border-none"
                                                        />
                                                        <Input
                                                            value={formData.announcementBar.textColor}
                                                            onChange={e => setFormData({ ...formData, announcementBar: { ...formData.announcementBar, textColor: e.target.value } })}
                                                            className="neu-input border-none h-12 rounded-2xl flex-1"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Granular Page Masking */}
                            <div className="neu-raised p-8 rounded-[3rem] border-none md:col-span-2">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-16 h-16 rounded-[2rem] neu-inset text-orange-500 flex items-center justify-center">
                                        <AlertTriangle className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tighter">Granular Masking</h3>
                                        <p className="text-sm font-black uppercase tracking-tighter opacity-50">Hide specific pages from users</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                    {["/shop", "/cart", "/inbox", "/profile", "/secret", "/legal", "/contact"].map((route) => (
                                        <div key={route} className={`p-6 rounded-3xl transition-all duration-300 flex items-center justify-between ${formData.hiddenPages?.includes(route) ? 'neu-inset' : 'neu-raised'}`}>
                                            <div className="flex flex-col">
                                                <span className="font-black text-xs uppercase tracking-widest text-primary mb-1">{route === "/" ? "Home" : route.slice(1)}</span>
                                                <span className="text-[10px] font-bold opacity-40 uppercase">{route}</span>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={formData.hiddenPages?.includes(route) || false}
                                                    onChange={e => {
                                                        const isChecked = e.target.checked;
                                                        setFormData({
                                                            ...formData,
                                                            hiddenPages: isChecked
                                                                ? [...(formData.hiddenPages || []), route]
                                                                : (formData.hiddenPages || []).filter((r: string) => r !== route)
                                                        });
                                                    }}
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="md:col-span-2 flex justify-center py-6">
                                <Button onClick={handleSaveSettings} className="neu-btn h-16 px-12 text-lg font-black tracking-widest uppercase border-none">
                                    Commit Changes
                                </Button>
                            </div>
                        </div>
                    )
                }
            </div >

            {/* ── MODALS (Reusable) ────────────────────────────────────────────── */}
            {
                isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-hidden">
                        <div className="bg-background/90 backdrop-blur-2xl w-full max-w-3xl max-h-[90vh] rounded-[3rem] shadow-2xl animate-scale-up border border-white/20 flex flex-col overflow-hidden">
                            <div className="flex justify-between items-center p-8 border-b border-border/10 shrink-0">
                                <h2 className="text-2xl font-black italic tracking-tight uppercase text-center w-full">
                                    {activeTab === 'categories' ? (modalMode === 'create' ? 'New Tag' : 'Edit Tag') :
                                        activeTab === 'coupons' ? (modalMode === 'create' ? 'New Coupon' : 'Edit Coupon') :
                                            activeTab === 'products' ? (modalMode === 'create' ? 'New Drop' : 'Edit Drop') :
                                                modalMode === 'fulfill' ? 'Fulfill Order' : 'Settings'}
                                </h2>
                                <Button size="icon" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-full h-10 w-10 neu-icon-btn">
                                    <X className="w-5 h-5" />
                                </Button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8 pt-4 space-y-8 scrollbar-hide">

                                <form onSubmit={
                                    modalMode === "fulfill" ? handleFulfillOrder :
                                        activeTab === "products" ? handleSaveProduct :
                                            activeTab === "categories" ? handleSaveCategory :
                                                handleSaveCoupon
                                } className="space-y-4">
                                    {/* Product Form */}
                                    {activeTab === "products" && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {/* Left Column: Basic Info */}
                                            <div className="space-y-6">
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Item Name</Label>
                                                    <Input required value={formData.name || ""} onChange={e => setFormData({ ...formData, name: e.target.value })} className="neu-input h-12" placeholder="e.g. Air Max Pulse" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Brand</Label>
                                                        <Input required value={formData.brand || ""} onChange={e => setFormData({ ...formData, brand: e.target.value })} className="neu-input h-12" placeholder="Nike" />
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Price ($)</Label>
                                                        <Input required type="number" value={formData.price || ""} onChange={e => setFormData({ ...formData, price: e.target.value })} className="neu-input h-12" placeholder="160" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Category</Label>
                                                    <div className="relative">
                                                        <Input
                                                            list="categories-list"
                                                            required
                                                            value={formData.category || ""}
                                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                                            className="neu-input h-12"
                                                            placeholder="Sneakers, Apparels..."
                                                        />
                                                        <datalist id="categories-list">
                                                            {categories.map((c: any) => (
                                                                <option key={c._id} value={c.name} />
                                                            ))}
                                                        </datalist>
                                                    </div>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Gender / Target</Label>
                                                    <select
                                                        value={formData.gender || "Unisex"}
                                                        onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                                        className="neu-input h-12 w-full appearance-none bg-background cursor-pointer"
                                                    >
                                                        <option value="Men">Men</option>
                                                        <option value="Women">Women</option>
                                                        <option value="Unisex">Unisex</option>
                                                        <option value="Kids">Kids</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Description</Label>
                                                    <Textarea
                                                        required
                                                        value={formData.description || ""}
                                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                        className="neu-input min-h-[120px] text-sm leading-relaxed"
                                                        placeholder="Describe the material, vibe, and fit..."
                                                    />
                                                </div>
                                            </div>

                                            {/* Right Column: Inventory & Media */}
                                            <div className="space-y-6">
                                                <div className="p-6 neu-inset rounded-3xl space-y-4">
                                                    <div className="flex justify-between items-center">
                                                        <Label className="text-[10px] font-black uppercase tracking-widest">Inventory (Sizes & Stock)</Label>
                                                        <Button type="button" size="sm" onClick={() => setFormData({ ...formData, variants: [...(formData.variants || []), { size: "", stock: 0 }] })} className="h-8 text-[9px] font-black uppercase tracking-widest neu-raised border-none hover:text-primary">
                                                            <Plus className="w-3 h-3 mr-1" /> Add Size
                                                        </Button>
                                                    </div>
                                                    <div className="space-y-3 max-h-[180px] overflow-y-auto pr-2 scrollbar-hide">
                                                        {(formData.variants || []).map((v: any, idx: number) => (
                                                            <div key={idx} className="flex gap-2 items-center animate-in fade-in slide-in-from-right-2 duration-300">
                                                                <Input
                                                                    placeholder="Size"
                                                                    value={v.size}
                                                                    onChange={(e) => {
                                                                        const newVariants = [...formData.variants];
                                                                        newVariants[idx].size = e.target.value;
                                                                        setFormData({ ...formData, variants: newVariants });
                                                                    }}
                                                                    className="neu-input w-20 h-10 text-xs"
                                                                />
                                                                <Input
                                                                    type="number"
                                                                    placeholder="Stock"
                                                                    value={v.stock}
                                                                    onChange={(e) => {
                                                                        const newVariants = [...formData.variants];
                                                                        newVariants[idx].stock = parseInt(e.target.value) || 0;
                                                                        setFormData({ ...formData, variants: newVariants });
                                                                    }}
                                                                    className="neu-input flex-1 h-10 text-xs"
                                                                />
                                                                <Button
                                                                    type="button"
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-xl"
                                                                    onClick={() => {
                                                                        const newVariants = formData.variants.filter((_: any, i: number) => i !== idx);
                                                                        setFormData({ ...formData, variants: newVariants });
                                                                    }}
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="p-6 neu-raised rounded-3xl space-y-4">
                                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 block">Drop Settings</Label>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-1">
                                                            <Label className="text-[8px] uppercase tracking-widest opacity-60">Duration (Optional)</Label>
                                                            <Input
                                                                type="date"
                                                                value={formData.newDropUntil ? new Date(formData.newDropUntil).toISOString().split('T')[0] : ''}
                                                                onChange={(e) => setFormData({ ...formData, newDropUntil: e.target.value })}
                                                                className="neu-input h-10 text-xs"
                                                            />
                                                        </div>
                                                        <div className="flex flex-col justify-center items-center gap-2">
                                                            <Switch
                                                                checked={formData.isNewDrop}
                                                                onCheckedChange={(checked) => setFormData({ ...formData, isNewDrop: checked })}
                                                            />
                                                            <Label className="text-[8px] uppercase tracking-widest opacity-60">Force Label</Label>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1 mb-2 block">Media Content</Label>

                                                    <div className="grid grid-cols-2 gap-4">
                                                        {/* Primary Image Upload */}
                                                        <div className="space-y-2">
                                                            <Label className="text-[8px] uppercase tracking-widest opacity-60">Primary Image</Label>
                                                            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border/20 rounded-2xl cursor-pointer bg-muted/20 hover:bg-muted/30 transition-all group overflow-hidden">
                                                                {imageFile ? (
                                                                    <span className="text-[8px] font-bold truncate px-2">{imageFile.name}</span>
                                                                ) : (
                                                                    <div className="flex flex-col items-center justify-center group-hover:scale-110 transition-transform">
                                                                        <ImageIcon className="w-5 h-5 mb-1 text-muted-foreground" />
                                                                        <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground italic">Main</p>
                                                                    </div>
                                                                )}
                                                                <Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="hidden" />
                                                            </label>
                                                        </div>

                                                        {/* Additional Images Upload */}
                                                        <div className="space-y-2">
                                                            <Label className="text-[8px] uppercase tracking-widest opacity-60">Add Files ({additionalImageFiles.length})</Label>
                                                            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border/20 rounded-2xl cursor-pointer bg-muted/20 hover:bg-muted/30 transition-all group">
                                                                <div className="flex flex-col items-center justify-center group-hover:scale-110 transition-transform">
                                                                    <Plus className="w-5 h-5 mb-1 text-muted-foreground" />
                                                                    <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground italic">Upload 10+</p>
                                                                </div>
                                                                <Input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    multiple
                                                                    onChange={e => {
                                                                        if (e.target.files) {
                                                                            setAdditionalImageFiles(prev => [...prev, ...Array.from(e.target.files!)]);
                                                                        }
                                                                    }}
                                                                    className="hidden"
                                                                />
                                                            </label>
                                                        </div>
                                                    </div>

                                                    {/* Files List Preview */}
                                                    {additionalImageFiles.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                                            {additionalImageFiles.map((file, i) => (
                                                                <div key={i} className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 text-primary rounded-lg border border-primary/20">
                                                                    <span className="text-[8px] font-bold truncate max-w-[60px]">{file.name}</span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setAdditionalImageFiles(prev => prev.filter((_, idx) => idx !== i))}
                                                                        className="hover:text-red-500 transition-colors"
                                                                    >
                                                                        <X className="w-2.5 h-2.5" />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                            <button
                                                                type="button"
                                                                onClick={() => setAdditionalImageFiles([])}
                                                                className="text-[8px] font-black uppercase text-muted-foreground hover:text-red-500 underline underline-offset-2 ml-1"
                                                            >
                                                                Clear All
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className="pt-2">
                                                        <Label className="text-[8px] uppercase tracking-widest opacity-60 mb-1 block">Image URLs (Manual)</Label>
                                                        <Textarea
                                                            value={formData.images ? formData.images.join('\n') : ""}
                                                            onChange={(e) => setFormData({ ...formData, images: e.target.value.split('\n').filter(x => x.trim()) })}
                                                            className="neu-input min-h-[60px] text-[10px]"
                                                            placeholder="https://example.com/image.jpg"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Category Form */}
                                    {activeTab === "categories" && (
                                        <Input required value={formData.name || ""} onChange={e => setFormData({ ...formData, name: e.target.value })} className="rounded-2xl bg-muted/50 border-transparent h-12" placeholder="Category Name" />
                                    )}

                                    {/* Coupon Form */}
                                    {activeTab === "coupons" && (
                                        <>
                                            <Input
                                                required
                                                value={formData.code || ""}
                                                onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                                className="rounded-2xl bg-muted/50 border-transparent h-12 font-black tracking-widest uppercase"
                                                placeholder="CODE (e.g. HYPE20)"
                                            />
                                            <div className="space-y-2">
                                                <Label>Discount Percentage (%)</Label>
                                                <Input
                                                    required
                                                    type="number"
                                                    min="1"
                                                    max="100"
                                                    value={formData.discountPercent || ""}
                                                    onChange={e => setFormData({ ...formData, discountPercent: e.target.value })}
                                                    className="rounded-2xl bg-muted/50 border-transparent h-12"
                                                    placeholder="20"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Expiration Date (Optional)</Label>
                                                <Input
                                                    type="date"
                                                    value={formData.expiryDate || ""}
                                                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                                                    className="rounded-2xl bg-muted/50 border-transparent h-12"
                                                />
                                            </div>
                                        </>
                                    )}

                                    {/* Fulfillment Form */}
                                    {modalMode === "fulfill" && (
                                        <>
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label className="text-xs font-black uppercase tracking-widest opacity-50">Carrier</Label>
                                                    <Input
                                                        required
                                                        value={formData.carrier || ""}
                                                        onChange={e => setFormData({ ...formData, carrier: e.target.value })}
                                                        className="rounded-2xl bg-muted/50 border-transparent h-12"
                                                        placeholder="e.g. DHL, FedEx, UPS"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-xs font-black uppercase tracking-widest opacity-50">Tracking Number</Label>
                                                    <Input
                                                        required
                                                        value={formData.trackingNumber || ""}
                                                        onChange={e => setFormData({ ...formData, trackingNumber: e.target.value })}
                                                        className="rounded-2xl bg-muted/50 border-transparent h-12"
                                                        placeholder="1Z999AA10123456784"
                                                    />
                                                </div>
                                                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-3">
                                                    <Activity className="w-4 h-4 text-primary mt-0.5" />
                                                    <p className="text-[10px] font-bold text-primary/70 italic leading-tight uppercase tracking-tighter">
                                                        Heads up! Marking as shipped will lock these details and notify the customer.
                                                    </p>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    <Button type="submit" disabled={loading} className="neu-btn w-full h-14 text-lg font-black tracking-widest border-none mt-6">
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (modalMode === "fulfill" ? "CONFIRM SHIPMENT" : "SAVE CHANGES")}
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
}

