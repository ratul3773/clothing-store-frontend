import type { CustomerOption } from "./order.types";

export type RankedCustomer = CustomerOption & {
  spend: string;
  orderCount: number;
  lastDeliveredAt: string | null;
};
export type CustomerFilters = {
  q?: string;
  from?: string;
  to?: string;
  minSpend?: string;
  maxSpend?: string;
  minOrders?: string;
  maxOrders?: string;
  sort: "spend" | "orders" | "recent";
};
