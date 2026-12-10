"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import Pagination from "@/components/common/Pagination";
import ReviewCard from "@/components/common/ReviewCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/redux/api.utils";
import { useGetMyReviewsQuery } from "@/redux/apis/review.api";
import type { ReviewStatus } from "@/redux/apis/types/review.types";

const STATUS: Record<
  ReviewStatus,
  {
    label: string;
    variant: "secondary" | "default" | "destructive" | "outline";
  }
> = {
  PUBLISHED: { label: "Published", variant: "default" },
  HIDDEN: { label: "Hidden", variant: "destructive" },
};

export default function ReviewsTab() {
  const session = authClient.useSession();
  const owner = session.data?.user?.id ?? "";
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const query = useGetMyReviewsQuery(
    { owner, page, limit },
    { skip: !owner, refetchOnMountOrArgChange: true },
  );
  const data = query.currentData;
  const isLoading = session.isPending || query.isLoading;

  if (query.error) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {apiErrorMessage(query.error)}
        </p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[3px] border border-dashed border-accent bg-accent/5 p-4">
        <p className="text-sm text-muted-foreground">
          Reviews can be written from delivered orders.
        </p>
        <Button to="/account?tab=orders" variant="outline" size="sm">
          Go to Orders
        </Button>
      </div>

      {isLoading && !data ? (
        <div
          aria-label="Loading your reviews"
          className="grid gap-4 lg:grid-cols-2"
          role="status"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <ReviewSkeletonCard key={index} />
          ))}
        </div>
      ) : !data?.items.length ? (
        <p className="text-muted-foreground">
          You haven&apos;t submitted any reviews yet.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.items.map((review) => {
            const status = STATUS[review.status];
            return (
              <ReviewCard key={review.id} review={review}>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant={status.variant}>{status.label}</Badge>
                  {review.productId && (
                    <span className="text-xs text-muted-foreground">
                      Product review
                    </span>
                  )}
                  {review.comboId && (
                    <span className="text-xs text-muted-foreground">
                      Combo review
                    </span>
                  )}
                </div>
              </ReviewCard>
            );
          })}
        </div>
      )}

      {data?.meta && (
        <Pagination
          paginationInfo={data.meta}
          onPageChange={setPage}
          onItemsPerPageChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          itemsLabel="reviews"
        />
      )}
    </div>
  );
}

function ReviewSkeletonCard() {
  return (
    <article
      aria-hidden="true"
      className="rounded-[3px] border border-border bg-card/70 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="size-4" />
          ))}
        </div>
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="mt-3 h-3 w-24" />
      <Skeleton className="mt-3 h-4 w-2/3" />
      <div className="mt-2 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <Skeleton className="mt-3 h-3 w-32" />
      <div className="mt-3 flex items-center gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-3 w-24" />
      </div>
    </article>
  );
}
