"use client";

import { motion } from "framer-motion";
import { Outfit } from "next/font/google";

// Outfit: Modern, rounded sans-serif. 
// Using Bold (700) for "softer" look than Black (900).
const outfit = Outfit({
    subsets: ["latin"],
    weight: ["700"],
});

export const LogoWithText = ({ className = "" }: { className?: string }) => {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <motion.div
                className="relative cursor-pointer group"
                whileHover="hover"
            >
                {/* Base Text (Black/White - Smooth transition) */}
                <span className={`${outfit.className} text-xl md:text-2xl font-bold tracking-tight text-foreground transition-colors duration-300 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:via-pink-500 group-hover:to-orange-400`}>
                    HYPEFORM
                </span>
            </motion.div>
        </div>
    );
};

export const Logo = LogoWithText;
