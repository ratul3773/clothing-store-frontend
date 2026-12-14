import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import Card from "./card";

export default function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "good" | "bad";
}) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
        {value}
      </p>
      {hint && (
        <p
          className={cn(
            "mt-1 text-xs text-muted-foreground",
            tone === "good" && "text-emerald-600",
            tone === "bad" && "text-red-600",
          )}
        >
          {hint}
        </p>
      )}
    </Card>
  );
}
