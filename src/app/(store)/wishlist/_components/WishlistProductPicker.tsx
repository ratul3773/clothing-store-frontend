"use client";

import { Pick } from "@/components/ui/controls";
import type { WishlistChoice } from "@/lib/wishlist-cart";
import type { PublicProduct } from "@/redux/apis/types/product.types";

type Product = Extract<PublicProduct, { type: "PRODUCT" }>;

export default function WishlistProductPicker({
  product,
  choice,
  disabled,
  onChange,
}: {
  product: Product;
  choice: WishlistChoice;
  disabled: boolean;
  onChange: (choice: WishlistChoice) => void;
}) {
  const selectedVariant = product.variants.find(
    (variant) => variant.id === choice.variantId,
  );
  const colors = product.colors.filter((color) =>
    product.variants.some((variant) => variant.colorId === color.id),
  );
  const sizes = product.variants.filter(
    (variant) => variant.colorId === selectedVariant?.colorId,
  );

  return (
    <div className="mt-3 grid max-w-sm gap-2 grid-cols-2">
      <div className="grid gap-1">
        <span className="text-xs text-muted-foreground">Color</span>
        <Pick
          label={`Color for ${product.name}`}
          value={selectedVariant?.colorId ?? ""}
          disabled={disabled || colors.length === 0}
          options={[
            { value: "", label: "Select color", disabled: true },
            ...colors.map((color) => ({
              value: color.id,
              label: color.name,
            })),
          ]}
          onChange={(colorId) => {
            const next =
              product.variants.find(
                (variant) =>
                  variant.colorId === colorId && variant.available > 0,
              ) ??
              product.variants.find(
                (variant) => variant.colorId === colorId,
              );
            onChange({ variantId: next?.id ?? "" });
          }}
          className="w-full max-w-[10rem]"
        />
      </div>
      <div className="grid gap-1">
        <span className="text-xs text-muted-foreground">Size</span>
        <Pick
          label={`Size for ${product.name}`}
          value={selectedVariant?.id ?? ""}
          disabled={disabled || !selectedVariant}
          options={[
            { value: "", label: "Select size", disabled: true },
            ...sizes.map((variant) => ({
              value: variant.id,
              label:
                variant.available > 0
                  ? variant.size
                  : `${variant.size} — out of stock`,
              disabled: variant.available < 1,
            })),
          ]}
          onChange={(variantId) => onChange({ variantId })}
          className="w-full max-w-[10rem]"
        />
      </div>
    </div>
  );
}
