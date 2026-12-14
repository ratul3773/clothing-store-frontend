"use client";

import { useState } from "react";
import Dialog from "@/components/ui/dialog";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/redux/api.utils";
import { useGetAdminCouponQuery } from "@/redux/apis/coupon.api";
import useCouponForm, {
  type CouponEditorOptions,
} from "../_hooks/useCouponForm";
import { FadeArc } from "@/components/animation/fade-arc";
import CustomerFinder from "./CustomerFinder";
import { Save } from "lucide-react";

export default function CouponForm({
  open,
  onOpenChange,
  couponId,
  owner,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  couponId: string | null;
  owner: string;
}) {
  const [saving, setSaving] = useState(false);
  const detail = useGetAdminCouponQuery(
    { id: couponId ?? "", owner },
    { skip: !open || !couponId, refetchOnMountOrArgChange: true },
  );
  return (
    <Dialog isAdmin
      open={open}
      onOpenChange={(value) => {
        if (!saving) onOpenChange(value);
      }}
      title={couponId ? "Edit coupon" : "New coupon"}
      size="xl"
    >
      {open &&
        (couponId && !detail.currentData ? (
          detail.error ? (
            <div role="alert">
              <p>{apiErrorMessage(detail.error)}</p>
              <Button isAdmin onClick={() => void detail.refetch()}>
                Retry coupon
              </Button>
            </div>
          ) : (
            <div role="status" aria-label="Loading coupon" className="space-y-4">
              <span className="sr-only">Loading coupon…</span>
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          )
        ) : (
          <Editor
            key={`${owner}:${couponId ?? "new"}`}
            original={couponId ? detail.currentData! : null}
            owner={owner}
            onClose={() => onOpenChange(false)}
            onPending={setSaving}
            reload={detail.refetch}
          />
        ))}
    </Dialog>
  );
}

function Editor(props: CouponEditorOptions) {
  const {
    form,
    baseline,
    conflict,
    busy,
    submit,
    refresh,
    discountType,
    audience,
    customers,
    selected,
    addCustomers,
    removeCustomer,
  } = useCouponForm(props);
  const { onClose } = props;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {form.formState.errors.root?.server?.message && (
        <p role="alert" className="text-sm text-destructive">
          {form.formState.errors.root.server.message}
        </p>
      )}
      {conflict && (
        <div role="alert" className="flex flex-col gap-2">
          <p className="text-sm">
            This coupon changed. Your draft has been kept. Reload to replace it
            with the latest version.
          </p>
          <Button isAdmin
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void refresh()}
          >
            Reload latest coupon
          </Button>
        </div>
      )}
      <fieldset disabled={busy} className="flex flex-col gap-4">
        <FormField
          id="coupon-code"
          isAdmin
          isInput
          disabled={busy}
          form={form}
          name="code"
          label="Code"
          readOnly={!!baseline}
          description={
            baseline
              ? "Codes cannot be changed."
              : "3?50 letters, digits, underscores or hyphens."
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="coupon-discountType"
            isAdmin
            isSelect
            disabled={busy}
            form={form}
            name="discountType"
            label="Discount type"
            options={[
              { value: "PERCENTAGE", label: "Percentage" },
              { value: "FIXED", label: "Fixed taka amount" },
            ]}
          />
          <FormField
            id="coupon-value"
            isAdmin
            isInput
            disabled={busy}
            form={form}
            name="value"
            label={
              discountType === "PERCENTAGE" ? "Percentage" : "Discount (taka)"
            }
            type="number"
            min={1}
            step={1}
          />
          <FormField
            id="coupon-minimumSpend"
            isAdmin
            isInput
            disabled={busy}
            form={form}
            name="minimumSpend"
            label="Minimum spend (taka)"
            type="number"
            min={0}
            step={1}
          />
          {discountType === "PERCENTAGE" && (
            <FormField
              id="coupon-maxDiscount"
              isAdmin
              isInput
              disabled={busy}
              form={form}
              name="maxDiscount"
              label="Maximum discount (taka)"
              description="Leave blank for no cap."
              type="number"
              min={1}
              step={1}
            />
          )}
          <FormField
            id="coupon-startsAt"
            isAdmin
            isInput
            disabled={busy}
            form={form}
            name="startsAt"
            label="Starts at (Dhaka, optional)"
            type="datetime-local"
            step={1}
          />
          <FormField
            id="coupon-expiresAt"
            isAdmin
            isInput
            disabled={busy}
            form={form}
            name="expiresAt"
            label="Expires at (Dhaka)"
            type="datetime-local"
            step={1}
            required
          />
        </div>
        <FormField
          id="coupon-audience"
          isAdmin
          isSelect
          disabled={busy}
          form={form}
          name="audience"
          label="Available to"
          options={[
            { value: "ALL_CUSTOMERS", label: "All verified customers" },
            { value: "SPECIFIC_CUSTOMERS", label: "Selected customers" },
          ]}
        />
        {audience === "SPECIFIC_CUSTOMERS" && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 px-2 text-sm font-medium">
              Selected customers ({customers.length}/1000)
            </legend>
            {selected.fields.map((customer, index) => (
              <ul
                key={customer.key}
                className="flex list-disc pl-6 items-center justify-between gap-2 text-sm"
              >
                <li>
                  {customer.name} ({customer.email})
                </li>
                <Button isAdmin
                  type="button"
                  variant="ghost"
                  aria-label={`Remove ${customer.name}`}
                  onClick={() => removeCustomer(index)}
                >
                  Remove
                </Button>
              </ul>
            ))}
            {form.formState.errors.customers?.message && (
              <p role="alert" className="text-sm text-destructive">
                {form.formState.errors.customers.message}
              </p>
            )}
            <CustomerFinder
              owner={props.owner}
              selected={customers}
              disabled={busy}
              onAdd={addCustomers}
            />
          </fieldset>
        )}
        <FormField
          id="coupon-note"
          isAdmin
          isInput
          disabled={busy}
          form={form}
          name="note"
          label="Customer note (optional)"
          maxLength={500}
        />
        <FormField
          id="coupon-isActive"
          isAdmin
          isSwitch
          disabled={busy}
          form={form}
          name="isActive"
          label="Active"
          description="Expiry and customer eligibility still apply."
        />
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button isAdmin
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button isAdmin
          type="submit"
          disabled={busy || conflict || !form.formState.isDirty}
        >
          {busy ? (
            <>
              <FadeArc className="size-4" /> Saving...
            </>
          ) : (
            <><Save className="size-4" /> Save coupon</>
          )}
        </Button>
      </div>
    </form>
  );
}
