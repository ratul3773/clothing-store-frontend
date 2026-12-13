"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { Label } from "./label";

type Props = Omit<React.ComponentProps<typeof SwitchPrimitive.Root>, "onChange"> & {
  size?: "sm" | "default";
  label?: string;
  isAdmin?: boolean;
  onChange?: (checked: boolean) => void;
};

function Switch({
  className,
  size = "default",
  label,
  isAdmin = false,
  onCheckedChange,
  onChange,
  ...props
}: Props) {
  return (
    <div className="flex items-center gap-2">
      <SwitchPrimitive.Root
        data-slot="switch"
        data-size={size}
        onCheckedChange={(checked) => {
          onCheckedChange?.(checked);
          onChange?.(checked);
        }}
        className={cn(
          "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent outline-none",
          "after:absolute after:-inset-x-3 after:-inset-y-2",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
          "data-checked:bg-primary data-unchecked:bg-input",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          "data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px]",
          !isAdmin && "transition-all",
          className,
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className={cn(
            "pointer-events-none block rounded-full bg-background ring-0",
            "group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3",
            "group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)]",
            "group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)]",
            "group-data-[size=default]/switch:data-unchecked:translate-x-0",
            "group-data-[size=sm]/switch:data-unchecked:translate-x-0",
            !isAdmin && "transition-transform",
          )}
        />
      </SwitchPrimitive.Root>
      {label && <Label htmlFor={props.id}>{label}</Label>}
    </div>
  );
}

export default Switch;
