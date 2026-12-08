"use client";

import Image from "next/image";
import Link from "next/link";
import { Check1 } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import {
  wishlistCartIntent,
  type WishlistChoice,
} from "@/lib/wishlist-cart";
import type { HydratedWishlistItem } from "@/redux/apis/types/wishlist.types";
import { bdt } from "@/lib/utils";
import WishlistComboPicker from "./WishlistComboPicker";
import WishlistProductPicker from "./WishlistProductPicker";
import { Trash } from "lucide-react";
import { FadeArc } from "@/components/animation/fade-arc";
import { TextShimmerWave } from "@/components/animation/text-shimmer";

export default function WishlistItemRow({
  row,
  choice,
  selected,
  busy,
  onChoice,
  onSelected,
  onAdd,
  onRemove,
}: {
  row: HydratedWishlistItem;
  choice: WishlistChoice;
  selected: boolean;
  busy: boolean;
  onChoice: (choice: WishlistChoice) => void;
  onSelected: (selected: boolean) => void;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const product = row.product;
  const image = product?.images[0]?.url ?? "/product-placeholder.svg"
  const displayPrice = product?.effectivePrice ?? product?.regularPrice;
  const canAdd = Boolean(wishlistCartIntent(row, choice));

  return (
    <article className="grid gap-4 border-b border-border py-5 sm:grid-cols-[auto_7rem_1fr_auto] sm:items-start">
      <Check1
        checked={selected}
        onChange={onSelected}
      />
        <Image
          src={image}
          alt={product?.name ?? ""}
          width={80}
          height={100}
          className="h-32 w-24 rounded-sm bg-muted object-cover"
        />
      <div className="min-w-0">
        {product ? (
          <>
            <Link
              href={`/p/${encodeURIComponent(product.slug)}`}
              className="font-medium hover:underline"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-sm font-semibold">
              {displayPrice == null ? "" : bdt(displayPrice)}
            </p>
            {product.type === "PRODUCT" ? (
              <WishlistProductPicker
                product={product}
                choice={choice}
                disabled={busy}
                onChange={onChoice}
              />
            ) : (
              <WishlistComboPicker
                combo={product}
                selections={choice.comboVariants ?? {}}
                disabled={busy}
                onChange={(componentId, variantId) =>
                  onChoice({
                    comboVariants: {
                      ...choice.comboVariants,
                      [componentId]: variantId,
                    },
                  })
                }
              />
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            This item is no longer publicly available.
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 ">
        {/* <Button
          type="button"
          size="sm"
          disabled={busy || !canAdd}
          onClick={onAdd}
        >
          {busy ? <><FadeArc className="size-3.5" /> <TextShimmerWave>Adding...</TextShimmerWave></> : "Add to bag"}

        </Button> */}
        <Button
          type="button"
          size="icon"
          variant="destructive"
          disabled={busy}
          onClick={onRemove}
          className="sm:size-9"
        >
          <Trash size={16} />
        </Button>
      </div>
    </article>
  );
}
