import { z } from "zod";
import type { AdminCouponDetail } from "@/redux/apis/types/coupon.types";
import { toDhakaInput } from "../_utils/combo-dates";

const amount = z
  .string()
  .regex(/^\d+$/, "Enter a whole taka amount")
  .refine((value) => Number(value) <= 2_147_483_647, "Amount is too large");
const validDate = (value: string) =>
  z.iso
    .datetime({ offset: true })
    .safeParse(`${value.length === 16 ? value + ":00" : value}+06:00`).success;
const fields = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9_-]{3,50}$/,
      "Use 3?50 letters, digits, underscores or hyphens",
    ),
  discountType: z.enum(["FIXED", "PERCENTAGE"]),
  value: amount.refine(
    (value) => Number(value) > 0,
    "Enter a value greater than zero",
  ),
  minimumSpend: amount,
  maxDiscount: z.string(),
  audience: z.enum(["ALL_CUSTOMERS", "SPECIFIC_CUSTOMERS"]),
  isActive: z.boolean(),
  startsAt: z
    .string()
    .refine((value) => !value || validDate(value), "Enter a valid start date"),
  expiresAt: z.string().refine(validDate, "Expiry date is required"),
  note: z.string().trim().max(500),
  customerSearch: z.string(),
  customers: z
    .array(
      z.object({
        id: z.string().uuid(),
        name: z.string(),
        email: z.string(),
        phone: z.string().nullable(),
      }),
    )
    .max(1000),
});
export const couponFormSchema = (original: AdminCouponDetail | null) =>
  fields.superRefine((draft, ctx) => {
    const issue = (path: keyof CouponDraft, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (draft.discountType === "PERCENTAGE" && Number(draft.value) > 100)
      issue("value", "Percentage cannot exceed 100");
    if (
      draft.discountType === "PERCENTAGE" &&
      draft.maxDiscount &&
      !amount.refine((value) => Number(value) > 0).safeParse(draft.maxDiscount)
        .success
    )
      issue("maxDiscount", "Enter a positive whole taka amount or leave blank");
    if (validDate(draft.expiresAt)) {
      const expiry = Date.parse(`${draft.expiresAt}+06:00`);
      if (
        (!original || draft.expiresAt !== toDhakaInput(original.expiresAt)) &&
        expiry <= Date.now()
      )
        issue("expiresAt", "Expiry must be in the future");
      if (
        draft.startsAt &&
        validDate(draft.startsAt) &&
        expiry <= Date.parse(`${draft.startsAt}+06:00`)
      )
        issue("expiresAt", "Expiry must be after the start date");
    }
    if (draft.audience === "SPECIFIC_CUSTOMERS" && !draft.customers.length)
      issue("customers", "Select at least one customer");
    if (
      new Set(draft.customers.map((customer) => customer.id)).size !==
      draft.customers.length
    )
      issue("customers", "Customers must be unique");
  });
export type CouponDraft = z.infer<typeof fields>;
