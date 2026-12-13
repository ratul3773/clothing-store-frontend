"use client";

import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

type Props = {
  value: [number, number];
  onChange: (value: [number, number]) => void;
  min: number;
  max: number;
  step?: number;
  isAdmin?: boolean;
  className?: string;
};

function Slider({ value, onChange, min, max, step = 100, isAdmin = false, className }: Props) {
  return (
    <SliderPrimitive.Root
      className={cn("relative flex h-6 w-full touch-none items-center", className)}
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => onChange([next[0], next[1]])}
    >
      <SliderPrimitive.Track
        className={cn("relative h-[3px] grow", isAdmin ? "bg-border" : "bg-foreground/20")}
      >
        <SliderPrimitive.Range className="absolute h-full bg-accent" />
      </SliderPrimitive.Track>
      {[0, 1].map((index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={index ? "Max price" : "Min price"}
          className={cn(
            "block h-5 w-5 rounded-full border-2 border-foreground bg-card",
            !isAdmin && "transition-transform hover:scale-125 focus-visible:scale-125",
            isAdmin && "border-primary",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export default Slider;
