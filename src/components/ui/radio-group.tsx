"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

type Option = { value: string; title: string; hint?: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  className?: string;
  isAdmin?: boolean;
};

function RadioGroup({ value, onChange, options, className, isAdmin = false }: Props) {
  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={onChange}
      className={cn("grid gap-3", className)}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          className={cn(
            "group relative flex items-center gap-4 border bg-card p-4 text-left",
            isAdmin
              ? "rounded-md border-border data-[state=checked]:border-primary data-[state=checked]:bg-primary/5"
              : "rounded-[3px] border-foreground/30 transition hover:border-foreground data-[state=checked]:border-accent data-[state=checked]:bg-accent/10",
          )}
        >
          <span
            className={cn(
              "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2",
              isAdmin
                ? "border-border group-data-[state=checked]:border-primary"
                : "border-foreground/60 group-data-[state=checked]:border-accent",
            )}
          >
            <RadioGroupPrimitive.Indicator
              className={cn(
                "h-2.5 w-2.5 rounded-full bg-accent",
                !isAdmin && "animate-[pop_.3s_ease]",
                isAdmin && "bg-primary",
              )}
            />
          </span>
          <span>
            <span className="block font-semibold">{option.title}</span>
            {option.hint && (
              <span className="block text-sm text-muted-foreground">{option.hint}</span>
            )}
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}

export default RadioGroup;
