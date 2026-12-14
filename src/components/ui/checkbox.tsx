"use client";

import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  isAdmin?: boolean;
  className?: string;
};

function Checkbox({ checked, onChange, label, id, disabled, isAdmin = false, className }: Props) {
  return (
    <label
      className={cn(
        "group flex cursor-pointer items-center gap-3 py-1.5 text-sm",
        isAdmin && "cursor-default py-0 text-[13px]",
        className,
      )}
    >
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange(value === true)}
        className={cn(
          "grid shrink-0 place-items-center border bg-card",
          "disabled:cursor-not-allowed disabled:opacity-50",
          isAdmin
            ? "h-4 w-4 rounded-sm border-border data-[state=checked]:border-primary data-[state=checked]:bg-primary"
            : "h-5 w-5 rounded-[2px] border-foreground/60 transition group-hover:border-accent data-[state=checked]:border-accent data-[state=checked]:bg-accent",
        )}
      >
        <CheckboxPrimitive.Indicator
          className={cn(isAdmin ? "text-primary-foreground" : "text-accent-foreground")}
        >
          <Check size={isAdmin ? 12 : 14} strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label}
    </label>
  );
}

export default Checkbox;
