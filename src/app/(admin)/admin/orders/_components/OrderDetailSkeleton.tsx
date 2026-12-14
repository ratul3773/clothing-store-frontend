import Card from "@/components/cms/card";
import CardHeader from "@/components/cms/card-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order details"
      className="space-y-5"
    >
      <div
        aria-hidden="true"
        className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
      >
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-3 w-64" />
          <Skeleton className="h-3 w-32" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]"
      >
        <Card className="p-5">
          <div className="space-y-6">
            <div className="flex justify-between gap-3 border-b border-border pb-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-32" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>

            <div className="divide-y divide-border">
              {[0, 1].map((item) => (
                <div key={item} className="py-4 first:pt-0">
                  <div className="flex justify-between gap-3">
                    <Skeleton className="h-15 w-12 shrink-0" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-16 shrink-0" />
                  </div>
                  <Skeleton className="mt-3 h-3 w-4/5" />
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex justify-between gap-4">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
              <div className="flex justify-between gap-4">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-48" />
              <Skeleton className="h-3 w-full" />
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Status & fulfillment" />
            <div className="space-y-4 p-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-4 w-40" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-32" />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="History" />
            <ol className="space-y-4 p-4">
              {[0, 1, 2].map((event) => (
                <li key={event} className="border-l border-border pl-3">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="mt-2 h-3 w-36" />
                  <Skeleton className="mt-2 h-3 w-24" />
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
