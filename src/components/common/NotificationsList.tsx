"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  Check,
  Package,
  Star,
  Tag,
  Truck,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/common/Pagination";
import { apiErrorMessage } from "@/redux/api.utils";
import type { Notification } from "@/redux/apis/notification.api";
import { useNotifications } from "@/lib/useNotifications";
import { notificationHref } from "@/redux/apis/notification.api";

function Icon({ type }: { type: Notification["type"] }) {
  const className = "size-4";
  if (type === "ORDER_CREATED") return <Package className={className} />;
  if (type === "ORDER_STATUS_UPDATED") return <Truck className={className} />;
  if (type === "PRODUCT_REVIEW_CREATED") return <Star className={className} />;
  if (type === "LOW_STOCK") return <AlertTriangle className={className} />;
  if (type === "COUPON_CREATED" || type === "PROMOTIONAL")
    return <Tag className={className} />;
  return <Bell className={className} />;
}

export default function NotificationsList({
  limit = 10,
}: {
  limit?: number;
}) {
  const [page, setPage] = useState(1);
  const notifications = useNotifications(page, limit);
  console.log("notifications", notifications);
  const rows = notifications.items;

  if (notifications.isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (notifications.error) {
    return (
      <div role="alert" className="rounded-lg border p-5 text-sm">
        <p>{apiErrorMessage(notifications.error)}</p>
        <Button
          className="mt-3"
          variant="outline"
          onClick={() => void notifications.refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {notifications.unread} unread
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void notifications.markAllRead()}
          disabled={!notifications.unread}
        >
          <Check /> Mark all read
        </Button>
      </div>

      {!rows.length ? (
        <div className="rounded-lg border px-5 py-12 text-center">
          <Bell className="mx-auto mb-3 size-6 text-muted-foreground" />
          <p className="font-medium">You’re all caught up</p>
          <p className="mt-1 text-sm text-muted-foreground">
            New updates will show up here.
          </p>
        </div>
      ) : (
        <div className="divide-y rounded-lg border">
          {rows.map((notification) => (
            <NotificationRow
              key={notification.id}
              notification={notification}
              onRead={() => void notifications.markRead(notification.id)}
            />
          ))}
        </div>
      )}

      {notifications.meta && notifications.meta.totalPage > 1 && (
        <Pagination
          paginationInfo={notifications.meta}
          onPageChange={setPage}
          mode="normal"
          itemsLabel="notifications"
        />
      )}
    </div>
  );
}

function NotificationRow({
  notification,
  onRead,
}: {
  notification: Notification;
  onRead: () => void;
}) {
  const content = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon type={notification.type} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{notification.title}</span>
          {!notification.readAt && <Badge variant="accent">New</Badge>}
          <time
            className="ml-auto text-xs text-muted-foreground"
            dateTime={notification.createdAt}
          >
            {new Date(notification.createdAt).toLocaleString()}
          </time>
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">
          {notification.body}
        </span>
      </span>
    </>
  );

  return notification.linkUrl ? (
    <Link
      href={notificationHref(notification.linkUrl)}
      onClick={() => {
        if (!notification.readAt) onRead();
      }}
      className="flex items-start gap-3 p-4 transition hover:bg-muted/40"
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      onClick={onRead}
      className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-muted/40"
    >
      {content}
    </button>
  );
}
