"use client";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage } from "@/redux/api.utils";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/apis/notification.api";

export function useNotifications(page = 1, limit = 10) {
  const session = authClient.useSession();
  const query = useGetNotificationsQuery(
    { page, limit },
    { skip: session.isPending || !session.data?.user?.id, refetchOnMountOrArgChange: true },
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
    items: query.currentData?.data ?? [],
    meta: query.currentData?.meta,
    unread: query.currentData?.meta.unreadCount ?? 0,
    authenticated: Boolean(session.data?.user?.id),
    markRead,
    markAllRead,
    isLoading: session.isPending || query.isLoading,
    error: query.error || session.error,
    refetch: query.refetch,
  };
}
