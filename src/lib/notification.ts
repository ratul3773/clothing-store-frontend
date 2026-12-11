import {
  AlertTriangle,
  Bell,
  LucideIcon,
  Package,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import {
  NotificationType,
  Notification as ApiNotification,
} from "@/redux/apis/notification.api";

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

export function groupOf(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return "Earlier";
}

export const GROUP_ORDER = ["Today", "Yesterday", "This week", "Earlier"] as const;
export type GroupLabel = (typeof GROUP_ORDER)[number];

export function timeAgo(iso: string) {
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

export function notificationKind(type: NotificationType): NotificationKind {
  if (type === "ORDER_CREATED") return "order";
  if (type === "ORDER_STATUS_UPDATED") return "delivery";
  if (type === "PRODUCT_REVIEW_CREATED") return "review";
  if (type === "LOW_STOCK") return "stock";
  if (type === "COUPON_CREATED" || type === "PROMOTIONAL") return "promo";
  return "system";
}
