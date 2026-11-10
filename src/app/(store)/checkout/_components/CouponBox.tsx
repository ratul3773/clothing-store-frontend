"use client";

import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";
import AvailableCoupons from "@/components/common/AvailableCoupons";
import { Button } from "@/components/ui/button";
import { couponDiscount } from "@/lib/coupon";
import type { CheckoutFormValues } from "../_schemas/checkout.schema";

export default function CouponBox({
  owner,
  form,
  subtotal,
  disabled,
}: {
  owner: string;
  form: UseFormReturn<CheckoutFormValues>;
  subtotal: number;
  disabled: boolean;
}) {
  const selected = useWatch({ control: form.control, name: "coupon" });
  const error =
    couponDiscount(selected, subtotal).error ||
    form.formState.errors.coupon?.message;
  return (
    <section
      className="flex flex-col gap-3 rounded border border-border p-4"
      aria-label="Checkout coupon"
    >
      <h2 className="font-semibold">Coupon</h2>
      {selected && (
        <div className="flex items-center justify-between gap-3">
          <span>Selected: {selected.code}</span>
          <Button
            type="button"
            size="sm"
            variant="link"
            disabled={disabled}
            onClick={() => {
              form.setValue("coupon", null, { shouldDirty: true });
              form.clearErrors("coupon");
            }}
          >
            Remove coupon
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <AvailableCoupons
        key={owner}
        owner={owner}
        selected={selected}
        subtotal={subtotal}
        disabled={disabled}
        onSelect={(coupon) => {
          const result = couponDiscount(coupon, subtotal);
          if (result.error) {
            form.setError("coupon", { message: result.error });
            return;
          }
          form.clearErrors("coupon");
          form.setValue("coupon", coupon, { shouldDirty: true });
        }}
      />
    </section>
  );
}
