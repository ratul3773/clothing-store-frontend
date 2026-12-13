"use client";

import { useState } from "react";
import { Check, Search, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import BroadcastModal from "./BroadcastModal";
import Card from "@/components/cms/card";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/cms/page-header";
import Toolbar from "@/components/cms/toolbar";
import {
  NotificationList,
  NotificationRowsSkeleton,
} from "@/components/common/NotificationsList";
import { useNotifications } from "@/hooks/useNotifications";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/redux/api.utils";
import Pagination from "@/components/common/Pagination";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Skeleton } from "@/components/ui/skeleton";
import { KIND_META, NotificationKind } from "@/lib/notification";
import { FadeArc } from "@/components/animation/fade-arc";

const KINDS: NotificationKind[] = ["order", "stock", "review"];

export default function NotificationsCenter() {
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"all" | "unread" | "read">("all");
  const [kind, setKind] = useState<NotificationKind | "all">("all");
  const [q, setQ] = useState("");
  const query = useDebouncedValue(q.trim());
  const {
    items,
    unread,
    meta,
    markRead,
    markAllRead,
    isMarkingAll,
    isLoading,
    error,
    refetch,
  } = useNotifications(page, 20, {
    status,
    ...(kind !== "all" ? { kind } : {}),
    ...(query ? { q: query } : {}),
  });
  const rows = items;
  const metaCounts = meta?.countsByKind;

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Order, review, and stock alerts in one place."
        crumbs={["admin", "Notifications"]}
        actions={
          <>
            <Button
              isAdmin
              variant="outline"
              onClick={() => void markAllRead()}
              disabled={!unread || isLoading || isMarkingAll}
            >
              {isMarkingAll ? (
                <>
                  <FadeArc className="size-3.5" /> Marking...
                </>
              ) : (
                <>
                  <Check className="size-3.5" /> Mark all read
                </>
              )}
            </Button>
            <Button
              isAdmin
              variant="default"
              onClick={() => setBroadcastOpen(true)}
            >
              <Send className="size-3.5" /> Send notification
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-4">
          <Card className="min-w-0 overflow-hidden">
            <Toolbar className="justify-between">
              <div className="flex gap-1">
                {(["all", "unread", "read"] as const).map((s) => (
                  <Button
                    isAdmin
                    key={s}
                    type="button"
                    onClick={() => {
                      setStatus(s);
                      setPage(1);
                    }}
                    variant={status === s ? "default" : "ghost"}
                  >
                    {s}
                    {s === "unread" && unread > 0 && ` (${unread})`}
                  </Button>
                ))}
              </div>
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-muted-foreground" />
                <Input
                  isAdmin
                  className="pl-8"
                  placeholder="Search notifications"
                  maxLength={200}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </Toolbar>
            <div className="p-2">
              {isLoading ? (
                <NotificationRowsSkeleton count={5} />
              ) : error ? (
                <div role="alert" className="space-y-3 p-4 text-sm">
                  <p>{apiErrorMessage(error)}</p>
                  <Button
                    isAdmin
                    variant="outline"
                    onClick={() => void refetch()}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <NotificationList
                  items={rows}
                  density="comfortable"
                  onOpen={(n) => {
                    if (!n.read) void markRead(n.id);
                  }}
                  emptyTitle={
                    (meta?.total ?? 0) > 0
                      ? "No matching notifications"
                      : "You're all caught up"
                  }
                  emptyText={
                    (meta?.total ?? 0) > 0
                      ? "Try another filter or search term."
                      : "New activity from the store will appear here."
                  }
                />
              )}
            </div>
          </Card>
          {meta && meta.totalPage >= 1 && (
            <Pagination
              isAdmin
              paginationInfo={meta}
              onPageChange={setPage}
              itemsLabel="notifications"
            />
          )}
        </div>
        {isLoading ? (
          <Card className="h-fit space-y-3 p-4">
            <Skeleton className="mb-2 h-3 w-24" />
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </Card>
        ) : (
          <Card className="h-fit p-2">
            <p className="px-2 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Categories
            </p>
            {(["all", ...KINDS] as const).map((k) => {
              const meta = k === "all" ? null : KIND_META[k];
              const Icon = meta?.icon;
              const count =
                k === "all" ? (metaCounts?.all ?? 0) : (metaCounts?.[k] ?? 0);
              return (
                <Button
                  isAdmin
                  key={k}
                  type="button"
                  onClick={() => {
                    setKind(k);
                    setPage(1);
                  }}
                  variant={kind === k ? "default" : "ghost"}
                  className="w-full justify-start"
                >
                  {Icon ? (
                    <Icon className="size-4" />
                  ) : (
                    <span className="grid size-4 place-items-center">
                      <span className="size-1.5 rounded-full bg-current" />
                    </span>
                  )}
                  <span className="flex-1 text-left">
                    {meta?.label ?? "All notifications"}
                  </span>
                  <span className="text-[11px] tabular-nums text-current">
                    {count}
                  </span>
                </Button>
              );
            })}
          </Card>
        )}
      </div>
      <BroadcastModal open={broadcastOpen} onOpenChange={setBroadcastOpen} />
    </>
  );
}
