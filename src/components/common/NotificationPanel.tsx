"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellOff, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { notificationHref } from "@/redux/apis/notification.api";
import type { useNotifications } from "@/lib/useNotifications";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { AdminTabsList, Tabs, TabsContent, TabsList } from "../ui/tabs";
import {
  GROUP_ORDER,
  GroupLabel,
  groupOf,
  Notification,
  notificationKind,
} from "@/lib/notification";
import { Row } from "./NotificationsList";

type NotificationsApi = ReturnType<typeof useNotifications>;
type Tab = "all" | "unread";

type Props = {
  api: NotificationsApi;
  variant?: "store" | "admin";
  themeClass?: string;
  viewAllHref?: string;
};

export default function NotificationPanel({
  api,
  variant = "store",
  themeClass,
  viewAllHref,
}: Props) {
  const {
    items: notifications,
    unread,
    markRead,
    markAllRead,
    isLoading,
    error,
    refetch,
  } = api;

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  const [shakeKey, setShakeKey] = useState(0);
  const prevUnread = useRef(unread);
  const uid = useId();

  /* Shake the bell only when the unread count goes up. */
  useEffect(() => {
    if (unread > prevUnread.current) setShakeKey((k) => k + 1);
    prevUnread.current = unread;
  }, [unread]);

  const items = useMemo(
    () =>
      notifications.map(
        (n): Notification => ({
          ...n,
          kind: notificationKind(n.type),
          read: Boolean(n.readAt),
          href: n.linkUrl ? notificationHref(n.linkUrl) : undefined,
        }),
      ),
    [notifications],
  );

  const list = useMemo(
    () => (tab === "unread" ? items.filter((n) => !n.read) : items),
    [items, tab],
  );

  const groups = useMemo(() => {
    const buckets = new Map<GroupLabel, Notification[]>();
    for (const n of list) {
      const label = groupOf(n.createdAt);
      const rows = buckets.get(label);
      if (rows) rows.push(n);
      else buckets.set(label, [n]);
    }
    return GROUP_ORDER.filter((l) => buckets.has(l)).map((label) => ({
      label,
      rows: buckets.get(label)!,
    }));
  }, [list]);

  const tabItems = useMemo(
    () => [
      { value: "all", label: "All" },
      {
        value: "unread",
        label: "Unread",
        count: unread > 0 ? unread : undefined,
      },
    ],
    [unread],
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          size="icon"
          mode={variant === "store" ? "animated" : "normal"}
          variant={variant === "store" ? "outline" : "ghost"}
          className="relative rounded-full border-none"
        >
          <motion.span
            key={shakeKey}
            animate={shakeKey ? { rotate: [0, -14, 12, -8, 0] } : undefined}
            transition={{ duration: 0.5 }}
            className="grid"
          >
            <Bell className="size-4.5" aria-hidden="true" />
          </motion.span>
          <AnimatePresence>
            {unread > 0 && (
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-accent-foreground"
              >
                {unread > 9 ? "9+" : unread}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        hideWhenDetached
        aria-label="Notifications"
        className={cn(
          themeClass,
          "z-[95] flex w-[400px] max-w-[calc(100vw-1.5rem)] max-h-[min(34rem,var(--radix-popover-content-available-height))] flex-col overflow-hidden rounded-xl border border-border bg-card p-0 font-sans text-card-foreground shadow-lg",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 pt-3.5">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold tracking-tight">
              Notifications
            </p>
            {unread > 0 && (
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                {unread} new
              </span>
            )}
          </div>
          <Button
            mode={variant === "store" ? "animated" : "normal"}                                                                           
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void markAllRead()}
            disabled={!unread}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <Check className="size-3.5" aria-hidden="true" />
            Mark all read
          </Button>
        </div>

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as Tab)}
          className="group/tabs flex min-h-0 flex-1 flex-col"
        >
          <AdminTabsList
            items={tabItems}
            value={tab}
            layoutId={`${uid}-tab-underline`}
            className="mx-4 h-auto w-auto justify-start gap-0 border-b border-border p-0"
            triggerClassName="py-1 "
          />

          {/* Single content region whose value follows the active tab */}
          <TabsContent
            value={tab}
            className="mt-0 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2 data-[state=active]:animate-none"
          >
            {isLoading ? (
              <p
                role="status"
                className="px-4 py-8 text-center text-xs text-muted-foreground"
              >
                Loading notifications…
              </p>
            ) : error ? (
              <div
                role="alert"
                className="flex flex-col items-center gap-1 px-4 py-8 text-center text-xs text-muted-foreground"
              >
                <p>Could not load notifications.</p>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => void refetch()}
                  className="h-auto p-0 text-xs"
                >
                  Retry
                </Button>
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
                  <BellOff className="size-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-medium">
                  {tab === "unread"
                    ? "You're all caught up"
                    : "No notifications yet"}
                </p>
                <p className="text-xs text-muted-foreground">
                  New updates will show up here.
                </p>
              </div>
            ) : (
              groups.map((g) => (
                <section key={g.label} aria-label={g.label}>
                  <p className="px-2 pb-1 pt-3 text-xs font-medium text-muted-foreground">
                    {g.label}
                  </p>
                  <ul>
                    <AnimatePresence initial={false}>
                      {g.rows.map((n) => (
                        <Row
                          key={n.id}
                          n={n}
                          density="compact"
                          onOpen={() => {
                            if (!n.read) void markRead(n.id);
                            setOpen(false);
                          }}
                        />
                      ))}
                    </AnimatePresence>
                  </ul>
                </section>
              ))
            )}
          </TabsContent>
        </Tabs>

        {/* Footer */}
        {list.length > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs">
            <span className="text-muted-foreground">
              {tab === "unread"
                ? `${list.length} unread`
                : `${list.length} recent`}
            </span>
            {viewAllHref && (
              <Link
                href={viewAllHref}
                onClick={() => setOpen(false)}
                className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                View all
              </Link>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
