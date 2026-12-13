"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NotificationList,
  NotificationRowsSkeleton,
} from "@/components/common/NotificationsList";
import { useNotifications } from "@/hooks/useNotifications";
import Pagination from "@/components/common/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/redux/api.utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "orders", label: "Orders" },
  { value: "offers", label: "Offers" },
];

export default function NotificationsTab() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const api = useNotifications(page, 20, {
    status: filter === "unread" ? "unread" : "all",
    ...(filter === "orders" ? { kind: "order" } : {}),
    ...(filter === "offers" ? { kind: "promo" } : {}),
  });
  const { items, unread, markRead, markAllRead } = api;
  const rows = items;
  const countFor = (value: string) => {
    if (value === "all") return api.meta?.countsByKind.all ?? 0;
    if (value === "unread") return unread;
    if (value === "orders") return api.meta?.countsByKind.order ?? 0;
    return api.meta?.countsByKind.promo ?? 0;
  };

  if (api.isLoading)
    return (
      <div className="max-w-3xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-9 w-20 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="rounded-xl border border-border bg-card p-2">
          <NotificationRowsSkeleton count={5} />
        </div>
        <div className="mt-6 flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-36" />
        </div>
      </div>
    );
  if (api.error)
    return (
      <div
        role="alert"
        className="max-w-3xl space-y-3 rounded-lg border p-5 text-sm"
      >
        <p>{apiErrorMessage(api.error)}</p>
        <Button variant="outline" onClick={() => void api.refetch()}>
          Retry notifications
        </Button>
      </div>
    );

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Button
              key={f.value}
              type="button"
              onClick={() => {
                setFilter(f.value);
                setPage(1);
              }}
              size="sm"
              variant={filter === f.value ? "solid" : "ghost"}
            >
              {f.label}
              <span
                className={cn(
                  "ml-1.5 tabular-nums",
                  filter === f.value ? "text-current" : "text-muted-foreground",
                )}
              >
                {countFor(f.value)}
              </span>
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Button
            type="button"
            onClick={() => void markAllRead()}
            disabled={!unread}
            size="sm"
            variant="ghost"
          >
            <Check className="size-4" />
            Mark all read
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-2">
        <NotificationList
          items={rows}
          density="comfortable"
          onOpen={(n) => {
            if (!n.read) void markRead(n.id);
          }}
          emptyTitle={
            (api.meta?.total ?? 0) > 0 ? "Nothing here" : "You're all caught up"
          }
          emptyText={
            (api.meta?.total ?? 0) > 0
              ? "No notifications match this filter."
              : "Order updates and offers will show up here."
          }
        />
      </div>
      {api.meta && api.meta.totalPage >= 1 && (
        <Pagination
          paginationInfo={api.meta}
          onPageChange={setPage}
          itemsLabel="notifications"
        />
      )}
    </div>
  );
}
