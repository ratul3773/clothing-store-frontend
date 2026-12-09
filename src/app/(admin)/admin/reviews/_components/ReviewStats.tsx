import { StatCard } from "@/components/cms/ui";
import type { AdminReview } from "@/redux/apis/types/review.types";

export default function ReviewStats({ total, rows }: { total: number; rows: AdminReview[] }) {
  const pending = rows.filter((r) => r.status === "PENDING").length;
  const avg = rows.length ? (rows.reduce((s, r) => s + r.rating, 0) / rows.length).toFixed(2) : "0.00";
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Total reviews" value={total} />
      <StatCard label="Avg (this page)" value={`${avg} ★`} />
      <StatCard label="Pending (this page)" value={pending} />
      <StatCard label="Low ratings (this page)" value={rows.filter((r) => r.rating <= 2).length} tone="bad" hint="Needs attention" />
    </div>
  );
}
