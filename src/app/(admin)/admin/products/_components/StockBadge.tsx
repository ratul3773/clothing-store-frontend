import { Badge } from "@/components/ui/badge";

import type { StockState } from "../_utils/products.utils";

export default function StockBadge({
  state,
  showOk = false,
}: {
  state: StockState;
  showOk?: boolean;
}) {
  if (state === "out") return <Badge tone="red">Out</Badge>;
  if (state === "low") return <Badge tone="amber">Low</Badge>;
  return showOk ? <Badge tone="green">In stock</Badge> : null;
}
