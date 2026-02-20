"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useUser } from "./user-context";
import { usePathname, useRouter } from "next/navigation";

// Define the shape of our settings
type SystemSettings = {
    maintenanceMode: boolean;
    maintenanceMessage: string;
    maintenanceEndTime?: string;
    hiddenPages: string[];
    panicModeExceptions: string[];
    announcementBar: {
        active: boolean;
        message: string;
        bgColor: string;
        textColor: string;
    };
};

// Create Context
const SettingsContext = createContext<{
    settings: SystemSettings | null;
    refreshSettings: () => void;
}>({
    settings: null,
    refreshSettings: () => { },
});

// SINGLE Provider Component
export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<SystemSettings | null>(null);
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const pathname = usePathname();

    const fetchSettings = async () => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const res = await fetch(`${apiUrl}/api/settings`);
            if (res.ok) {
                const data = await res.json();
                setSettings(data);
            }
        } catch (err) {
            console.warn("⚠️ Settings Context: Backend unreachable. Using default safe configuration.");
            // Default configuration if backend is down
            setSettings({
                maintenanceMode: false,
                maintenanceMessage: "HYPEFORM is currently undergoing maintenance.",
                hiddenPages: [],
                panicModeExceptions: ['/'],
                announcementBar: {
                    active: false,
                    message: "Welcome to HYPEFORM",
                    bgColor: "#000000",
                    textColor: "#ffffff"
                }
            });
        }
    };

    useEffect(() => {
        fetchSettings();
        const interval = setInterval(fetchSettings, 30000);
        return () => clearInterval(interval);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Panic Mode / Maintenance Guard
    useEffect(() => {
        if (!settings || userLoading) return;

        const isMaintenancePage = pathname === "/maintenance";
        const isAdmin = user?.role === "admin";

        // Define which pages are allowed during Panic Mode
        // Default to just the landing page ('/') if not specified
        const allowedPages = settings.panicModeExceptions || ['/'];
        const isException = allowedPages.includes(pathname);

        // Debug log (optional, remove in prod)
        // console.log({ pathname, maintenanceMode: settings.maintenanceMode, isAdmin, isException });

        if (isAdmin) {
            // Admin can see everything. 
            // If they are on the maintenance page but maintenance is OFF, redirect them home.
            if (isMaintenancePage && !settings.maintenanceMode) {
                router.push("/");
            }
            return;
        }

        // Logic for regular users
        if (settings.maintenanceMode) {
            // If Panic Mode is ON
            // Redirect to maintenance unless it's an allowed page or we are already there
            if (!isMaintenancePage && !isException) {
                router.push("/maintenance");
            }
        } else {
            // If Panic Mode is OFF
            // Check if THIS specific page is hidden individually
            const cleanPath = pathname.replace(/\/$/, '') || '/';
            const isHidden = settings.hiddenPages?.includes(cleanPath);

            if (isHidden && !isAdmin) {
                router.push("/maintenance");
                return;
            }

            // If they are on maintenance page, kick them out
            if (isMaintenancePage) {
                router.push("/");
            }
        }
    }, [settings, user, userLoading, pathname, router]);

    return (
        <SettingsContext.Provider value={{ settings, refreshSettings: fetchSettings }}>
            {/* Announcement Bar - Only show if active and NOT on maintenance page */}
            {settings?.announcementBar?.active && !pathname.includes('/maintenance') && (
                <div
                    className="w-full py-2 text-center text-xs md:text-sm font-bold uppercase tracking-widest z-50 relative animate-in slide-in-from-top-1"
                    style={{
                        backgroundColor: settings.announcementBar.bgColor || "#000",
                        color: settings.announcementBar.textColor || "#fff"
                    }}
                >
                    {settings.announcementBar.message}
                </div>
            )}

            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => useContext(SettingsContext);
