"use client";

import { useSettings } from "@/context/settings-context";
import { formatDistanceToNow } from "date-fns";

export default function MaintenancePage() {
    const { settings } = useSettings();

    return (
        <div className="relative min-h-screen flex flex-col items-center justify-center bg-black text-white overflow-hidden p-6 text-center font-mono">
            {/* Glitchy Background */}
            <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] opacity-10 bg-cover bg-center pointer-events-none mix-blend-screen" />
            <div className="absolute inset-0 bg-red-900/20 mix-blend-overlay" />

            <div className="relative z-10 max-w-4xl w-full space-y-8 animate-in fade-in zoom-in duration-300">
                {/* 404 Visual */}
                <div className="relative inline-block mb-8">
                    <h1 className="text-[8rem] md:text-[12rem] font-black tracking-tighter leading-none text-red-600 animate-pulse select-none glitch" data-text="404">
                        404
                    </h1>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black px-4 rotate-12 border border-red-600">
                        <span className="text-xl md:text-3xl font-bold text-red-600 uppercase tracking-[0.5em]">System Failure</span>
                    </div>
                </div>

                {/* Content */}
                <div className="space-y-6 max-w-2xl mx-auto backdrop-blur-sm bg-black/50 p-8 rounded-xl border border-red-900/50">
                    <h2 className="text-2xl md:text-4xl font-bold tracking-tight uppercase text-red-500">
                        {settings?.maintenanceMessage || "CRITICAL SYSTEM ERROR"}
                    </h2>
                    <div className="h-px w-full bg-red-900/50 my-4" />
                    <p className="text-red-400/80 text-lg md:text-xl font-medium leading-relaxed font-mono">
                        The requested resource is currently unavailable due to a scheduled security protocol update.
                        <br />
                        Access is strictly limited to administrative personnel.
                    </p>
                </div>

                {/* Time Indicator if present */}
                {settings?.maintenanceEndTime && (
                    <div className="inline-block border border-red-900/30 bg-red-950/20 px-8 py-4 rounded-lg backdrop-blur-md">
                        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-500/70 mb-1">System Restoration ETA</p>
                        <p className="text-xl md:text-2xl font-mono text-red-500 animate-pulse">
                            {new Date(settings.maintenanceEndTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(settings.maintenanceEndTime).toLocaleDateString()}
                        </p>
                    </div>
                )}

                {/* Footer Brand */}
                <div className="pt-12">
                    <p className="text-[10px] font-bold tracking-[0.5em] uppercase text-red-900/50 select-none">
                        HYPEFORM • PANIC PROTOCOL • 2026
                    </p>
                </div>
            </div>

            <style jsx>{`
                .glitch {
                    position: relative;
                }
                .glitch::before,
                .glitch::after {
                    content: attr(data-text);
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                }
                .glitch::before {
                    left: 2px;
                    text-shadow: -1px 0 #00ffff;
                    clip: rect(44px, 450px, 56px, 0);
                    animation: glitch-anim 5s infinite linear alternate-reverse;
                }
                .glitch::after {
                    left: -2px;
                    text-shadow: -1px 0 #ff00ff;
                    clip: rect(44px, 450px, 56px, 0);
                    animation: glitch-anim2 5s infinite linear alternate-reverse;
                }
                @keyframes glitch-anim {
                    0% { clip: rect(42px, 9999px, 44px, 0); }
                    5% { clip: rect(12px, 9999px, 59px, 0); }
                    10% { clip: rect(48px, 9999px, 29px, 0); }
                    15.0% { clip: rect(42px, 9999px, 73px, 0); }
                    20% { clip: rect(63px, 9999px, 27px, 0); }
                    25% { clip: rect(34px, 9999px, 55px, 0); }
                    30.0% { clip: rect(86px, 9999px, 73px, 0); }
                    35% { clip: rect(20px, 9999px, 20px, 0); }
                    40% { clip: rect(26px, 9999px, 60px, 0); }
                    45% { clip: rect(25px, 9999px, 66px, 0); }
                    50% { clip: rect(57px, 9999px, 98px, 0); }
                    55.0% { clip: rect(5px, 9999px, 46px, 0); }
                    60.0% { clip: rect(82px, 9999px, 31px, 0); }
                    65% { clip: rect(54px, 9999px, 27px, 0); }
                    70% { clip: rect(28px, 9999px, 99px, 0); }
                    75% { clip: rect(45px, 9999px, 69px, 0); }
                    80% { clip: rect(23px, 9999px, 85px, 0); }
                    85.0% { clip: rect(54px, 9999px, 84px, 0); }
                    90% { clip: rect(45px, 9999px, 47px, 0); }
                    95% { clip: rect(37px, 9999px, 20px, 0); }
                    100% { clip: rect(4px, 9999px, 61px, 0); }
                }
                @keyframes glitch-anim2 {
                    0% { clip: rect(65px, 9999px, 100px, 0); }
                    5% { clip: rect(52px, 9999px, 74px, 0); }
                    10% { clip: rect(79px, 9999px, 85px, 0); }
                    15.0% { clip: rect(75px, 9999px, 5px, 0); }
                    20% { clip: rect(67px, 9999px, 61px, 0); }
                    25% { clip: rect(14px, 9999px, 79px, 0); }
                    30.0% { clip: rect(1px, 9999px, 66px, 0); }
                    35% { clip: rect(86px, 9999px, 30px, 0); }
                    40% { clip: rect(23px, 9999px, 98px, 0); }
                    45% { clip: rect(85px, 9999px, 72px, 0); }
                    50% { clip: rect(71px, 9999px, 75px, 0); }
                    55.0% { clip: rect(2px, 9999px, 48px, 0); }
                    60.0% { clip: rect(30px, 9999px, 16px, 0); }
                    65% { clip: rect(59px, 9999px, 50px, 0); }
                    70% { clip: rect(41px, 9999px, 62px, 0); }
                    75% { clip: rect(2px, 9999px, 82px, 0); }
                    80% { clip: rect(47px, 9999px, 73px, 0); }
                    85.0% { clip: rect(3px, 9999px, 27px, 0); }
                    90% { clip: rect(26px, 9999px, 55px, 0); }
                    95% { clip: rect(42px, 9999px, 97px, 0); }
                    100% { clip: rect(38px, 9999px, 49px, 0); }
                }
            `}</style>
        </div>
    );
}
