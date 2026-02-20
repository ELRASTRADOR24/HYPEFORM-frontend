"use client";

import { FileText, Truck, RefreshCw, AlertCircle } from "lucide-react";

export default function TermsPage() {
    return (
        <div className="container mx-auto py-12 md:py-24 px-4 max-w-4xl">
            <header className="mb-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6 neu-inset">
                    <FileText className="h-8 w-8" />
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                    TERMS & <span className="text-gradient">CONDITIONS</span>
                </h1>
                <p className="text-xl text-muted-foreground">
                    Please read these terms carefully before using our service.
                </p>
            </header>

            <div className="neu-flat rounded-3xl p-8 md:p-12 space-y-10">
                <section>
                    <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        By accessing text or using the HYPEFORM website and services, you agree to be bound by these Terms. If you disagree with any part of the terms, then you may not access the Service.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <Truck className="h-6 w-6 text-primary" />
                        2. Shipping & Delivery
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                        We aim to process all orders within 24-48 hours. Shipping times vary by location. HYPEFORM is not liable for any delays caused by the courier service or customs clearance processes.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <RefreshCw className="h-6 w-6 text-primary" />
                        3. Returns & Refunds
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                        You have 30 days from the date of receipt to return an item. Items must be unused and in the same condition that you received them. Refunds will be processed to the original method of payment.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                        <AlertCircle className="h-6 w-6 text-primary" />
                        4. Limitation of Liability
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                        In no event shall HYPEFORM, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits.
                    </p>
                </section>

                <section className="pt-8 border-t border-border/50">
                    <p className="text-sm text-muted-foreground text-center">
                        HYPEFORM - 123 Streetwear Ave, Fashion District, NY 10001
                    </p>
                </section>
            </div>
        </div>
    );
}
