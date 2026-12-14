"use client";

import { FormField } from "@/components/common/form-field";
import Pagination from "@/components/common/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/redux/api.utils";
import useCustomerFinder, {
  type CustomerFinderProps,
} from "../_hooks/useCustomerFinder";
import { customerSpendLabel } from "../_utils/customer-finder";

export default function CustomerFinder(props: CustomerFinderProps) {
  const {
    form,
    period,
    query,
    apply,
    setPage,
    changeLimit,
    overflow,
    missing,
    add,
  } = useCustomerFinder(props);
  const busy = props.disabled || form.formState.isSubmitting;
  return (
    <fieldset
      disabled={busy}
      className="flex min-w-0 flex-col gap-3"
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
          event.preventDefault();
          void apply();
        }
      }}
    >
      <legend className="mb-2 px-2 text-sm font-medium">
        Find coupon recipients
      </legend>
      <p className="text-sm px-2 text-muted-foreground">
        Delivered merchandise after discounts; delivery fees excluded. Results
        reflect applied filters. Dates use Bangladesh time.
      </p>
      <FormField
        id="recipient-q"
        isAdmin
        isInput
        form={form}
        name="q"
        label="Search customers"
        description="Name, email or phone"
        maxLength={100}
        disabled={busy}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField
          id="recipient-period"
          isAdmin
          isSelect
          form={form}
          name="period"
          label="Period"
          disabled={busy}
          options={[
            { value: "month", label: "This month" },
            { value: "previous", label: "Previous month" },
            { value: "30days", label: "Last 30 days" },
            { value: "all", label: "All time" },
            { value: "custom", label: "Custom dates" },
          ]}
        />
        <FormField
          id="recipient-sort"
          isAdmin
          isSelect
          form={form}
          name="sort"
          label="Sort by"
          disabled={busy}
          options={[
            { value: "spend", label: "Highest spend" },
            { value: "orders", label: "Most delivered orders" },
            { value: "recent", label: "Most recent delivery" },
          ]}
        />
        {period === "custom" && (
          <>
            <FormField
              id="recipient-from"
              isAdmin
              isInput
              form={form}
              name="from"
              label="From date"
              type="date"
              disabled={busy}
            />
            <FormField
              id="recipient-to"
              isAdmin
              isInput
              form={form}
              name="to"
              label="Through date (inclusive)"
              type="date"
              disabled={busy}
            />
          </>
        )}
        {(
          [
            ["minSpend", "Minimum spend (taka)"],
            ["maxSpend", "Maximum spend (taka)"],
            ["minOrders", "Minimum delivered orders"],
            ["maxOrders", "Maximum delivered orders"],
          ] as const
        ).map(([name, label]) => (
          <FormField
            key={name}
            id={`recipient-${name}`}
            isAdmin
            isInput
            form={form}
            name={name}
            label={label}
            inputMode="numeric"
            disabled={busy}
          />
        ))}
      </div>
      <div className="flex justify-end gap-2 px-2">
        <Button isAdmin
          type="button"
          variant="outline"
          onClick={() => void apply()}
          disabled={busy}
        >
          Apply filters
        </Button>
      </div>
      {query.isFetching && (
        <div role="status" aria-label="Loading customers" className="space-y-2 px-2">
          <span className="sr-only">Loading customers…</span>
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex items-center justify-between gap-3 rounded-md border border-border p-3">
              <div className="flex items-center gap-3">
                <Skeleton className="size-4 rounded-sm" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      )}
      {query.error ? (
        <div role="alert">
          <p>{apiErrorMessage(query.error)}</p>
          <Button isAdmin type="button" onClick={() => void query.refetch()}>
            Retry customers
          </Button>
        </div>
      ) : (
        query.currentData && (
          <>
            <div className="flex flex-col gap-2 px-2">
              <p role="status" className="text-sm">
                {query.currentData.meta?.total ?? 0} matching customers
              </p>
              <div className="flex justify-start gap-2">
              <Button isAdmin
                type="button"
                variant="outline"
                onClick={() => add(query.currentData!.items)}
                disabled={
                  busy || query.isFetching || !missing.length || overflow
                }
              >
                Select this page
              </Button>
              </div>
              {overflow && (
                <p role="status" className="text-sm text-muted-foreground">
                  This page exceeds the 1,000-recipient limit. Select customers
                  individually or remove existing selections.
                </p>
              )}
              {!query.currentData.items.length && (
                <p className="text-sm text-muted-foreground">
                  No matching customers. Adjust the filters.
                </p>
              )}
              {query.currentData.items.map((customer) => {
                const selected = props.selected.some(
                  (item) => item.id === customer.id,
                );
                return (
                  <div
                    key={customer.id}
                    className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 break-words text-sm">
                      <p className="font-medium">{customer.name}</p>
                      <p>
                        {customer.email}
                        {customer.phone ? ` / ${customer.phone}` : ""}
                      </p>
                      <p className="text-muted-foreground">
                        {customerSpendLabel(customer.spend)} /{" "}
                        {customer.orderCount} delivered orders
                      </p>
                      <p className="text-muted-foreground">
                        Last delivery:{" "}
                        {customer.lastDeliveredAt
                          ? new Date(
                              customer.lastDeliveredAt,
                            ).toLocaleDateString("en-GB", {
                              timeZone: "Asia/Dhaka",
                            })
                          : "None in this period"}
                      </p>
                    </div>
                    <Button isAdmin
                      type="button"
                      variant="outline"
                      disabled={
                        busy ||
                        query.isFetching ||
                        selected ||
                        props.selected.length >= 1000
                      }
                      onClick={() => add([customer])}
                      aria-label={`Select ${customer.name}`}
                    >
                      {selected ? "Selected" : "Select"}
                    </Button>
                  </div>
                );
              })}
            </div>
            {query.currentData.meta && (
              <Pagination
                isAdmin
                paginationInfo={query.currentData.meta}
                onPageChange={setPage}
                onItemsPerPageChange={changeLimit}
                itemsPerPageOptions={[5, 10, 20]}
                itemsLabel="customers"
              />
            )}
          </>
        )
      )}
    </fieldset>
  );
}

