import { z } from "zod";
import { orderAddressSchema } from "@/lib/order-form";
import type { Coupon } from "@/redux/apis/types/coupon.types";
export const checkoutFormSchema = z.object({
  savedAddressId: z.string(),
  address: orderAddressSchema,
  note: z.string().trim().max(1000),
  coupon: z.custom<Coupon>().nullable(),
});
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
