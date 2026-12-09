"use client";

import { Search } from "lucide-react";
import DataTable from "@/components/cms/DataTable";
import {
  Badge,
  Card,
  PageHeader,
  Toolbar,
} from "@/components/cms/ui";
import { Pick } from "@/components/ui/controls";
import Pagination from "@/components/common/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/redux/api.utils";
import type { AdminReview } from "@/redux/apis/types/review.types";
import { fmtDate, stars } from "../_utils/reviews.utils";
import { useAdminReviews } from "../_hooks/useAdminReviews";
import ReviewDetailModal from "./ReviewDetailModal";
import ReviewStats from "./ReviewStats";
import { Input } from "@/components/ui/input";

const tone = { PENDING: "amber", APPROVED: "green", REJECTED: "red" } as const;

export default function ReviewsTable() {
  const admin = useAdminReviews();
  const rows = admin.query.currentData?.items ?? [];

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Moderate customer reviews and reply publicly."
        crumbs={["Admin", "Reviews"]}
      />
      <ReviewStats
        total={admin.query.currentData?.meta?.total ?? 0}
        rows={rows}
      />
      <Card>
        <Toolbar>
          <div className="flex w-full items-center gap-2 max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-muted-foreground" />
            <Input
              className="pl-8"
              isAdmin
              placeholder="Search author, title, body"
              value={admin.filters.q}
              onChange={(e) => admin.setFilter("q", e.target.value)}
            />
          </div>
          <Pick
            value={admin.filters.rating}
            onChange={(value) => admin.setFilter("rating", value)}
            label="Rating"
            isAdmin
            options={[
              { value: "", label: "Any rating" },
              ...[5, 4, 3, 2, 1].map((n) => ({
                value: String(n),
                label: `${n} ★`,
              })),
            ]}
          />
          <Pick
            value={admin.filters.status}
            onChange={(value) =>
              admin.setFilter(
                "status",
                value as typeof admin.filters.status,
              )
            }
            label="Status"
            isAdmin
            options={[
              { value: "", label: "Any status" },
              { value: "PENDING", label: "Pending" },
              { value: "APPROVED", label: "Approved" },
              { value: "REJECTED", label: "Rejected" },
            ]}
          />
        </Toolbar>

        {admin.query.isLoading && !admin.query.currentData ? (
          <div className="space-y-3 p-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : admin.query.error ? (
          <div className="space-y-3 p-4" role="alert">
            <p className="text-sm text-muted-foreground">
              {apiErrorMessage(admin.query.error)}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void admin.query.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
          <DataTable<AdminReview>
            rows={rows}
            rowKey={(r) => r.id}
            resetKey={`${admin.page}-${admin.limit}-${admin.filters.q}-${admin.filters.rating}-${admin.filters.status}`}
            onRowClick={(r) => admin.setSelectedId(r.id)}
            columns={[
              { key: "author", header: "Author", cell: (r) => r.reviewerName },
              {
                key: "rating",
                header: "Rating",
                cell: (r) => (
                  <span className="tracking-wide text-amber-500">
                    {stars(r.rating)}
                  </span>
                ),
              },
              {
                key: "title",
                header: "Title / Review",
                className: "max-w-64",
                cell: (r) => (
                  <span className="line-clamp-2 text-muted-foreground">
                    {r.title || r.body || "—"}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                cell: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge>,
              },
              {
                key: "reply",
                header: "Reply",
                cell: (r) => (r.reply ? "Replied" : "No reply"),
              },
              {
                key: "date",
                header: "Date",
                className: "whitespace-nowrap",
                cell: (r) => fmtDate(r.createdAt),
              },
            ]}
          />
        )}
      </Card>

      {admin.query.currentData?.meta && (
        <Pagination
          mode="normal"
          paginationInfo={admin.query.currentData.meta}
          onPageChange={admin.setPage}
          onItemsPerPageChange={admin.setLimit}
          itemsLabel="reviews"
        />
      )}

      <ReviewDetailModal admin={admin} />
    </>
  );
}
