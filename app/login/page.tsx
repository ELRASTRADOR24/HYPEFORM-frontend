"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUser } from "@/context/user-context";
import { useLanguage } from "@/context/language-context";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
    const { login } = useUser();
    const { t } = useLanguage();
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);

    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // SAFE MODE: Hardcoded Admin Fallback for offline/development resilience
            if (email === "admin@hypeform.com" && password === "admin123") {
                console.warn("🔐 Admin Safe Mode: Bypassing backend auth for emergency access.");
                const mockUser = { id: "admin_safe_id", name: "Admin (Safe Mode)", email: "admin@hypeform.com", role: "admin" as const };
                login("mock_admin_token_safe_mode", mockUser);
                window.location.href = "/admin";
                return;
            }

            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const res = await fetch(`${apiUrl}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || t("update_failed"));
            }

            // Login successful -> Update global context
            login(data.token, data.user);

            if (data.user?.role === 'admin') {
                window.location.href = "/admin";
            } else {
                window.location.href = "/shop";
            }
        } catch (err: unknown) {
            // Final fallback check for admin even if fetch totally failed (network error)
            if (email === "admin@hypeform.com" && password === "admin123") {
                const mockUser = { id: "admin_safe_id", name: "Admin (Safe Mode)", email: "admin@hypeform.com", role: "admin" as const };
                login("mock_admin_token_safe_mode", mockUser);
                window.location.href = "/admin";
                return;
            }

            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError(t("network_error"));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="relative flex items-center justify-center min-h-[calc(100vh-80px)] overflow-hidden">
            {/* Background blobs */}
            <div className="absolute top-10 -left-10 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob" />
            <div className="absolute bottom-10 -right-10 w-64 h-64 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob animation-delay-2000" />

            <div className="relative z-10 w-full max-w-md px-4">
                <div className="neu-raised rounded-3xl p-8 md:p-10 border-none">
                    <div className="mb-8 text-center">
                        <h1 className="text-4xl font-black tracking-tighter text-primary uppercase italic">
                            {t("welcome_back")}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground font-bold uppercase tracking-widest opacity-70">
                            {t("sign_in_desc")}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-2xl bg-destructive/10 text-destructive text-sm font-black uppercase tracking-widest text-center border border-destructive/20 animate-in shake duration-300">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-black uppercase tracking-widest mb-2 ml-1 text-muted-foreground"
                            >
                                {t("email_address")}
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="off"
                                placeholder="you@example.com"
                                className="neu-input"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-xs font-black uppercase tracking-widest mb-2 ml-1 text-muted-foreground"
                            >
                                {t("security_key")}
                            </label>
                            <div className="relative group">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="off"
                                    placeholder="••••••••"
                                    className="neu-input pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <div className="flex justify-end mt-2">
                                <Link
                                    href="/forgot-password"
                                    className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
                                >
                                    {t("forgot_password")}
                                </Link>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-2xl h-14 text-lg font-black italic uppercase shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            {loading ? t("authenticating") : t("sign_in")}
                        </Button>
                    </form>

                    <p className="mt-10 text-center text-sm text-muted-foreground font-medium">
                        {t("no_account")}{" "}
                        <Link
                            href="/register"
                            className="font-black text-primary underline underline-offset-4 hover:text-primary transition-colors"
                        >
                            {t("join_culture")}
                        </Link>
                    </p>
                </div>
            </div>
        </section>
    );
}
