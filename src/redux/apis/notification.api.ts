import { baseApi } from "../baseApi";

export type NotificationType =
  | "ORDER_CREATED"
  | "ORDER_STATUS_UPDATED"
  | "PRODUCT_REVIEW_CREATED"
  | "COUPON_CREATED"
  | "LOW_STOCK"
  | "SYSTEM"
  | "PROMOTIONAL";

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  linkUrl: string | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPage = {
  data: Notification[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
    unreadCount: number;
    countsByKind: {
      all: number;
      order: number;
      delivery: number;
      message: number;
      review: number;
      stock: number;
      promo: number;
      system: number;
    };
  };
};

export type NotificationListQuery = {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
  status?: "all" | "unread" | "read";
  kind?: "order" | "delivery" | "message" | "review" | "stock" | "promo" | "system";
  q?: string;
};

export function notificationHref(value: string) {
  if (!value.startsWith("/")) return value;
  const url = new URL(value, "https://store.local");
  const id = url.searchParams.get("id");
  if (url.pathname.replace(/\/+$/, "") === "/orders" && id)
    return `/order?id=${encodeURIComponent(id)}`;
  const review = url.pathname.match(/^\/admin\/reviews\/([^/]+)\/?$/);
  if (review) return `/admin/reviews?id=${encodeURIComponent(review[1])}`;
  return `${url.pathname}${url.search}${url.hash}`;
}

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<NotificationPage, NotificationListQuery>({
      query: (params) => ({
        url: "/notifications",
        params,
        cache: "no-store",
      }),
      transformResponse: (response: unknown) => response as NotificationPage,
      providesTags: [{ type: "Notifications", id: "LIST" }],
    }),
    markNotificationRead: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PATCH" }),
      invalidatesTags: [{ type: "Notifications", id: "LIST" }],
    }),
    markAllNotificationsRead: builder.mutation<{ ok: boolean }, void>({
      query: () => ({ url: "/notifications/read-all", method: "PATCH" }),
      invalidatesTags: [{ type: "Notifications", id: "LIST" }],
    }),
    sendNotificationBroadcast: builder.mutation<
      null,
      {
        type: "system" | "promotional";
        title: string;
        body: string;
        linkUrl?: string;
      }
    >({
      query: ({ type, ...body }) => ({
        url: `/admin/notifications/${type}`,
        method: "POST",
        body,
      }),
      transformResponse: () => null,
      invalidatesTags: [{ type: "Notifications", id: "LIST" }],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useSendNotificationBroadcastMutation,
} = notificationApi;
