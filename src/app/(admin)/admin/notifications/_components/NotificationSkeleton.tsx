import { Card, Toolbar } from "@/components/cms/ui";
import { NotificationRowsSkeleton } from "@/components/common/NotificationsList";
import { Skeleton } from "@/components/ui/skeleton";

export default function NotificationsCenterSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <Toolbar className="justify-between">
              <div className="flex gap-2">
                {Array.from({ length: 3 }, (_, i) => (
                  <Skeleton key={i} className="h-7 w-16" />
                ))}
              </div>
              <Skeleton className="h-8 w-full sm:w-60" />
            </Toolbar>
            <div className="p-2">
              <NotificationRowsSkeleton count={6} />
            </div>
          </Card>
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-8 w-40" />
          </div>
        </div>
        <Card className="h-fit space-y-3 p-4">
          <Skeleton className="mb-2 h-3 w-24" />
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </Card>
      </div>
    </div>
  );
}