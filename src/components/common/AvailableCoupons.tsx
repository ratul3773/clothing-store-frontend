"use client";

import { useState } from "react";
import { useGetCouponsQuery } from "@/redux/apis/coupon.api";
import type { Coupon } from "@/redux/apis/types/coupon.types";
import { apiErrorMessage } from "@/redux/api.utils";
import { couponDate, couponDiscount, couponLabel } from "@/lib/coupon";
import { bdt } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "./Pagination";

export default function AvailableCoupons({
  owner,
  subtotal,
  selected,
  onSelect,
  disabled = false,
}: {
  owner: string;
  subtotal?: number;
  selected?: Coupon | null;
  onSelect?: (coupon: Coupon) => void;
  disabled?: boolean;
}) {
  const [page, setPage] = useState(1);
  const query = useGetCouponsQuery(
    { owner, page, limit: 5 },
    {
      skip: !owner,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    },
  );
  if (!owner) return null;
  if (query.error)
    return (
      <div role="alert">
        <p>{apiErrorMessage(query.error)}</p>
        <Button
          type="button"
          variant="link"
          disabled={disabled}
          onClick={() => void query.refetch()}
        >
          Retry coupons
        </Button>
      </div>
    );
  if (!query.currentData)
    return (
      <div className="grid sm:grid-cols-3 gap-3">
        <Skeleton className="h-20 w-full rounded" />
        <Skeleton className="h-20 w-full rounded" />
        <Skeleton className="h-20 w-full rounded" />
      </div>
    );
  return (
    <div className="flex flex-col gap-3" aria-busy={query.isFetching}>
      {!query.currentData.items.length && (
        <p className="text-sm text-muted-foreground">
          No available coupons on this page.
        </p>
      )}
      <div className="grid sm:grid-cols-3 gap-3">
        {query.currentData.items.map((coupon) => {
          const sameSelection =
            selected?.id === coupon.id && selected.version === coupon.version;
          const changed = selected?.id === coupon.id && !sameSelection;
          const error =
            subtotal === undefined
              ? ""
              : couponDiscount(coupon, subtotal).error;
          return (
            <article
              key={coupon.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded border border-dashed border-primary p-4"
            >
              <div className="flex flex-col gap-1 text-sm">
                <strong className="break-all">{coupon.code}</strong>
                <p>{couponLabel(coupon)}</p>
                <p className="text-muted-foreground">
                  Minimum {bdt(coupon.minimumSpend)} · Expires{" "}
                  {couponDate(coupon.expiresAt)} (Dhaka)
                </p>
                {coupon.note && <p>{coupon.note}</p>}
                {changed && (
                  <p className="text-muted-foreground">
                    Terms changed. Apply again to use this discount.
                  </p>
                )}
                {error && <p className="text-destructive">{error}</p>}
              </div>
              {onSelect && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={
                    disabled || query.isFetching || !!error || sameSelection
                  }
                  onClick={() => onSelect(coupon)}
                  aria-label={`Apply ${coupon.code}`}
                >
                  {sameSelection ? "Selected" : "Apply"}
                </Button>
              )}
            </article>
          );
        })}
      </div>
      {query.currentData.meta && (
        <Pagination
          mode="normal"
          paginationInfo={query.currentData.meta}
          onPageChange={(value) => {
            if (!disabled) setPage(value);
          }}
          itemsLabel="coupons"
        />
      )}
    </div>
  );
}
