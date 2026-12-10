"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import ReviewCard from "@/components/common/ReviewCard";
import StarRating from "@/components/common/StarRating";
import { Pick } from "@/components/ui/controls";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/redux/api.utils";
import { useGetComboReviewsQuery, useGetProductReviewsQuery } from "@/redux/apis/review.api";
import type { ReviewSort } from "@/redux/apis/types/review.types";

const SORTS: { value: ReviewSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "rating_desc", label: "Highest rating" },
  { value: "rating_asc", label: "Lowest rating" },
];

export default function ProductReviewsSection({
  productId,
  kind,
}: {
  productId: string;
  kind: "product" | "combo";
}) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<ReviewSort>("newest");
  const limit = 5;
  const productQuery = useGetProductReviewsQuery(
    { id: productId, page, limit, sort },
    { skip: kind !== "product" },
  );
  const comboQuery = useGetComboReviewsQuery(
    { id: productId, page, limit, sort },
    { skip: kind !== "combo" },
  );
  const query = kind === "product" ? productQuery : comboQuery;
  const data = query.currentData;

  return (
    <section className="mt-16 border-t border-border pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono text-muted-foreground">Customer reviews</p>
          <h2 className="mt-2 font-display text-2xl">What people say</h2>
        </div>
        <div className="w-44">
          <Pick
            value={sort}
            onChange={(value) => {
              setSort(value as ReviewSort);
              setPage(1);
            }}
            options={SORTS}
            label="Sort reviews"
          />
        </div>
      </div>

      {query.isLoading && !data ? (
        <div className="mt-6 space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : query.error ? (
        <div className="mt-6 rounded-[3px] border border-border p-5">
          <p className="text-sm text-muted-foreground">{apiErrorMessage(query.error)}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      ) : data ? (
        <>
          <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
            <div className="rounded-[3px] border border-border bg-card/50 p-5">
              <div className="flex items-end gap-2">
                <span className="font-display text-4xl">{data.summary.averageRating.toFixed(1)}</span>
                <span className="pb-1 text-sm text-muted-foreground">/ 5</span>
              </div>
              <StarRating value={Math.round(data.summary.averageRating)} className="mt-2" />
              <p className="mt-2 text-sm text-muted-foreground">{data.summary.total} review{data.summary.total === 1 ? "" : "s"}</p>
              <div className="mt-4 space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = data.summary.counts[rating as 1 | 2 | 3 | 4 | 5] ?? 0;
                  const pct = data.summary.total ? (count / data.summary.total) * 100 : 0;
                  return (
                    <div key={rating} className="flex items-center gap-2 text-xs">
                      <span className="w-3">{rating}</span>
                      <Star size={12} className="fill-accent text-accent" />
                      <div className="h-2 flex-1 rounded-full bg-foreground/10">
                        <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-6 text-right text-muted-foreground">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {data.reviews.length === 0 ? (
                <p className="rounded-[3px] border border-dashed border-border p-6 text-sm text-muted-foreground">
                  No reviews yet. Be the first to review this item after delivery.
                </p>
              ) : (
                data.reviews.map((review) => <ReviewCard key={review.id} review={review} />)
              )}
            </div>
          </div>
          {data.meta && data.meta.totalPage > 1 && (
            <Pagination
              paginationInfo={data.meta}
              onPageChange={setPage}
              itemsLabel="reviews"
              showSummary={false}
            />
          )}
        </>
      ) : null}
    </section>
  );
}
