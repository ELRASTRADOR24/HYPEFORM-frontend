"use client";

import { ShieldCheck, Lock, Eye, Server } from "lucide-react";

export default function PrivacyPage() {
    return (
        <div className="container mx-auto py-12 md:py-24 px-4 max-w-4xl">
            <header className="mb-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6 neu-inset">
                    <ShieldCheck className="h-8 w-8" />
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                    PRIVACY <span className="text-gradient">POLICY</span>
                </h1>
                <p className="text-xl text-muted-foreground">
                    Last updated: February 18, 2026
                </p>
            </header>

            <div className="neu-flat rounded-3xl p-8 md:p-12 space-y-10">
                <section>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Eye className="h-6 w-6 text-primary" />
                        1. Information We Collect
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                        We collect information you provide directly to us, such as when you create an account, update your profile, make a purchase, or communicate with us. This may include your name, email address, shipping address, and payment information.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Server className="h-6 w-6 text-primary" />
                        2. How We Use Your Information
                    </h2>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-2">
                        <li>Process your orders and payments (via Stripe).</li>
                        <li>Send you order confirmations and shipping updates.</li>
                        <li>Respond to your comments and questions.</li>
                        <li>Monitor and analyze trends, usage, and activities.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Lock className="h-6 w-6 text-primary" />
                        3. Data Security
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                        We implement reasonable security measures to help protect your information. However, no security system is impenetrable and we cannot guarantee the security of our systems 100%. Your payment data is processed securely by Stripe and is never stored on our servers.
                    </p>
                </section>

                <section className="pt-8 border-t border-border/50">
                    <h3 className="text-lg font-bold mb-2">Contact Us</h3>
                    <p className="text-muted-foreground">
                        If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@hypeform.com" className="text-primary hover:underline">privacy@hypeform.com</a>.
                    </p>
                </section>
            </div>
        </div>
    );
}
