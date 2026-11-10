"use client";

import { useRef, useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/redux/api.utils";
import { useGetAdminCouponsQuery, useUpdateCouponMutation } from "@/redux/apis/coupon.api";
import type { Coupon } from "@/redux/apis/types/coupon.types";

export default function useCouponsTab(owner: string) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<Coupon | null>(null);
  const toggling = useRef(false);
  const query = useGetAdminCouponsQuery(
    { owner, page, limit },
    { refetchOnMountOrArgChange: true, refetchOnFocus: true },
  );
  const [update, updating] = useUpdateCouponMutation();
  const edit = (coupon: Coupon) => {
    setEditing(coupon.id);
    setOpen(true);
  };
  const requestToggle = (coupon: Coupon) => setToggleTarget(coupon);
  const changeToggleOpen = (value: boolean) => {
    if (!value && !toggling.current) setToggleTarget(null);
  };
  const confirmToggle = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!toggleTarget || toggling.current) return;
    toggling.current = true;
    const coupon = toggleTarget;
    try {
      await update({
        id: coupon.id,
        body: { version: coupon.version, isActive: !coupon.isActive },
      }).unwrap();
      toast.success(
        coupon.isActive ? "Coupon deactivated" : "Coupon activated",
      );
    } catch (error) {
      toast.error(apiErrorMessage(error));
      void query.refetch();
    } finally {
      toggling.current = false;
      setToggleTarget(null);
    }
  };
  return { setPage, setLimit, editing, setEditing, open, setOpen, query, updating, edit, toggleTarget, requestToggle, confirmToggle, changeToggleOpen };
}
