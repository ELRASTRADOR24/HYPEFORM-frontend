"use client";

import { Scale, Building2, Mail, MapPin, Globe } from "lucide-react";

export default function MentionsLegalesPage() {
    return (
        <div className="container mx-auto py-12 md:py-24 px-4 max-w-4xl">
            <header className="mb-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6 neu-inset">
                    <Scale className="h-8 w-8" />
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 uppercase">
                    Mentions <span className="text-gradient">Légales</span>
                </h1>
                <p className="text-xl text-muted-foreground uppercase tracking-widest font-black italic opacity-60">
                    Identification & Transparence
                </p>
            </header>

            <div className="neu-flat rounded-[40px] p-8 md:p-12 space-y-12 border-none">
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <Building2 className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-black tracking-tighter uppercase italic">Éditeur du Site</h2>
                    </div>
                    <div className="space-y-4 text-muted-foreground font-medium leading-relaxed">
                        <p>Le site <strong>HYPEFORM</strong> est édité par la société <strong>HYPEFORM SAS</strong>.</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-3xl neu-inset">
                                <span className="text-[10px] font-black uppercase text-primary tracking-[0.2em] block mb-2">Siège Social</span>
                                <div className="flex items-start gap-3">
                                    <MapPin className="h-4 w-4 shrink-0 mt-1" />
                                    <span>123 Avenue de la Mode,<br />75001 Paris, France</span>
                                </div>
                            </div>
                            <div className="p-6 rounded-3xl neu-inset">
                                <span className="text-[10px] font-black uppercase text-primary tracking-[0.2em] block mb-2">Identification</span>
                                <p>Siret : 800 000 000 00010<br />Capital social : 50 000 €<br />TVA : FR00800000000</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <Mail className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-black tracking-tighter uppercase italic">Contact</h2>
                    </div>
                    <p className="text-muted-foreground font-medium mb-4">Pour toute question, contactez notre équipe :</p>
                    <a href="mailto:contact@hypeform.com" className="inline-flex items-center gap-3 p-6 rounded-3xl neu-flat hover:neu-pressed transition-all w-full md:w-auto">
                        <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                            <Mail className="h-4 w-4" />
                        </div>
                        <span className="font-black italic tracking-tight">CONTACT@HYPEFORM.COM</span>
                    </a>
                </section>

                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <Globe className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-black tracking-tighter uppercase italic">Hébergement</h2>
                    </div>
                    <div className="p-8 rounded-[32px] neu-inset text-muted-foreground">
                        <p className="font-bold text-foreground mb-2">Vercel Inc.</p>
                        <p>440 N Barranca Ave #4133<br />Covina, CA 91723, USA</p>
                        <p className="mt-4 text-xs opacity-60">Le stockage des données est effectué sur des serveurs hautement sécurisés situés en Europe (données utilisateurs).</p>
                    </div>
                </section>

                <section className="pt-8 border-t border-border/20">
                    <p className="text-[10px] text-muted-foreground text-center font-bold tracking-widest uppercase italic">
                        © 2026 HYPEFORM SAS - Tous droits réservés
                    </p>
                </section>
            </div>
        </div>
    );
}
