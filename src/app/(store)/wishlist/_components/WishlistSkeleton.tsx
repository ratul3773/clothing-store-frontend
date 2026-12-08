import { Skeleton } from "@/components/ui/skeleton";

export default function WishlistSkeleton() {
  return (
    <section role="status" aria-label="Loading wishlist">
      <span className="sr-only">Loading wishlist…</span>
      <div aria-hidden="true">
        <Skeleton className="h-4 w-28" />
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="grid gap-4 border-b border-border py-5 sm:grid-cols-[auto_7rem_1fr_auto] sm:items-start"
          >
            <Skeleton className="mt-1 size-4" />
            <Skeleton className="h-32 w-24 rounded-sm" />
            <div className="space-y-3">
              <Skeleton className="h-5 w-48 max-w-full" />
              <Skeleton className="h-4 w-20" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-28" />
              </div>
            </div>
            <Skeleton className="size-9" />
          </div>
        ))}
      </div>
    </section>
  );
}
