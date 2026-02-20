"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, ArrowLeft, Send, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export default function ForgotPasswordPage() {
    const [email, setEmail] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);
    const [isSuccess, setIsSuccess] = React.useState(false);
    const [error, setError] = React.useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Something went wrong");
            }

            setIsSuccess(true);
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
                <div className="neu-flat rounded-[3rem] p-8 md:p-12 relative overflow-hidden">
                    <Link
                        href="/login"
                        className="absolute top-8 left-8 p-3 rounded-2xl neu-raised hover:neu-pressed transition-all group"
                    >
                        <ArrowLeft className="w-4 h-4 text-primary group-hover:-translate-x-1 transition-transform" />
                    </Link>

                    <div className="text-center mt-12 mb-8">
                        <div className="inline-flex h-16 w-16 rounded-3xl bg-primary/10 items-center justify-center text-primary mb-6 neu-inset">
                            {isSuccess ? <CheckCircle2 className="w-8 h-8" /> : <Mail className="w-8 h-8" />}
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter uppercase italic leading-none">
                            {isSuccess ? "Email Envoyé" : "Oubli de Code ?"}
                        </h1>
                        <p className="text-xs text-muted-foreground mt-4 font-bold uppercase tracking-widest opacity-60">
                            {isSuccess
                                ? "Check tes mails pour sécuriser ton drop."
                                : "On va t'aider à récupérer ton accès VIP."}
                        </p>
                    </div>

                    {!isSuccess ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] ml-2 opacity-50">Email Address</label>
                                <div className="relative group">
                                    <Input
                                        type="email"
                                        placeholder="HYPE@EXAMPLE.COM"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-14 rounded-2xl bg-muted/30 border-none neu-inset focus-visible:ring-1 focus-visible:ring-primary pl-12 font-bold uppercase placeholder:opacity-30"
                                    />
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                </div>
                            </div>

                            {error && (
                                <p className="text-[10px] font-black uppercase text-destructive text-center">{error}</p>
                            )}

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-14 rounded-2xl neu-raised text-primary font-black italic tracking-widest uppercase hover:scale-[1.02] active:scale-[0.98] transition-all"
                            >
                                {isLoading ? "PROCESSING..." : "RECUPÉRER L'ACCÈS"}
                                {!isLoading && <Send className="ml-2 w-4 h-4" />}
                            </Button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <p className="text-sm text-center text-muted-foreground font-medium bg-muted/30 p-6 rounded-3xl border border-border/5">
                                Un lien de réinitialisation a été envoyé à <strong className="text-foreground">{email}</strong>. Il expire dans 10 minutes.
                            </p>
                            <Button
                                asChild
                                variant="ghost"
                                className="w-full h-14 rounded-2xl font-black italic tracking-tight opacity-40 hover:opacity-100 uppercase"
                            >
                                <Link href="/login">Retour au login</Link>
                            </Button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
