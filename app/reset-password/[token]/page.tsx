"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export default function ResetPasswordPage() {
    const [password, setPassword] = React.useState("");
    const [confirmPassword, setConfirmPassword] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isSuccess, setIsSuccess] = React.useState(false);
    const [error, setError] = React.useState("");

    const { token } = useParams();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch(`${API_URL}/api/auth/reset-password/${token}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Failed to reset password");
            }

            setIsSuccess(true);
            setTimeout(() => router.push("/login"), 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                <div className="neu-flat rounded-[3rem] p-8 md:p-12">
                    <div className="text-center mb-10">
                        <div className="inline-flex h-16 w-16 rounded-3xl bg-primary/10 items-center justify-center text-primary mb-6 neu-inset">
                            {isSuccess ? <CheckCircle2 className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter uppercase italic leading-none">
                            {isSuccess ? "C'EST TOUT BON" : "NOUVEAU CODE"}
                        </h1>
                        <p className="text-xs text-muted-foreground mt-4 font-bold uppercase tracking-widest opacity-60">
                            {isSuccess
                                ? "Ton mot de passe a été mis à jour."
                                : "Sécurise ton compte avec un mot de passe blindé."}
                        </p>
                    </div>

                    {!isSuccess ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] ml-2 opacity-50">New Password</label>
                                    <div className="relative group">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            className="h-14 rounded-2xl bg-muted/30 border-none neu-inset focus-visible:ring-1 focus-visible:ring-primary pl-12 font-bold uppercase placeholder:opacity-30"
                                        />
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] ml-2 opacity-50">Confirm Password</label>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                            className="h-14 rounded-2xl bg-muted/30 border-none neu-inset focus-visible:ring-1 focus-visible:ring-primary pl-12 font-bold uppercase placeholder:opacity-30"
                                        />
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
                                    <p className="text-[10px] font-black uppercase text-destructive">{error}</p>
                                </div>
                            )}

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-14 rounded-2xl neu-raised text-primary font-black italic tracking-widest uppercase hover:scale-[1.02] active:scale-[0.98] transition-all"
                            >
                                {isLoading ? "METANT À JOUR..." : "VALIDER LE DROP"}
                            </Button>
                        </form>
                    ) : (
                        <div className="text-center space-y-6">
                            <p className="text-sm text-muted-foreground font-medium bg-muted/30 p-6 rounded-3xl border border-border/5">
                                Redirection vers le login dans quelques instants...
                            </p>
                            <div className="flex justify-center">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
