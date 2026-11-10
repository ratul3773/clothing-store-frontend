"use client";

import { useState } from "react";
import Modal from "@/components/cms/Modal";
import { FormField } from "@/components/common/form-field";
import { CmsButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/redux/api.utils";
import { useGetAdminCouponQuery } from "@/redux/apis/coupon.api";
import useCouponForm, {
  type CouponEditorOptions,
} from "../_hooks/useCouponForm";
import { FadeArc } from "@/components/animation/fade-arc";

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
    <Modal
      open={open}
      onOpenChange={(value) => {
        if (!saving) onOpenChange(value);
      }}
      title={couponId ? "Edit coupon" : "New coupon"}
      size="lg"
    >
      {open &&
        (couponId && !detail.currentData ? (
          detail.error ? (
            <div role="alert">
              <p>{apiErrorMessage(detail.error)}</p>
              <CmsButton onClick={() => void detail.refetch()}>
                Retry coupon
              </CmsButton>
            </div>
          ) : (
            <Skeleton className="h-64 w-full" />
          )
        ) : (
          <Editor
            key={couponId ?? "new"}
            original={couponId ? detail.currentData! : null}
            owner={owner}
            onClose={() => onOpenChange(false)}
            onPending={setSaving}
            reload={detail.refetch}
          />
        ))}
    </Modal>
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
    q,
    results,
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
          <CmsButton
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void refresh()}
          >
            Reload latest coupon
          </CmsButton>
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
            <legend className="mb-2 text-sm font-medium">
              Selected customers ({customers.length}/1000)
            </legend>
            {selected.fields.map((customer, index) => (
              <div
                key={customer.key}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span>
                  {customer.name} ? {customer.email}
                </span>
                <CmsButton
                  type="button"
                  variant="ghost"
                  aria-label={`Remove ${customer.name}`}
                  onClick={() => selected.remove(index)}
                >
                  Remove
                </CmsButton>
              </div>
            ))}
            {form.formState.errors.customers?.message && (
              <p role="alert" className="text-sm text-destructive">
                {form.formState.errors.customers.message}
              </p>
            )}
            <FormField
              id="coupon-customerSearch"
              isAdmin
              isInput
              disabled={busy}
              form={form}
              name="customerSearch"
              label="Find customers"
              description="Search by name, email or phone (at least 2 characters)."
              maxLength={100}
            />
            {results.isFetching && (
              <p role="status" className="text-sm">
                Finding customers?
              </p>
            )}
            {results.error && (
              <div role="alert">
                <p>{apiErrorMessage(results.error)}</p>
                <CmsButton type="button" onClick={() => void results.refetch()}>
                  Retry customer search
                </CmsButton>
              </div>
            )}
            {q.length >= 2 &&
              !results.isFetching &&
              results.currentData?.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No active customers found. Refine the search.
                </p>
              )}
            {results.currentData?.map((customer) => (
              <CmsButton
                key={customer.id}
                type="button"
                variant="outline"
                className="h-auto justify-start whitespace-normal text-left"
                disabled={
                  customers.length >= 1000 ||
                  customers.some((item) => item.id === customer.id)
                }
                onClick={() => selected.append(customer)}
              >
                {customer.name} ? {customer.phone ?? customer.email}
              </CmsButton>
            ))}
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
        <CmsButton
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </CmsButton>
        <CmsButton
          type="submit"
          disabled={busy || conflict || !form.formState.isDirty}
        >
          {busy ? (
            <>
              <FadeArc className="size-4" /> Saving...
            </>
          ) : (
            "Save coupon"
          )}
        </CmsButton>
      </div>
    </form>
  );
}
