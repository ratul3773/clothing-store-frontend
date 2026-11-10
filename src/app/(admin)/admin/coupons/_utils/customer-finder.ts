import type { CustomerFilters } from "@/redux/apis/types/customer.types";
import type { CustomerOption } from "@/redux/apis/types/order.types";
import type { CustomerFinderDraft } from "../_schemas/customer-finder.schema";
import { fromDhakaInput } from "./combo-dates";

export const emptyCustomerFilters: CustomerFinderDraft = {
  q: "", period: "month", from: "", to: "", minSpend: "", maxSpend: "", minOrders: "", maxOrders: "", sort: "spend",
};

export function customerFilters(draft: CustomerFinderDraft, now = new Date()): CustomerFilters {
  const dhaka = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  const year = dhaka.getUTCFullYear(), month = dhaka.getUTCMonth(), day = dhaka.getUTCDate();
  const date = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  const utc = (value: string) => fromDhakaInput(`${value}T00:00:00`)!;
  let from: string | undefined, to: string | undefined;
  if (draft.period === "month") { from = utc(date(year, month, 1)); to = utc(date(year, month + 1, 1)); }
  if (draft.period === "previous") { from = utc(date(year, month - 1, 1)); to = utc(date(year, month, 1)); }
  if (draft.period === "30days") { from = utc(date(year, month, day - 29)); to = utc(date(year, month, day + 1)); }
  if (draft.period === "custom") {
    from = utc(draft.from);
    const end = new Date(`${draft.to}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    to = utc(end.toISOString().slice(0, 10));
  }
  return {
    sort: draft.sort, ...(from ? { from, to } : {}),
    ...Object.fromEntries((["q", "minSpend", "maxSpend", "minOrders", "maxOrders"] as const)
      .filter((key) => draft[key].trim() !== "").map((key) => [key, draft[key].trim()])),
  };
}

export const unselectedCustomers = (page: CustomerOption[], selected: CustomerOption[]) => {
  const ids = new Set(selected.map((customer) => customer.id));
  return page.filter((customer) => {
    if (ids.has(customer.id)) return false;
    ids.add(customer.id);
    return true;
  });
};
export const customerSpendLabel = (value: string) => `BDT ${BigInt(value).toLocaleString("en-US")}`;
