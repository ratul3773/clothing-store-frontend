import type { Coupon } from "@/redux/apis/types/coupon.types";
import { bdt } from "./utils";

export function couponDiscount(
  coupon: Coupon | null,
  subtotal: number,
  now = Date.now(),
) {
  if (!coupon) return { discount: 0, error: "" };
  let error = "";
  if (
    !coupon.isActive || !Number.isFinite(Date.parse(coupon.expiresAt)) ||
    now >= Date.parse(coupon.expiresAt) ||
    (coupon.startsAt && now < Date.parse(coupon.startsAt))
  )
    error =
      "This coupon is not currently available. Remove it or choose another.";
  else if (subtotal < coupon.minimumSpend)
    error = `Spend at least ${bdt(coupon.minimumSpend)} on selected items to use this coupon.`;
  const discount = Math.min(
    subtotal,
    coupon.maxDiscount ?? subtotal,
    coupon.discountType === "FIXED"
      ? coupon.value
      : Math.floor((subtotal * coupon.value) / 100),
  );
  if (!error && (!Number.isInteger(discount) || discount <= 0))
    error = "This coupon does not discount the selected items.";
  return { discount: error ? 0 : discount, error };
}

export const couponLabel = (coupon: Coupon) =>
  `${coupon.discountType === "PERCENTAGE" ? `${coupon.value}%` : bdt(coupon.value)} off${coupon.maxDiscount ? `, up to ${bdt(coupon.maxDiscount)}` : ""}`;
export const couponDate = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });
