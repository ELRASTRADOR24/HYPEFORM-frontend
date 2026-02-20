"use client";

import * as React from "react";
import { Progress } from "@/components/ui/progress";
import { Truck, PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";

interface CartProgressProps {
    total: number;
    threshold?: number;
}

export function CartProgress({ total, threshold = 200 }: CartProgressProps) {
    const [progress, setProgress] = React.useState(0);
    const remaining = Math.max(0, threshold - total);
    const percentage = Math.min(100, (total / threshold) * 100);

    React.useEffect(() => {
        // Animate progress
        const timer = setTimeout(() => setProgress(percentage), 100);
        return () => clearTimeout(timer);
    }, [percentage]);

    const isUnlocked = total >= threshold;

    return (
        <div className="w-full space-y-3 mb-8 p-6 neu-inset rounded-2xl">
            <div className="flex items-center justify-between text-sm font-medium">
                <span className="flex items-center gap-2">
                    {isUnlocked ? (
                        <span className="text-green-600 flex items-center gap-2">
                            <PartyPopper className="h-4 w-4" />
                            Free Shipping Unlocked!
                        </span>
                    ) : (
                        <span className="text-muted-foreground flex items-center gap-2">
                            <Truck className="h-4 w-4" />
                            Add <span className="text-foreground font-bold">${remaining.toFixed(2)}</span> for free shipping
                        </span>
                    )}
                </span>
                <span className="text-xs text-muted-foreground">{percentage.toFixed(0)}%</span>
            </div>

            <div className="relative h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div
                    className={cn(
                        "h-full w-full flex-1 bg-primary transition-all duration-1000 ease-out",
                        isUnlocked ? "bg-green-500" : ""
                    )}
                    style={{ transform: `translateX(-${100 - (progress || 0)}%)` }}
                />
            </div>
        </div>
    );
}
