import type { CustomerOption } from "./order.types";

export type Coupon = {
  id: string;
  code: string;
  discountType: "FIXED" | "PERCENTAGE";
  value: number;
  minimumSpend: number;
  maxDiscount: number | null;
  audience: "ALL_CUSTOMERS" | "SPECIFIC_CUSTOMERS";
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string;
  note: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
};
export type AdminCouponDetail = Coupon & {
  assignments: {
    customerId: string;
    customer: { user: Omit<CustomerOption, "id"> };
  }[];
};
export type CreateCoupon = Pick<
  Coupon,
  | "code"
  | "discountType"
  | "value"
  | "minimumSpend"
  | "maxDiscount"
  | "audience"
  | "isActive"
  | "startsAt"
  | "expiresAt"
  | "note"
> & { customerIds: string[] };
export type UpdateCoupon = Partial<Omit<CreateCoupon, "code">> & {
  version: number;
};
export type CouponSnapshot = Pick<
  Coupon,
  | "id"
  | "code"
  | "discountType"
  | "value"
  | "minimumSpend"
  | "maxDiscount"
  | "startsAt"
  | "expiresAt"
> & { appliedAmount: number };
