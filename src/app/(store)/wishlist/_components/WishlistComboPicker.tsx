"use client";

import { Pick } from "@/components/ui/controls";
import type { PublicProduct } from "@/redux/apis/types/product.types";

type Combo = Extract<PublicProduct, { type: "COMBO" }>;

export default function WishlistComboPicker({
  combo,
  selections,
  disabled,
  onChange,
}: {
  combo: Combo;
  selections: Record<string, string>;
  disabled: boolean;
  onChange: (componentId: string, variantId: string) => void;
}) {
  return (
    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
      {combo.items.map((item) => (
        <div key={item.id} className="grid gap-1 text-xs text-muted-foreground ">
          <span>
            {item.product.name} / {item.color.name}
          </span>
          <Pick
            label={`Size for ${item.product.name} ${item.color.name}`}
            value={selections[item.id] ?? ""}
            disabled={disabled || item.variants.length === 0}
            options={[
              { value: "", label: "Select size", disabled: true },
              ...item.variants.map((variant) => ({
                value: variant.id,
                label:
                  variant.maxQuantity > 0
                    ? variant.size
                    : `${variant.size} — out of stock`,
                disabled: variant.maxQuantity < 1,
              })),
            ]}
            onChange={(variantId) => onChange(item.id, variantId)}
            className="w-full max-w-[10rem]"
          />
        </div>
      ))}
    </div>
  );
}
