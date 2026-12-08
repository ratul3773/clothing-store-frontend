"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import useCart from "@/hooks/useCart";
import useWishlist from "@/hooks/useWishlist";
import { openCartDrawer } from "@/lib/cart-ui";
import {
  addWishlistRowToCart,
  defaultWishlistChoice,
  wishlistCartIntent,
  type WishlistChoice,
} from "@/lib/wishlist-cart";
import { apiErrorMessage } from "@/redux/api.utils";
import type {
  HydratedWishlistItem,
  WishlistItemType,
} from "@/redux/apis/types/wishlist.types";
import WishlistBatchActions from "./WishlistBatchActions";
import WishlistItemRow from "./WishlistItemRow";
import WishlistSkeleton from "./WishlistSkeleton";

const rowKey = (type: WishlistItemType, itemId: string) =>
  `${type}:${itemId}`;

export default function WishlistView() {
  const wishlist = useWishlist();
  const { cart, edit } = useCart();
  const [choices, setChoices] = useState<Record<string, WishlistChoice>>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [addingBatch, setAddingBatch] = useState<"selected" | "all" | null>(
    null,
  );
  const rows = wishlist.hydratedItems;
  const busy = wishlist.pending || cart.busy || addingBatch !== null;

  const choiceFor = (row: HydratedWishlistItem) => ({
    ...(row.product ? defaultWishlistChoice(row.product) : {}),
    ...choices[rowKey(row.type, row.itemId)],
  });
  const setChoice = (
    row: HydratedWishlistItem,
    choice: WishlistChoice,
  ) => {
    const key = rowKey(row.type, row.itemId);
    setChoices((current) => {
      const base = current[key] ??
        (row.product ? defaultWishlistChoice(row.product) : {});
      return {
        ...current,
        [key]: {
          ...base,
          ...choice,
          comboVariants: choice.comboVariants
            ? { ...base.comboVariants, ...choice.comboVariants }
            : base.comboVariants,
        },
      };
    });
  };

  const addBatch = async (
    targets: HydratedWishlistItem[],
    type: "selected" | "all",
  ) => {
    if (addingBatch || !cart.ready || cart.busy) return;
    setAddingBatch(type);
    let added = 0;
    let skipped = 0;
    let failed = 0;
    let removeFailed = 0;
    try {
      for (const row of targets) {
        const result = await addWishlistRowToCart(
          row,
          choiceFor(row),
          (intent) => edit(intent, { notify: false, openDrawer: false }),
          (item) => wishlist.remove(item, { notify: false }),
        );
        if (result === "added" || result === "added-remove-failed") added += 1;
        if (result === "added-remove-failed") removeFailed += 1;
        if (result === "skipped") skipped += 1;
        if (result === "failed") failed += 1;
      }
    } finally {
      setAddingBatch(null);
    }
    if (added > 0) openCartDrawer();
    const summary = [
      `${added} item${added === 1 ? "" : "s"} added`,
      removeFailed > 0
        ? `${removeFailed} added but could not be removed from the wishlist`
        : "",
      skipped > 0 ? `${skipped} skipped (unavailable or incomplete)` : "",
      failed > 0 ? `${failed} could not be added` : "",
    ]
      .filter(Boolean)
      .join(". ");
    if (added && !skipped && !failed) toast.success(summary);
    else toast.info(summary || "No items were added.");
  };

  if (wishlist.isLoading) return <WishlistSkeleton />;

  if (wishlist.error) {
    return (
      <div role="alert" className="space-y-3">
        <p>{apiErrorMessage(wishlist.error, "Could not load your wishlist.")}</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => void wishlist.refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const selectedRows = rows.filter(
    (row) => selected[rowKey(row.type, row.itemId)],
  );

  return (
    <section>
      <p className="label-mono text-muted-foreground">
        Saved items · {wishlist.count}
      </p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-2xl font-medium">Your wishlist</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose sizes before adding items to your bag.
          </p>
        </div>
        <WishlistBatchActions
          selectedCount={selectedRows.length}
          itemCount={rows.length}
          busy={busy}
          addingSelected={addingBatch === "selected"}
          addingAll={addingBatch === "all"}
          cartReady={cart.ready}
          onAddSelected={() => void addBatch(selectedRows, "selected")}
          onAddAll={() => void addBatch(rows, "all")}
        />
      </div>

      {rows.length ? (
        <div>
          {rows.map((row) => {
            const key = rowKey(row.type, row.itemId);
            const choice = choiceFor(row);
            const intent = wishlistCartIntent(row, choice);
            return (
              <WishlistItemRow
                key={`${row.type}:${row.id}`}
                row={row}
                choice={choice}
                selected={selected[key] ?? false}
                busy={busy || !cart.ready}
                onChoice={(next) => setChoice(row, next)}
                onSelected={(value) =>
                  setSelected((current) => ({ ...current, [key]: value }))
                }
                onAdd={() => {
                  if (intent)
                    void addWishlistRowToCart(
                      row,
                      choice,
                      (cartIntent) => edit(cartIntent),
                      (item) => wishlist.remove(item, { notify: false }),
                    );
                }}
                onRemove={() =>
                  void wishlist.remove({ type: row.type, itemId: row.itemId })
                }
              />
            );
          })}
          {cart.error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {cart.error}
            </p>
          )}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">Nothing saved yet.</p>
          <Button type="button" variant="outline" to="/shop" className="mt-5">
            Continue shopping
          </Button>
        </div>
      )}
    </section>
  );
}
