"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Check,
  Package,
  Star,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  Notification,
  NotificationType,
} from "@/redux/apis/notification.api";
import { notificationHref } from "@/redux/apis/notification.api";
import type { useNotifications } from "@/lib/useNotifications";

type NotificationKind = "order" | "delivery" | "review" | "stock" | "promo" | "system";
type PanelNotification = Notification & { kind: NotificationKind; read: boolean; href?: string };
type NotificationsApi = ReturnType<typeof useNotifications>;

const KIND: Record<NotificationKind, { icon: LucideIcon; tone: string }> = {
  order: { icon: Package, tone: "text-primary bg-primary/10" },
  delivery: { icon: Truck, tone: "text-primary bg-primary/10" },
  review: {
    icon: Star,
    tone: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
  },
  stock: {
    icon: AlertTriangle,
    tone: "text-red-600 bg-red-500/10 dark:text-red-400",
  },
  promo: { icon: Tag, tone: "text-accent bg-accent/10" },
  system: { icon: Bell, tone: "text-muted-foreground bg-muted" },
};

function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - +new Date(iso)) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

const isToday = (iso: string) =>
  new Date(iso).toDateString() === new Date().toDateString();

type Props = {
  api: NotificationsApi;
  /** Trigger look: rounded storefront icon or compact admin button. */
  variant?: "store" | "admin";
  /** Extra class applied around the portalled panel (e.g. `cms` to inherit admin tokens). */
  themeClass?: string;
  triggerClassName?: string;
  viewAllHref?: string;
};

export default function NotificationPanel({
  api,
  variant = "store",
  themeClass,
  triggerClassName,
  viewAllHref,
}: Props) {
  const { items: notifications, unread, markRead, markAllRead, isLoading, error, refetch } = api;
  const items = notifications.map((n): PanelNotification => ({
    ...n,
    kind: notificationKind(n.type),
    read: Boolean(n.readAt),
    href: n.linkUrl ? notificationHref(n.linkUrl) : undefined,
  }));
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [pos, setPos] = useState<CSSProperties>({});
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      if (!r) return;
      const vw = window.innerWidth;
      const width = Math.min(380, vw - 24);
      const right = Math.min(Math.max(12, vw - r.right), vw - width - 12);
      setPos({ top: r.bottom + 10, right, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !triggerRef.current?.contains(t))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const list = tab === "unread" ? items.filter((n) => !n.read) : items;
  const groups = [
    { label: "Today", rows: list.filter((n) => isToday(n.createdAt)) },
    { label: "Earlier", rows: list.filter((n) => !isToday(n.createdAt)) },
  ].filter((g) => g.rows.length);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "relative grid place-items-center transition",
          variant === "store"
            ? cn(
                "h-10 w-10 rounded-full hover:bg-foreground hover:text-background",
                open && "bg-foreground text-background",
              )
            : cn(
                "size-8 rounded-md border border-border hover:bg-muted",
                open && "bg-muted",
              ),
          triggerClassName,
        )}
      >
        <motion.span
          key={unread}
          animate={unread ? { rotate: [0, -14, 12, -8, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="grid"
        >
          <Bell className={variant === "store" ? "size-[19px]" : "size-4"} />
        </motion.span>
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className={cn(
                "absolute grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-none text-accent-foreground ring-2 ring-background",
                variant === "store" ? "right-1 top-1" : "-right-1.5 -top-1.5",
              )}
            >
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {mounted &&
        createPortal(
          <div className={cn(themeClass, "contents")}>
            <AnimatePresence>
              {open && (
                <motion.div
                  ref={panelRef}
                  role="dialog"
                  aria-label="Notifications"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  style={{ ...pos, transformOrigin: "top right" }}
                  className="fixed z-[95] flex max-h-[min(34rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-xl border border-border bg-card font-sans text-card-foreground shadow-[0_12px_40px_-12px_rgb(0_0_0/0.25)]"
                >
                  <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold tracking-tight">
                        Notifications
                      </p>
                      {unread > 0 && (
                        <span className="rounded-full bg-foreground/[0.06] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                          {unread} new
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void markAllRead()}
                      disabled={!unread}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                    >
                      <Check className="size-3.5" />
                      Mark all read
                    </button>
                  </div>

                  <div className="mx-4 mb-1 flex gap-4 border-b border-border text-xs">
                    {(["all", "unread"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={cn(
                          "relative pb-2 font-medium capitalize transition",
                          tab === t
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {t}
                        {t === "unread" && unread > 0 && (
                          <span className="ml-1 tabular-nums opacity-60">
                            {unread}
                          </span>
                        )}
                        {tab === t && (
                          <motion.span
                            layoutId={`notif-tab-${variant}`}
                            className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-foreground"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
                    {isLoading ? (
                      <p className="px-4 py-8 text-center text-xs text-muted-foreground">Loading notifications…</p>
                    ) : error ? (
                      <div className="space-y-2 px-4 py-8 text-center text-xs text-muted-foreground">
                        <p>Could not load notifications.</p>
                        <button type="button" onClick={() => void refetch()} className="font-medium text-foreground underline">Retry</button>
                      </div>
                    ) : groups.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                        <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
                          <BellOff className="size-4" />
                        </span>
                        <p className="text-sm font-medium">
                          {"You're all caught up"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          New updates will show up here.
                        </p>
                      </div>
                    ) : (
                      groups.map((g) => (
                        <section key={g.label}>
                          <p className="px-2 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
                            {g.label}
                          </p>
                          <ul>
                            <AnimatePresence initial={false}>
                              {g.rows.map((n) => (
                                <Row
                                  key={n.id}
                                  n={n}
                                  onOpen={() => {
                                    if (!n.read) void markRead(n.id);
                                    setOpen(false);
                                  }}
                                  onRead={() => void markRead(n.id)}
                                />
                              ))}
                            </AnimatePresence>
                          </ul>
                        </section>
                      ))
                    )}
                  </div>

                  {items.length > 0 && (
                    <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs">
                      <span className="text-muted-foreground">{items.length} recent</span>
                      {viewAllHref && (
                        <Link
                          href={viewAllHref}
                          onClick={() => setOpen(false)}
                          className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                          View all
                        </Link>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          document.body,
        )}
    </>
  );
}

function Row({
  n,
  onOpen,
  onRead,
}: {
  n: PanelNotification;
  onOpen: () => void;
  onRead: () => void;
}) {
  const { icon: Icon, tone } = KIND[n.kind];
  const body = (
    <>
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full",
          tone,
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1 pr-5">
        <span className="flex items-baseline gap-2">
          <span
            className={cn(
              "truncate text-[13px]",
              n.read ? "text-foreground/80" : "font-semibold text-foreground",
            )}
          >
            {n.title}
          </span>
          <span className="ml-auto shrink-0 text-[11px] tabular-nums text-muted-foreground">
            {timeAgo(n.createdAt)}
          </span>
        </span>
        {n.body && (
          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
            {n.body}
          </span>
        )}
      </span>
    </>
  );
  const cls = "flex w-full items-start gap-3 rounded-lg px-2 py-2.5 text-left";

  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.15 } }}
      className="group relative rounded-lg transition-colors hover:bg-foreground/[0.04]"
    >
      {n.href ? (
        <Link href={n.href} onClick={onOpen} className={cls}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onRead} className={cls}>
          {body}
        </button>
      )}
      {!n.read && (
        <span
          aria-label="Unread"
          className="pointer-events-none absolute bottom-3 right-3 size-1.5 rounded-full bg-accent"
        />
      )}
    </motion.li>
  );
}

function notificationKind(type: NotificationType): NotificationKind {
  if (type === "ORDER_CREATED") return "order";
  if (type === "ORDER_STATUS_UPDATED") return "delivery";
  if (type === "PRODUCT_REVIEW_CREATED") return "review";
  if (type === "LOW_STOCK") return "stock";
  if (type === "COUPON_CREATED" || type === "PROMOTIONAL") return "promo";
  return "system";
}

