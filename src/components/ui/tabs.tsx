"use client";

import * as React from "react";
import * as T from "@radix-ui/react-tabs";
import { motion } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
export const Tabs = T.Root;
export const TabsContent = ({
  className,
  ...p
}: React.ComponentProps<typeof T.Content>) => (
  <T.Content
    className={cn(
      "mt-6 outline-none data-[state=active]:animate-[fadein_.4s_ease]",
      className,
    )}
    {...p}
  />
);

export function TabsList({
  items,
  value,
  layoutId,
  className,
  triggerClassName,
  admin=false,
  variant = "default",
}: {
  items: { value: string; label: string; count?: number }[];
  value: string;
  layoutId: string;
  className?: string;
  triggerClassName?: string;
  admin?: boolean;
  variant?: "default" | "line";
}) {
  return (
    <T.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
    >
      {items.map((i) => (
        <T.Trigger
          key={i.value}
          value={i.value}
          className={cn(
            `${admin ? "" : "label-mono"} relative cursor-pointer shrink-0 px-4 py-3 text-muted-foreground transition-colors hover:text-foreground data-[state=active]:text-foreground`,
            triggerClassName,
          )}
        >
          {i.label}
          {i.count !== undefined && (
            <span className="ml-1.5 text-accent">{i.count}</span>
          )}
          {value === i.value && (
            <motion.span
              layoutId={layoutId}
              className={`absolute inset-x-0 -bottom-px h-[3px] ${admin ? "bg-primary" : "bg-accent"}`}
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
            />
          )}
        </T.Trigger>
      ))}
    </T.List>
  );
}

export function AdminTabsList({
  items,
  value,
  layoutId,
  className,
  triggerClassName,
}: {
  items: { value: string; label: string; count?: number }[];
  value: string;
  layoutId: string;
  className?: string;
  triggerClassName?: string;
}) {
  return (
    <TabsList
      variant="line"
      items={items}
      value={value}
      layoutId={layoutId}
      className={className}
      triggerClassName={triggerClassName}
      admin={true}
    />
  );
}
