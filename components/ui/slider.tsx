import * as React from "react"
import { cn } from "@/lib/utils"

interface SliderProps extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
    value?: number[];
    onValueChange?: (value: number[]) => void;
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
    ({ className, value, onValueChange, ...props }, ref) => {
        return (
            <input
                type="range"
                className={cn(
                    "w-full h-3 bg-muted rounded-full appearance-none cursor-pointer accent-primary",
                    "neu-inset focus-visible:ring-2 focus-visible:ring-primary/20 transition-all",
                    className
                )}
                value={value?.[0] ?? 0}
                onChange={(e) => {
                    onValueChange?.([Number(e.target.value)]);
                }}
                ref={ref}
                {...props}
            />
        )
    }
)
Slider.displayName = "Slider"

export { Slider }
