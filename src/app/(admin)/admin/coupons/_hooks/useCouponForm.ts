"use client";

import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { apiErrorMessage, isConflictError } from "@/redux/api.utils";
import { useCreateCouponMutation, useUpdateCouponMutation, type useGetAdminCouponQuery } from "@/redux/apis/coupon.api";
import { useSearchOrderCustomersQuery } from "@/redux/apis/order.api";
import type { AdminCouponDetail } from "@/redux/apis/types/coupon.types";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { couponFormSchema, type CouponDraft } from "../_schemas/coupon.schema";
import { couponToDraft, couponChanges, couponPayload, emptyCoupon } from "../_utils/coupon.utils";

export type CouponEditorOptions = {
  original: AdminCouponDetail | null;
  owner: string;
  onClose: () => void;
  onPending: (pending: boolean) => void;
  reload: ReturnType<typeof useGetAdminCouponQuery>["refetch"];
};

export default function useCouponForm({ original, owner, onClose, onPending, reload }: CouponEditorOptions) {
  const [baseline, setBaseline] = useState(original);
  const [conflict, setConflict] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [create, creating] = useCreateCouponMutation();
  const [update, updating] = useUpdateCouponMutation();
  const form = useForm<CouponDraft>({
    resolver: zodResolver(couponFormSchema(baseline)),
    defaultValues: baseline ? couponToDraft(baseline) : emptyCoupon,
  });
  const [discountType, audience, search, customers] = useWatch({
    control: form.control,
    name: ["discountType", "audience", "customerSearch", "customers"],
  });
  const selected = useFieldArray({
    control: form.control,
    name: "customers",
    keyName: "key",
  });
  const q = useDebouncedValue(search.trim(), 350);
  const results = useSearchOrderCustomersQuery(
    { q, owner },
    { skip: audience !== "SPECIFIC_CUSTOMERS" || q.length < 2 },
  );
  const busy =
    form.formState.isSubmitting ||
    creating.isLoading ||
    updating.isLoading ||
    reloading;
  const submit = form.handleSubmit(async (values) => {
    if (busy || conflict) return;
    onPending(true);
    form.clearErrors("root");
    try {
      if (baseline) {
        const body = couponChanges(values, baseline);
        if (Object.keys(body).length === 1) {
          onClose();
          return;
        }
        await update({ id: baseline.id, body }).unwrap();
      } else await create(couponPayload(values)).unwrap();
      toast.success(baseline ? "Coupon updated" : "Coupon created");
      onClose();
    } catch (error) {
      form.setError("root.server", { message: apiErrorMessage(error) });
      setConflict(!!baseline && isConflictError(error));
    } finally {
      onPending(false);
    }
  });
  const refresh = async () => {
    setReloading(true);
    onPending(true);
    try {
      const fresh = await reload().unwrap();
      setBaseline(fresh);
      form.reset(couponToDraft(fresh));
      setConflict(false);
    } catch (error) {
      form.setError("root.server", { message: apiErrorMessage(error) });
    } finally {
      setReloading(false);
      onPending(false);
    }
  };
  return { form, baseline, conflict, busy, submit, refresh, discountType, audience, customers, selected, q, results };
}
