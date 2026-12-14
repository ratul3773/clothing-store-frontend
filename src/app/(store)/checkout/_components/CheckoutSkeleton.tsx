import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading checkout"
      className="my-8 grid items-start gap-8 lg:grid-cols-[1fr_24rem]"
    >
      <span className="sr-only">Loading checkout…</span>
      <div className="space-y-6">
        <div className="space-y-4 rounded-[3px] border border-border bg-card/60 p-6">
          <Skeleton className="h-6 w-44 rounded-sm" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full rounded-sm" />
            <Skeleton className="h-10 w-full rounded-sm" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full rounded-sm" />
            <Skeleton className="h-10 w-full rounded-sm" />
          </div>
          <Skeleton className="h-20 w-full rounded-sm" />
        </div>
        <div className="space-y-3 rounded-[3px] border border-border bg-card/60 p-6">
          <Skeleton className="h-5 w-36 rounded-sm" />
          <div className="flex gap-2">
            <Skeleton className="h-10 flex-1 rounded-sm" />
            <Skeleton className="h-10 w-24 rounded-sm" />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-[3px] border border-border bg-card/60 p-6">
        <Skeleton className="h-6 w-36 rounded-sm" />
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 border-b border-border pb-3">
            <Skeleton className="h-14 w-12 shrink-0 rounded-sm" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-3/4 rounded-sm" />
              <Skeleton className="h-3 w-1/2 rounded-sm" />
            </div>
            <Skeleton className="h-4 w-14 rounded-sm" />
          </div>
        ))}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20 rounded-sm" />
            <Skeleton className="h-4 w-16 rounded-sm" />
          </div>
          <div className="flex justify-between">
            <Skeleton className="h-4 w-24 rounded-sm" />
            <Skeleton className="h-4 w-14 rounded-sm" />
          </div>
          <div className="flex justify-between border-t border-border pt-3">
            <Skeleton className="h-5 w-16 rounded-sm" />
            <Skeleton className="h-5 w-20 rounded-sm" />
          </div>
        </div>
        <Skeleton className="h-11 w-full rounded-sm" />
      </div>
    </div>
  );
}
