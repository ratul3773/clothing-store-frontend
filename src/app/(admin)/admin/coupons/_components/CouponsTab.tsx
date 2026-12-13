"use client";

import { authClient } from "@/lib/auth-client";
import { couponDate, couponLabel } from "@/lib/coupon";
import { bdt } from "@/lib/utils";
import { apiErrorMessage } from "@/redux/api.utils";
import useCouponsTab from "../_hooks/useCouponsTab";
import DataTable from "@/components/cms/DataTable";
import TableSkeleton from "@/components/cms/TableSkeleton";
import Card from "@/components/cms/card";
import Empty from "@/components/cms/empty";

import { Button } from "@/components/ui/button";
import Pagination from "@/components/common/Pagination";
import CouponForm from "./CouponForm";
import { Badge } from "@/components/ui/badge";
import AlertDialogText from "@/components/ui/confirm-dialog";
import { Pen, Plus } from "lucide-react";

export default function CouponsTab() {
  const session = authClient.useSession();
  const user = session.data?.user;
  if (session.isPending) return <TableSkeleton columns={7} />;
  if (session.error || user?.role !== "admin" || !user.emailVerified)
    return <p role="alert">A verified admin session is required.</p>;
  return <Coupons key={user.id} owner={user.id} />;
}
function Coupons({ owner }: { owner: string }) {
  const {
    setPage,
    setLimit,
    editing,
    setEditing,
    open,
    setOpen,
    query,
    updating,
    edit,
    toggleTarget,
    requestToggle,
    confirmToggle,
    changeToggleOpen,
  } = useCouponsTab(owner);

  const coupons = query.currentData?.items ?? [];
  return (
    <>
      <Card>
        <div className="flex items-center justify-between gap-3 border-b border-border p-3">
          <span className="text-sm">
            {query.currentData?.meta?.total ?? 0} coupons
          </span>
          <Button isAdmin
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus className="size-4" />
            New coupon
          </Button>
        </div>
        {query.error ? (
          <div role="alert" className="p-4">
            <p>{apiErrorMessage(query.error)}</p>
            <Button isAdmin onClick={() => void query.refetch()}>
              Retry coupons
            </Button>
          </div>
        ) : (
          // <div aria-busy={query.isFetching}>
            <DataTable
              rows={coupons}
              rowKey={(coupon) => coupon.id}
              onRowClick={edit}
              isLoading={query.isFetching || query.isLoading}
              empty={
                <Empty
                  title="No coupons"
                  description="Create a discount code for your customers."
                />
              }
              columns={[
                {
                  key: "code",
                  header: "Code",
                  cell: (coupon) => <strong>{coupon.code}</strong>,
                },
                { key: "discount", header: "Discount", cell: couponLabel },
                {
                  key: "minimum",
                  header: "Minimum spend",
                  cell: (coupon) => bdt(coupon.minimumSpend),
                },
                {
                  key: "audience",
                  header: "Audience",
                  cell: (coupon) =>
                    coupon.audience === "ALL_CUSTOMERS"
                      ? "All customers"
                      : "Selected customers",
                },
                {
                  key: "expiry",
                  header: "Expires (Dhaka)",
                  cell: (coupon) => couponDate(coupon.expiresAt),
                },
                {
                  key: "status",
                  header: "Status",
                  cell: (coupon) => (
                    <Badge
                      variant={
                        !coupon.isActive ||
                        Date.parse(coupon.expiresAt) <= Date.now() ||
                        (coupon.startsAt &&
                          Date.parse(coupon.startsAt) > Date.now())
                          ? "destructive"
                          : "default"
                      }
                    >
                      {!coupon.isActive
                        ? "Inactive"
                        : Date.parse(coupon.expiresAt) <= Date.now()
                          ? "Expired"
                          : coupon.startsAt &&
                              Date.parse(coupon.startsAt) > Date.now()
                            ? "Scheduled"
                            : "Active"}
                    </Badge>
                  ),
                },
                {
                  key: "actions",
                  header: "Actions",
                  cell: (coupon) => (
                    <span
                      className="inline-flex gap-1"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Button isAdmin
                        variant="ghost"
                        aria-label={`Edit ${coupon.code}`}
                        onClick={() => edit(coupon)}
                      >
                        <Pen className="h-4 w-4" />
                        Edit
                      </Button>
                      <Button isAdmin
                        variant="destructive"
                        disabled={updating.isLoading || query.isFetching}
                        onClick={() => requestToggle(coupon)}
                      >
                        {coupon.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </span>
                  ),
                },
              ]}
            />
          // </div>
        )}
        {query.currentData?.meta && (
          <div className="px-3">
            <Pagination
              isAdmin
              paginationInfo={query.currentData.meta}
              onPageChange={setPage}
              onItemsPerPageChange={(value) => {
                setLimit(value);
                setPage(1);
              }}
              itemsLabel="coupons"
            />
          </div>
        )}
      </Card>
      <CouponForm
        open={open}
        onOpenChange={setOpen}
        couponId={editing}
        owner={owner}
      />
      <AlertDialogText
        isAdmin
        open={!!toggleTarget}
        onOpenChange={changeToggleOpen}
        title={toggleTarget?.isActive ? "Deactivate coupon" : "Activate coupon"}
        description={`${toggleTarget?.isActive ? "Deactivate" : "Activate"} coupon ${toggleTarget?.code ?? ""}? ${toggleTarget?.isActive ? "Customers will no longer be able to apply it to new orders." : "Expiry dates and customer eligibility will still apply."}`}
        actionType={toggleTarget?.isActive ? "delete" : "confirm"}
        confirmButtonText={
          updating.isLoading
            ? "Updating..."
            : toggleTarget?.isActive
              ? "Deactivate"
              : "Activate"
        }
        disabled={updating.isLoading}
        onConfirm={confirmToggle}
      />
    </>
  );
}

