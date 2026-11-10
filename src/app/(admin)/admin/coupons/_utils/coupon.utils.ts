import type {
  AdminCouponDetail,
  CreateCoupon,
  UpdateCoupon,
} from "@/redux/apis/types/coupon.types";
import type { CouponDraft } from "../_schemas/coupon.schema";
import { fromDhakaInput, toDhakaInput } from "./combo-dates";

export const emptyCoupon: CouponDraft = {
  code: "",
  discountType: "PERCENTAGE",
  value: "10",
  minimumSpend: "0",
  maxDiscount: "",
  audience: "ALL_CUSTOMERS",
  isActive: true,
  startsAt: "",
  expiresAt: "",
  note: "",
  customers: [],
  customerSearch: "",
};
export const couponToDraft = (coupon: AdminCouponDetail): CouponDraft => ({
  code: coupon.code,
  discountType: coupon.discountType,
  value: String(coupon.value),
  minimumSpend: String(coupon.minimumSpend),
  maxDiscount: coupon.maxDiscount === null ? "" : String(coupon.maxDiscount),
  audience: coupon.audience,
  isActive: coupon.isActive,
  startsAt: toDhakaInput(coupon.startsAt),
  expiresAt: toDhakaInput(coupon.expiresAt),
  note: coupon.note ?? "",
  customerSearch: "",
  customers: coupon.assignments.map(({ customerId, customer }) => ({
    id: customerId,
    ...customer.user,
  })),
});
export const couponPayload = (draft: CouponDraft): CreateCoupon => ({
  code: draft.code.trim().toUpperCase(),
  discountType: draft.discountType,
  value: Number(draft.value),
  minimumSpend: Number(draft.minimumSpend),
  maxDiscount:
    draft.discountType === "PERCENTAGE" && draft.maxDiscount !== ""
      ? Number(draft.maxDiscount)
      : null,
  audience: draft.audience,
  customerIds:
    draft.audience === "SPECIFIC_CUSTOMERS"
      ? draft.customers.map((customer) => customer.id).sort()
      : [],
  isActive: draft.isActive,
  startsAt: fromDhakaInput(draft.startsAt),
  expiresAt: fromDhakaInput(draft.expiresAt)!,
  note: draft.note.trim() || null,
});
export function couponChanges(
  draft: CouponDraft,
  original: AdminCouponDetail,
): UpdateCoupon {
  const before = couponPayload(couponToDraft(original));
  const next = couponPayload(draft);
  return {
    ...Object.fromEntries(
      Object.entries(next).filter(
        ([key, value]) =>
          key !== "code" &&
          JSON.stringify(value) !==
            JSON.stringify(before[key as keyof CreateCoupon]),
      ),
    ),
    version: original.version,
  };
}
