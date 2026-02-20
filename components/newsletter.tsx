"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, CheckCircle, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/language-context";

export function Newsletter() {
    const { t } = useLanguage();
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setStatus("loading");

        try {
            // Simulator API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            // In real prod, fetch('/api/subscribe', { method: 'POST', body: JSON.stringify({ email }) })
            console.log("Subscribed:", email);

            setStatus("success");
            setEmail("");
        } catch (error) {
            setStatus("error");
        }
    };

    return (
        <div className="w-full max-w-md mx-auto">
            {status === "success" ? (
                <div className="neu-flat p-6 rounded-2xl text-center animate-fade-in-up">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-2" />
                    <h3 className="font-bold text-lg">You're on the list!</h3>
                    <p className="text-sm text-muted-foreground">Watch your inbox for exclusive drops.</p>
                    <Button variant="ghost" size="sm" onClick={() => setStatus("idle")} className="mt-4">
                        Register another email
                    </Button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="relative group">
                    <div className="flex gap-3">
                        <input
                            type="email"
                            placeholder="Enter your email..."
                            className="neu-input pl-6 pr-14 h-14"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={status === "loading"}
                            required
                        />
                        <button
                            type="submit"
                            className="neu-icon-btn absolute right-1 top-1 h-12 w-12 hover:text-primary"
                            disabled={status === "loading"}
                        >
                            {status === "loading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                        </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-4 text-center font-bold uppercase tracking-widest opacity-80">
                        Join 25,000+ hypebeasts. No spam.
                    </p>
                </form>
            )}
        </div>
    );
}
