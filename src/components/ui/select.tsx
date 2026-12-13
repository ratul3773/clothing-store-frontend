"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { useComposedRefs } from "@radix-ui/react-compose-refs";

import { cn } from "@/lib/utils";

type Option = { value: string; label: string; disabled?: boolean };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  className?: string;
  label?: string;
  id?: string;
  disabled?: boolean;
  onBlur?: () => void;
  triggerRef?: React.Ref<HTMLButtonElement>;
  isAdmin?: boolean;
  "aria-invalid"?: boolean;
};

const EMPTY = "__pick_empty__";

function Select({
  value,
  onChange,
  options,
  className,
  label,
  id,
  disabled,
  onBlur,
  triggerRef,
  isAdmin = false,
  ...aria
}: Props) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const composedRef = useComposedRefs(buttonRef, triggerRef);

  return (
    <SelectPrimitive.Root
      value={value || EMPTY}
      onValueChange={(next) => {
        if (buttonRef.current?.matches(":disabled")) return;
        onChange(next === EMPTY ? "" : next);
      }}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        id={id}
        ref={composedRef}
        onBlur={onBlur}
        onPointerDown={(event) => {
          if (event.currentTarget.matches(":disabled")) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (event.currentTarget.matches(":disabled")) event.preventDefault();
        }}
        {...aria}
        aria-label={label}
        className={cn(
          "flex w-fit items-center justify-between gap-1.5 whitespace-nowrap outline-none select-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
          "data-placeholder:text-muted-foreground",
          "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          isAdmin
            ? "h-8 rounded-md border border-border bg-background px-3 text-[13px] text-foreground shadow-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
            : "rounded-[3px] border border-foreground/50 bg-card px-4 py-2 text-sm transition-colors hover:border-accent focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30",
          className,
        )}
      >
        <SelectPrimitive.Value
          placeholder={options.find((option) => !option.value)?.label}
        />
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            size={isAdmin ? 14 : 16}
            className="shrink-0 text-muted-foreground"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={isAdmin ? 4 : 6}
          className={cn(
            "z-[120] min-w-[var(--radix-select-trigger-width)] overflow-hidden border bg-popover text-popover-foreground shadow-md",
            isAdmin
              ? "rounded-md border-border"
              : "rounded-[3px] border-foreground shadow-xl animate-[fadein_.2s_ease]",
          )}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value || EMPTY}
                disabled={option.disabled}
                className={cn(
                  "relative flex cursor-pointer select-none items-center justify-between gap-3 px-3 py-2 text-sm outline-none",
                  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                  isAdmin
                    ? "rounded-sm data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground"
                    : "rounded-[2px] data-[highlighted]:bg-foreground data-[highlighted]:text-background",
                )}
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check size={isAdmin ? 13 : 14} className="shrink-0" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export default Select;
