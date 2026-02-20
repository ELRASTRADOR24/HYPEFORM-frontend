"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function BalloonButton() {
    const [unlocked, setUnlocked] = useState(false);

    useEffect(() => {
        const check = () => setUnlocked(!!localStorage.getItem("balloonMode"));
        check();
        window.addEventListener("storage", check);
        return () => window.removeEventListener("storage", check);
    }, []);

    if (!unlocked) return null;

    return (
        <Button
            asChild
            size="icon"
            className="absolute -right-12 top-0 rounded-full bg-pink-500 hover:bg-pink-600 animate-bounce shadow-lg"
            title="Go to Balloon Mode"
        >
            <Link href="/secret">
                🎈
            </Link>
        </Button>
    );
}
