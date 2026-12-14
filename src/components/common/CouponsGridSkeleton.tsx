import { Skeleton } from "@/components/ui/skeleton";

export default function CouponsGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading coupons"
      className="grid gap-3 sm:grid-cols-3"
    >
      <span className="sr-only">Loading coupons…</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 rounded border border-dashed border-border p-4"
        >
          <div className="space-y-2">
            <Skeleton className="h-4 w-24 rounded-sm" />
            <Skeleton className="h-3.5 w-32 rounded-sm" />
            <Skeleton className="h-3 w-20 rounded-sm" />
          </div>
          <Skeleton className="h-8 w-16 shrink-0 rounded-sm" />
        </div>
      ))}
    </div>
  );
}
