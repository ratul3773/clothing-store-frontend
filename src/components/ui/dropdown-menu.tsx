"use client";

import * as React from "react";
import Link from "next/link";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { LogOut } from "lucide-react";

import { useLogout } from "@/hooks/useLogout";
import { cn } from "@/lib/utils";

type MenuOption = { href: string; icon: React.ReactNode; label: string };

type MenuProps = {
  trigger: React.ReactNode;
  options: MenuOption[];
  isAdmin?: boolean;
};

const itemClass = (isAdmin: boolean) =>
  cn(
    "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm outline-none",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    isAdmin
      ? "rounded-sm data-[highlighted]:bg-muted"
      : "rounded-[2px] data-[highlighted]:bg-foreground data-[highlighted]:text-background",
  );

function Menu({ trigger, options, isAdmin = false }: MenuProps) {
  const { handleSignOut, isSigningOut } = useLogout();
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className={cn(
            "z-[120] min-w-[var(--radix-dropdown-menu-trigger-width)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto border bg-popover p-1 text-popover-foreground shadow-xl",
            isAdmin ? "rounded-md border-border" : "rounded-[3px] border-foreground animate-[fadein_.2s_ease]",
          )}
        >
          {options.map((option) => (
            <DropdownMenuPrimitive.Item key={option.href} asChild className={itemClass(isAdmin)}>
              <Link href={option.href} className="flex items-center gap-2">
                {option.icon}
                {option.label}
              </Link>
            </DropdownMenuPrimitive.Item>
          ))}
          <DropdownMenuPrimitive.Separator className="my-1 h-px bg-border" />
          <DropdownMenuPrimitive.Item
            className={cn(itemClass(isAdmin), "text-destructive")}
            disabled={isSigningOut}
            onClick={handleSignOut}
          >
            <LogOut size={16} />
            Sign out
          </DropdownMenuPrimitive.Item>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

export function DropdownMenuItem({
  className,
  isAdmin = false,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & { isAdmin?: boolean }) {
  return (
    <DropdownMenuPrimitive.Item className={cn(itemClass(isAdmin), className)} {...props} />
  );
}

export { Menu, Menu as DropdownMenu };
export default Menu;
