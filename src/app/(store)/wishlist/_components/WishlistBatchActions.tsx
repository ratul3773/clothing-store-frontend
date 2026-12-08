"use client";

import { Button } from "@/components/ui/button";

export default function WishlistBatchActions({
  selectedCount,
  itemCount,
  busy,
  cartReady,
  onAddSelected,
  onAddAll,
}: {
  selectedCount: number;
  itemCount: number;
  busy: boolean;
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
        Add selected
      </Button>
      <Button
        type="button"
        disabled={busy || !cartReady || itemCount === 0}
        onClick={onAddAll}
      >
        Add all
      </Button>
    </div>
  );
}
