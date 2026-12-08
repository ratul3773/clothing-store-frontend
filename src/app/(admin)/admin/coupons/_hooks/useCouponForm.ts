"use client";

import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { apiErrorMessage, isConflictError } from "@/redux/api.utils";
import { useCreateCouponMutation, useUpdateCouponMutation, type useGetAdminCouponQuery } from "@/redux/apis/coupon.api";
import type { CustomerOption } from "@/redux/apis/types/order.types";
import type { AdminCouponDetail } from "@/redux/apis/types/coupon.types";
import { unselectedCustomers } from "../_utils/customer-finder";
import { couponFormSchema, type CouponDraft } from "../_schemas/coupon.schema";
import { couponToDraft, couponChanges, couponPayload, emptyCoupon } from "../_utils/coupon.utils";

export type CouponEditorOptions = {
  original: AdminCouponDetail | null;
  owner: string;
  onClose: () => void;
  onPending: (pending: boolean) => void;
  reload: ReturnType<typeof useGetAdminCouponQuery>["refetch"];
};

export default function useCouponForm({ original, onClose, onPending, reload }: CouponEditorOptions) {
  const [baseline, setBaseline] = useState(original);
  const [conflict, setConflict] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [create, creating] = useCreateCouponMutation();
  const [update, updating] = useUpdateCouponMutation();
  const form = useForm<CouponDraft>({
    resolver: zodResolver(couponFormSchema(baseline)),
    defaultValues: baseline ? couponToDraft(baseline) : emptyCoupon,
  });
  const [discountType, audience, customers] = useWatch({
    control: form.control,
    name: ["discountType", "audience", "customers"],
  });
  const selected = useFieldArray({
    control: form.control,
    name: "customers",
    keyName: "key",
  });
  const busy =
    form.formState.isSubmitting ||
    creating.isLoading ||
    updating.isLoading ||
    reloading;
  const addCustomers = (incoming: CustomerOption[]) => {
    const current = form.getValues("customers");
    const additions = unselectedCustomers(incoming, current);
    if (!busy && current.length + additions.length <= 1000) selected.append(additions);
  };
  const removeCustomer = (index: number) => { if (!busy) selected.remove(index); };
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
  return { form, baseline, conflict, busy, submit, refresh, discountType, audience, customers, selected, addCustomers, removeCustomer };
}
