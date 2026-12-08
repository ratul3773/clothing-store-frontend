"use client";

import { FadeArc } from "@/components/animation/fade-arc";
import { TextShimmerWave } from "@/components/animation/text-shimmer";
import { Button } from "@/components/ui/button";

export default function WishlistBatchActions({
  selectedCount,
  itemCount,
  busy,
  addingSelected,
  addingAll,
  cartReady,
  onAddSelected,
  onAddAll,
}: {
  selectedCount: number;
  itemCount: number;
  busy: boolean;
  addingSelected: boolean;
  addingAll: boolean;
  cartReady: boolean;
  onAddSelected: () => void;
  onAddAll: () => void;
}) {
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={busy || !cartReady || selectedCount === 0}
        onClick={onAddSelected}
      >
        {addingSelected ? (
          <>
            <FadeArc className="size-3.5" />
            <TextShimmerWave>Adding selected...</TextShimmerWave>
          </>
        ) : (
          `Add ${selectedCount} selected`
        )}
      </Button>
      <Button
        type="button"
        disabled={busy || !cartReady || itemCount === 0}
        onClick={onAddAll}
      >
        {addingAll ? (
          <>
            <FadeArc className="size-3.5" />
            <TextShimmerWave>Adding all...</TextShimmerWave>
          </>
        ) : (
          `Add all`
        )}
      </Button>
    </div>
  );
}
