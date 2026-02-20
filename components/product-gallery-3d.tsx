"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProductGallery3DProps {
    images: string[];
    productName: string;
}

export const ProductGallery3D: React.FC<ProductGallery3DProps> = ({ images, productName }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

    const handleNext = () => {
        setIsZoomed(false);
        setActiveIndex((prev) => (prev + 1) % images.length);
    };

    const handlePrev = () => {
        setIsZoomed(false);
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const getPosition = (index: number) => {
        const diff = (index - activeIndex + images.length) % images.length;

        // Central item
        if (diff === 0) return "center";

        // Immediate right
        if (diff === 1 || diff === -images.length + 1) return "right";

        // Immediate left
        if (diff === images.length - 1 || diff === -1) return "left";

        return "hidden";
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isZoomed) return;
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setMousePos({ x, y });
    };

    // Listen to escape key to close zoom
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsZoomed(false);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div className="relative w-full h-[580px] mb-12 flex items-center justify-center perspective-1000">
            {/* Darker Backdrop blur when zoomed for better contrast */}
            {isZoomed && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xl transition-opacity duration-500"
                    onClick={() => setIsZoomed(false)}
                />
            )}

            <div className={cn(
                "relative w-full max-w-4xl h-[520px] flex items-center justify-center transition-all duration-500",
                isZoomed ? "z-50" : "z-10"
            )}>
                <AnimatePresence>
                    {images.map((img, index) => {
                        const position = getPosition(index);
                        if (position === "hidden") return null;

                        let x = 0;
                        let scale = 1;
                        let zIndex = 0;
                        let opacity = 1;
                        let rotateY = 0;

                        if (position === "center") {
                            x = 0;
                            scale = isZoomed ? 1.4 : 1;
                            zIndex = 10;
                            opacity = 1;
                            rotateY = 0;
                        } else if (position === "left") {
                            x = -220; // Spread further out
                            scale = 0.65; // Shrink slightly more
                            zIndex = 5;
                            opacity = isZoomed ? 0 : 0.5; // Hide when zoomed
                            rotateY = 35; // Softer angle
                        } else if (position === "right") {
                            x = 220; // Spread further out
                            scale = 0.65; // Shrink slightly more
                            zIndex = 5;
                            opacity = isZoomed ? 0 : 0.5; // Hide when zoomed
                            rotateY = -35; // Softer angle
                        }

                        // When zoomed, we want the image to escape its container crop constraints
                        const isCenterZoom = position === "center" && isZoomed;

                        return (
                            <motion.div
                                key={img}
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{
                                    x: isCenterZoom ? 0 : x,
                                    scale: isCenterZoom ? 1 : scale, // Let the CSS width/aspect handle the size
                                    opacity,
                                    rotateY: isCenterZoom ? 0 : rotateY,
                                    zIndex: isCenterZoom ? 50 : zIndex,
                                }}
                                transition={{
                                    duration: 0.7,
                                    ease: [0.32, 0.72, 0, 1], // Custom extremely smooth spring-like ease
                                }}
                                className={cn(
                                    "absolute rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-black/10 to-transparent border border-white/5",
                                    position === "center" ? (isZoomed ? "cursor-zoom-out shadow-[0_0_80px_rgba(0,0,0,0.8)]" : "cursor-zoom-in neu-flat") : "cursor-pointer drop-shadow-2xl",
                                    isCenterZoom ? "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] md:w-[650px] h-[90vw] md:h-[650px] max-h-[80vh] m-0" : "w-[300px] md:w-[380px] h-[375px] md:h-[475px]"
                                )}
                                onClick={() => {
                                    if (position === "left") {
                                        setActiveIndex(index);
                                        setTimeout(() => setIsZoomed(true), 350);
                                    } else if (position === "right") {
                                        setActiveIndex(index);
                                        setTimeout(() => setIsZoomed(true), 350);
                                    } else if (position === "center") {
                                        setIsZoomed(!isZoomed);
                                    }
                                }}
                                onMouseMove={position === "center" ? handleMouseMove : undefined}
                                style={isCenterZoom ? {} : {
                                    transformStyle: "preserve-3d",
                                }}
                            >
                                <div className={cn("relative w-full h-full", position === "center" && !isZoomed ? "product-image-glow" : "")}>
                                    <Image
                                        src={img}
                                        alt={`${productName} view ${index + 1}`}
                                        fill
                                        className={cn(
                                            "object-contain transition-transform duration-300 ease-out p-4",
                                            isCenterZoom ? "" : ""
                                        )}
                                        style={{
                                            transform: isCenterZoom ? `scale(1.8) translate(${(50 - mousePos.x) / 5}%, ${(50 - mousePos.y) / 5}%)` : 'scale(1)',
                                            transformOrigin: 'center center'
                                        }}
                                        priority={position === "center"}
                                    />
                                    {/* Glossy overlay for depth - hide when zoomed */}
                                    {!isCenterZoom && <div className="absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-black/30 pointer-events-none mix-blend-overlay" />}
                                </div>

                                {/* Reflection Effect - hide when zoomed */}
                                {position === "center" && !isZoomed && (
                                    <div className="absolute top-[100%] left-0 w-full h-[60%] opacity-20 pointer-events-none"
                                        style={{
                                            transform: 'scaleY(-1)',
                                            background: `url(${img})`,
                                            backgroundSize: 'contain',
                                            backgroundRepeat: 'no-repeat',
                                            backgroundPosition: 'center top',
                                            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0) 80%)',
                                            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0) 80%)'
                                        }}
                                    />
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {/* Navigation Arrows - hide when zoomed */}
            <div className={cn(
                "absolute -bottom-6 left-0 right-0 flex justify-center gap-12 z-20 transition-all duration-500",
                isZoomed ? "opacity-0 translate-y-8 pointer-events-none" : "opacity-100 translate-y-0"
            )}>
                <button onClick={handlePrev} className="w-16 h-16 rounded-full neu-flat hover:neu-pressed text-muted-foreground hover:text-primary flex items-center justify-center transition-all duration-300 border border-white/10">
                    <ChevronLeft className="w-8 h-8 mr-1" />
                </button>
                <button onClick={handleNext} className="w-16 h-16 rounded-full neu-flat hover:neu-pressed text-muted-foreground hover:text-primary flex items-center justify-center transition-all duration-300 border border-white/10">
                    <ChevronRight className="w-8 h-8 ml-1" />
                </button>
            </div>
        </div>
    );
};
