"use client";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage } from "@/redux/api.utils";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/apis/notification.api";
import {
  notificationHref,
  type Notification as ApiNotification,
  type NotificationType,
} from "@/redux/apis/notification.api";
import type { NotificationListQuery } from "@/redux/apis/notification.api";

export type NotificationKind =
  | "order"
  | "delivery"
  | "review"
  | "stock"
  | "promo"
  | "system";
export type Notification = ApiNotification & {
  kind: NotificationKind;
  read: boolean;
  href?: string;
};

function kindFor(type: NotificationType): NotificationKind {
  if (type === "ORDER_CREATED") return "order";
  if (type === "ORDER_STATUS_UPDATED") return "delivery";
  if (type === "PRODUCT_REVIEW_CREATED") return "review";
  if (type === "LOW_STOCK") return "stock";
  if (type === "COUPON_CREATED" || type === "PROMOTIONAL") return "promo";
  return "system";
}

export function useNotifications(
  page = 1,
  limit = 10,
  filters: Pick<NotificationListQuery, "status" | "kind" | "q"> = {},
) {
  const session = authClient.useSession();
  const query = useGetNotificationsQuery(
    { page, limit, ...filters },
    {
      skip: session.isPending || !session.data?.user?.id,
      refetchOnMountOrArgChange: true,
    },
  );
  const [markOne] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();

  const markRead = async (id: string) => {
    try {
      await markOne(id).unwrap();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
  const markAllRead = async () => {
    try {
      await markAll().unwrap();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return {
    items: (query.currentData?.data ?? []).map(
      (item): Notification => ({
        ...item,
        kind: kindFor(item.type),
        read: Boolean(item.readAt),
        href: item.linkUrl ? notificationHref(item.linkUrl) : undefined,
      }),
    ),
    meta: query.currentData?.meta,
    unread: query.currentData?.meta.unreadCount ?? 0,
    authenticated: Boolean(session.data?.user?.id),
    markRead,
    markAllRead,
    isLoading:
      session.isPending ||
      query.isLoading ||
      (query.isFetching && !query.currentData),
    error: query.error || session.error,
    refetch: query.refetch,
  };
}
