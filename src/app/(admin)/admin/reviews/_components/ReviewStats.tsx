import StatCard from "@/components/cms/stat-card";
import type { AdminReview } from "@/redux/apis/types/review.types";

export default function ReviewStats({
  total,
  rows,
}: {
  total: number;
  rows: AdminReview[];
}) {
  const hidden = rows.filter((r) => r.status === "HIDDEN").length;
  const avg = rows.length
    ? (rows.reduce((s, r) => s + r.rating, 0) / rows.length).toFixed(2)
    : "0.00";
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
      <StatCard label="Total reviews" value={total} />
      <StatCard label="Avg (this page)" value={`${avg} ★`} />
      <StatCard label="Hidden (this page)" value={hidden} />
    </div>
  );
}
