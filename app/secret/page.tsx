"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles, X, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Types
type BalloonType = {
    id: number;
    x: number; // %
    y: number; // % (120 -> -20)
    color: string;
    scale: number;
    speed: number;
    wobble: number; // horizontal movement factor
    isGolden?: boolean;
};

type Particle = {
    id: number;
    x: number;
    y: number;
    color: string;
    angle: number;
};

export default function SecretPage() {
    const [balloons, setBalloons] = useState<BalloonType[]>([]);
    const [score, setScore] = useState(0);
    const [particles, setParticles] = useState<Particle[]>([]);
    const reqRef = useRef<number | null>(null);

    // Game Loop
    useEffect(() => {
        const colors = [
            "text-pink-500 fill-pink-500",
            "text-purple-500 fill-purple-500",
            "text-cyan-500 fill-cyan-500",
            "text-yellow-400 fill-yellow-400",
            "text-green-400 fill-green-400",
            "text-orange-500 fill-orange-500"
        ];

        let lastTime = Date.now();
        let spawnTimer = 0;

        const loop = () => {
            const now = Date.now();
            const dt = (now - lastTime) / 16; // Normalized to 60fps
            lastTime = now;

            // Update Balloons
            setBalloons(prev => {
                const next = prev.map(b => ({
                    ...b,
                    y: b.y - (b.speed * dt),
                    x: b.x + Math.sin(now / 500 + b.id) * (b.wobble * 0.05)
                })).filter(b => b.y > -20);

                return next;
            });

            // Spawn new balloons
            spawnTimer += dt;
            if (spawnTimer > 20) { // Spawn rate
                spawnTimer = 0;
                setBalloons(prev => {
                    if (prev.length > 30) return prev; // Max balloons
                    const isGolden = Math.random() > 0.98; // 2% chance
                    return [...prev, {
                        id: Math.random(),
                        x: Math.random() * 90 + 5,
                        y: 120,
                        color: isGolden ? "text-yellow-300 fill-yellow-300 drop-shadow-[0_0_15px_rgba(253,224,71,0.6)]" : colors[Math.floor(Math.random() * colors.length)],
                        scale: 0.5 + Math.random() * 0.8,
                        speed: (0.2 + Math.random() * 0.3) * (isGolden ? 1.5 : 1),
                        wobble: Math.random() * 2,
                        isGolden
                    }];
                });
            }

            reqRef.current = requestAnimationFrame(loop);
        };

        loop();
        return () => cancelAnimationFrame(reqRef.current!);
    }, []);

    const popBalloon = (b: BalloonType) => {
        // Add Score (Golden = 50, Normal = 1)
        setScore(prev => prev + (b.isGolden ? 50 : 1));

        // Spawn Particles
        const newParticles = Array.from({ length: 8 }).map((_, i) => ({
            id: Math.random(),
            x: b.x,
            y: b.y,
            color: b.color.split(" ")[1], // extracting fill class roughly or just use generic
            angle: (i / 8) * 360
        }));
        // Note: Implementing full particle system in React state is heavy, better to use CSS animation on removal
        // But let's try a simple visual trigger

        // Remove Balloon
        setBalloons(prev => prev.filter(item => item.id !== b.id));

        // Vibration
        if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(b.isGolden ? 50 : 10);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-sky-100 via-purple-100 to-pink-100 relative overflow-hidden font-mono selection:bg-pink-500 selection:text-white cursor-crosshair">

            {/* UI Layer */}
            <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-50 pointer-events-none">
                <div className="pointer-events-auto">
                    <Link href="/" className="group flex items-center gap-2 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border-2 border-white hover:scale-105 transition-transform">
                        <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:-translate-x-1 transition-transform" />
                        <span className="font-bold text-gray-600">EXIT</span>
                    </Link>
                </div>

                <div className="flex flex-col items-end gap-2 pointer-events-auto">
                    <div className="bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border-4 border-white flex items-center gap-3">
                        <div className="p-2 bg-yellow-100 rounded-full text-yellow-600">
                            <Trophy className="w-6 h-6" />
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Score</p>
                            <p className="text-3xl font-black text-gray-800 tabular-nums leading-none">
                                {score}
                            </p>
                        </div>
                    </div>
                    <p className="text-xs font-bold text-purple-400/80 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full backdrop-blur-sm">
                        High Score: {typeof window !== 'undefined' ? Math.max(Number(localStorage.getItem('balloonScore') || 0), score) : 0}
                    </p>
                </div>
            </div>

            {/* Background elements */}
            <div className="absolute inset-0 pointer-events-none opacity-30">
                <div className="absolute top-[20%] left-[10%] w-64 h-64 bg-purple-300 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-pink-300 rounded-full blur-[100px] animate-pulse delay-1000" />
            </div>

            {/* Balloons Layer */}
            <div className="absolute inset-0 z-10">
                <AnimatePresence>
                    {balloons.map((b) => (
                        <Balloon key={b.id} data={b} onPop={() => popBalloon(b)} />
                    ))}
                </AnimatePresence>
            </div>

            {/* Central Text (Behind balloons) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                <h1 className="text-[15vw] font-black text-white/40 tracking-tighter select-none leading-none mix-blend-overlay">
                    POP IT
                </h1>
            </div>
        </div>
    );
}

// Balloon Component
function Balloon({ data, onPop }: { data: BalloonType; onPop: () => void }) {
    return (
        <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: data.scale, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }} // Pop animation
            className="absolute cursor-pointer touch-none select-none z-10"
            style={{
                left: `${data.x}%`,
                bottom: `${data.y}%`,
                width: "100px",
                height: "120px",
                x: "-50%",
            }}
            onMouseDown={onPop} // Immediate feedback
            onTouchStart={onPop}
        >
            <svg
                viewBox="0 0 100 120"
                className={`w-full h-full drop-shadow-xl transition-transform active:scale-90 hover:scale-105 ${data.color}`}
                style={{
                    filter: "drop-shadow(0px 10px 20px rgba(0,0,0,0.15))"
                }}
            >
                {/* String */}
                <path d="M50 100 Q 45 110, 50 120" stroke="rgba(0,0,0,0.2)" strokeWidth="2" fill="none" />

                {/* Balloon Body */}
                <path d="M50 100 C 20 100, 0 70, 0 40 C 0 15, 25 0, 50 0 C 75 0, 100 15, 100 40 C 100 70, 80 100, 50 100 Z" fill="currentColor" />

                {/* Knot */}
                <path d="M46 100 L 54 100 L 50 105 Z" fill="currentColor" />

                {/* Highlight/Reflection for 3D effect */}
                <ellipse cx="30" cy="30" rx="10" ry="20" fill="white" fillOpacity="0.3" transform="rotate(-30 30 30)" />
            </svg>

            {/* Pop Particles (Visual only on exit - handled by AnimatePresence exit prop mostly, but we can add inner particles) */}
        </motion.div>
    );
}
