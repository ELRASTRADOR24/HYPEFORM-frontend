"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUser } from "@/context/user-context";
import { useLanguage } from "@/context/language-context";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
    const { login } = useUser();
    const { t } = useLanguage();
    const [name, setName] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [confirmPassword, setConfirmPassword] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [success, setSuccess] = React.useState(false);

    // Regex Patterns
    const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const PASSWORD_REGEX = /^.{6,}$/; // Simple min 6 chars

    const validateForm = () => {
        if (!name.trim()) return t("full_name") + " is required";
        if (!EMAIL_REGEX.test(email)) return t("network_error");
        if (!PASSWORD_REGEX.test(password)) return t("password_placeholder");
        if (password !== confirmPassword) return t("password_verification") + " mismatch";
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const res = await fetch(`${apiUrl}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || t("update_failed"));
            }

            // Register successful -> Show success message (No auto-login)
            setSuccess(true);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <section className="relative flex items-center justify-center min-h-[calc(100vh-80px)] overflow-hidden">
                <div className="absolute top-10 -right-10 w-64 h-64 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
                <div className="absolute bottom-10 -left-10 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />

                <div className="relative z-10 w-full max-w-md px-4">
                    <div className="neu-raised rounded-3xl p-8 md:p-10 text-center border-none">
                        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
                            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-black tracking-tighter mb-4 text-primary">
                            {t("register_success_title")}
                        </h1>
                        <p className="text-muted-foreground mb-8">
                            {t("register_success_desc")}
                        </p>
                        <Link href="/login">
                            <Button className="w-full rounded-xl h-12 text-base font-bold">
                                {t("proceed_login")}
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="relative flex items-center justify-center min-h-[calc(100vh-80px)] overflow-hidden">
            {/* Background blobs */}
            <div className="absolute top-10 -right-10 w-64 h-64 bg-yellow-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
            <div className="absolute bottom-10 -left-10 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />

            <div className="relative z-10 w-full max-w-md px-4">
                <div className="neu-raised rounded-3xl p-8 md:p-10 border-none">
                    <div className="mb-8 text-center">
                        <h1 className="text-3xl font-black tracking-tighter text-primary">
                            {t("join_hypeform")}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {t("create_account_desc")}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium text-center border border-destructive/20">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
                        <div>
                            <label htmlFor="name" className="block text-sm font-bold mb-1 ml-1 text-muted-foreground">
                                {t("full_name")}
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                autoComplete="off"
                                placeholder="John Doe"
                                className="neu-input w-full"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-bold mb-1 ml-1 text-muted-foreground"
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
                                className="neu-input w-full"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-bold mb-1 ml-1 text-muted-foreground"
                            >
                                {t("password")}
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="off"
                                    placeholder="••••••••"
                                    className="neu-input w-full pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm font-bold mb-1 ml-1 text-muted-foreground"
                            >
                                {t("password_verification")}
                            </label>
                            <div className="relative">
                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    autoComplete="off"
                                    placeholder="••••••••"
                                    className={cn("neu-input w-full pr-12",
                                        password && confirmPassword && password !== confirmPassword ? "border-destructive focus:border-destructive ring-destructive/20" : ""
                                    )}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl h-12 text-base font-bold mt-2"
                        >
                            {loading ? t("creating_account") : t("join_hypeform")}
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-sm text-muted-foreground">
                        {t("already_account")}{" "}
                        <Link
                            href="/login"
                            className="font-bold text-primary underline-offset-4 hover:underline"
                        >
                            {t("sign_in")}
                        </Link>
                    </p>
                </div>
            </div>
        </section>
    );
}
