"use client";

import { Search } from "lucide-react";
import DataTable from "@/components/cms/DataTable";
import Card from "@/components/cms/card";
import PageHeader from "@/components/cms/page-header";
import Toolbar from "@/components/cms/toolbar";
import Select from "@/components/ui/select";
import Pagination from "@/components/common/Pagination";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/redux/api.utils";
import type { AdminReview } from "@/redux/apis/types/review.types";
import { fmtDate, stars } from "../_utils/reviews.utils";
import { useAdminReviews } from "../_hooks/useAdminReviews";
import ReviewDetailModal from "./ReviewDetailModal";
import ReviewStats from "./ReviewStats";
import { Input } from "@/components/ui/input";
import TableSkeleton from "@/components/cms/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { tone } from "../_types/review.types";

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
          <div className="relative w-full items-center gap-2 max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-3 size-4 text-muted-foreground" />
            <Input
              isAdmin
              className="pl-8"
              placeholder="Search author, title, body"
              value={admin.filters.q}
              onChange={(e) => admin.setFilter("q", e.target.value)}
            />
          </div>
          <Select
            isAdmin
            value={admin.filters.rating}
            onChange={(value) => admin.setFilter("rating", value)}
            label="Rating"
            options={[
              { value: "", label: "Any rating" },
              ...[5, 4, 3, 2, 1].map((n) => ({
                value: String(n),
                label: `${n} ★`,
              })),
            ]}
          />
          <Select
            isAdmin
            value={admin.filters.status}
            onChange={(value) =>
              admin.setFilter("status", value as typeof admin.filters.status)
            }
            label="Status"
            options={[
              { value: "", label: "Any status" },
              { value: "PUBLISHED", label: "Published" },
              { value: "HIDDEN", label: "Hidden" },
            ]}
          />
        </Toolbar>

        {admin.sessionPending || admin.query.isLoading ? (
          <TableSkeleton columns={6} />
        ) : admin.query.error ? (
          <div className="space-y-3 p-4" role="alert">
            <p className="text-sm text-muted-foreground">
              {apiErrorMessage(admin.query.error)}
            </p>
            <Button
              isAdmin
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
            // isLoading={admin.query.isFetching}
            columns={[
              { key: "author", header: "Author", cell: (r) => r.reviewerName },
              {
                key: "rating",
                header: "Rating",
                cell: (r) => (
                  <span className="tracking-wide text-warning">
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
          isAdmin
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
