"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Check,
  MessageSquare,
  Package,
  Star,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn, groupOf, timeAgo } from "@/lib/utils";
import type { Notification, NotificationKind } from "@/lib/useNotifications";
import { useState } from "react";
import { apiErrorMessage } from "@/redux/api.utils";
import { useNotifications } from "@/lib/useNotifications";
import Pagination from "@/components/common/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const KIND_META: Record<
  NotificationKind,
  { icon: LucideIcon; tone: string; label: string }
> = {
  order: { icon: Package, tone: "text-primary bg-primary/10", label: "Orders" },
  delivery: {
    icon: Truck,
    tone: "text-primary bg-primary/10",
    label: "Delivery",
  },
  review: {
    icon: Star,
    tone: "text-warning bg-warning/10 dark:text-warning/40",
    label: "Reviews",
  },
  stock: {
    icon: AlertTriangle,
    tone: "text-destructive bg-destructive/10 dark:text-destructive/40",
    label: "Stock",
  },
  promo: { icon: Tag, tone: "text-accent bg-accent/10", label: "Offers" },
  system: {
    icon: Bell,
    tone: "text-muted-foreground bg-muted",
    label: "System",
  },
};

export function NotificationRowsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-1" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex items-start gap-3 rounded-lg px-3 py-3.5"
        >
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2 pt-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

type Props = {
  items: Notification[];
  onOpen: (n: Notification) => void;
  onMarkRead?: (id: string) => void;
  /** `compact` for popovers, `comfortable` for full pages. */
  density?: "compact" | "comfortable";
  emptyTitle?: string;
  emptyText?: string;
};

export function NotificationList({
  items,
  onOpen,
  density = "compact",
  emptyTitle = "You're all caught up",
  emptyText = "New updates will show up here.",
}: Props) {
  if (!items.length)
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
        <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
          <BellOff className="size-4" />
        </span>
        <p className="text-sm font-medium">{emptyTitle}</p>
        <p className="text-xs text-muted-foreground">{emptyText}</p>
      </div>
    );

  const groups = ["Today", "Yesterday", "Earlier"]
    .map((label) => ({
      label,
      rows: items.filter((n) => groupOf(n.createdAt) === label),
    }))
    .filter((g) => g.rows.length);

  return (
    <>
      {groups.map((g) => (
        <section key={g.label}>
          <p
            className={cn(
              "pb-1 pt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80",
              density === "compact" ? "px-2" : "px-3",
            )}
          >
            {g.label}
          </p>
          <ul>
            <AnimatePresence initial={false}>
              {g.rows.map((n) => (
                <Row
                  key={n.id}
                  n={n}
                  density={density}
                  onOpen={() => onOpen(n)}
                />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </>
  );
}

function Row({
  n,
  density,
  onOpen,
}: {
  n: Notification;
  density: "compact" | "comfortable";
  onOpen: () => void;
}) {
  const { icon: Icon, tone, label } = KIND_META[n.kind];
  const roomy = density === "comfortable";
  const content = (
    <>
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-full",
          tone,
          roomy ? "size-9" : "size-8",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className={cn("min-w-0 flex-1", roomy ? "pr-16" : "pr-5")}>
        <span className="flex items-baseline gap-2">
          <span
            className={cn(
              "truncate",
              roomy ? "text-sm" : "text-[13px]",
              n.read ? "text-foreground/80" : "font-semibold text-foreground",
            )}
          >
            {n.title}
          </span>
          {!roomy && (
            <span className="ml-auto shrink-0 text-[11px] tabular-nums text-muted-foreground">
              {timeAgo(n.createdAt)}
            </span>
          )}
        </span>
        {n.body && (
          <span
            className={cn(
              "mt-0.5 block text-muted-foreground",
              roomy
                ? "text-[13px] leading-relaxed"
                : "line-clamp-2 text-xs leading-relaxed",
            )}
          >
            {n.body}
          </span>
        )}
        {roomy && (
          <span className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span>{label}</span>
            <span className="size-0.5 rounded-full bg-current opacity-60" />
            <span className="tabular-nums">{timeAgo(n.createdAt)} ago</span>
          </span>
        )}
      </span>
    </>
  );
  const cls = cn(
    "flex w-full items-start gap-3 rounded-lg text-left",
    roomy ? "px-3 py-3.5" : "px-2 py-2.5",
  );

  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.15 } }}
      className="group relative border border-border my-0.5 rounded-lg transition-colors hover:bg-foreground/[0.04]"
    >
      {n.href ? (
        <Link href={n.href} onClick={onOpen} className={cls}>
          {content}
        </Link>
      ) : (
        <Button type="button" onClick={onOpen} className={cls}>
          {content}
        </Button>
      )}
      {!n.read && (
        <span
          aria-label="Unread"
          className={cn(
            "pointer-events-none absolute size-1.5 rounded-full bg-accent transition-opacity",
            roomy ? "right-4 top-1/2 -translate-y-1/2" : "bottom-3 right-3",
          )}
        />
      )}
    </motion.li>
  );
}

export function NotificationsFeed({ limit = 10 }: { limit?: number }) {
  const [page, setPage] = useState(1);
  const api = useNotifications(page, limit);
  if (api.isLoading)
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  if (api.error)
    return (
      <div role="alert" className="space-y-3 rounded-lg border p-5 text-sm">
        <p>{apiErrorMessage(api.error)}</p>
        <Button variant="outline" onClick={() => void api.refetch()}>
          Retry notifications
        </Button>
      </div>
    );

  return (
    <div>
      <NotificationList
        items={api.items}
        density="comfortable"
        onOpen={(n) => {
          if (!n.read) void api.markRead(n.id);
        }}
        onMarkRead={(id) => void api.markRead(id)}
      />
      {api.meta && api.meta.totalPage > 1 && (
        <Pagination
          mode="normal"
          paginationInfo={api.meta}
          onPageChange={setPage}
          itemsLabel="notifications"
        />
      )}
    </div>
  );
}
