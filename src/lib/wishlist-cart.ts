import type { CartIntent } from "@/redux/apis/types/cart.types";
import type {
  WishlistItemInput,
  WishlistItemType,
} from "@/redux/apis/types/wishlist.types";

type ProductVariantChoice = {
  id: string;
  available: number;
};

type ComboVariantChoice = {
  id: string;
  maxQuantity: number;
};

export type WishlistSelectionProduct =
  | {
      type: "PRODUCT";
      id: string;
      inStock: boolean;
      variants: ProductVariantChoice[];
    }
  | {
      type: "COMBO";
      comboId: string;
      inStock: boolean;
      items: Array<{ id: string; variants: ComboVariantChoice[] }>;
    };

export type WishlistChoice = {
  variantId?: string;
  comboVariants?: Record<string, string>;
};

export type WishlistCartRow = {
  type: WishlistItemType;
  itemId: string;
  product?: WishlistSelectionProduct;
};

export function defaultWishlistChoice(
  product: WishlistSelectionProduct,
): WishlistChoice {
  if (product.type === "PRODUCT") {
    return {
      variantId:
        product.variants.find((variant) => variant.available > 0)?.id ??
        product.variants[0]?.id,
    };
  }
  return {
    comboVariants: Object.fromEntries(
      product.items.map((item) => [
        item.id,
        item.variants.find((variant) => variant.maxQuantity > 0)?.id ?? "",
      ]),
    ),
  };
}

export function wishlistCartIntent(
  row: WishlistCartRow,
  choice: WishlistChoice,
): CartIntent | null {
  const product = row.product;
  if (
    !product ||
    product.type !== row.type ||
    (product.type === "PRODUCT" && product.id !== row.itemId) ||
    (product.type === "COMBO" && product.comboId !== row.itemId) ||
    !product.inStock
  )
    return null;
  if (product.type === "PRODUCT") {
    const variant = product.variants.find(
      (candidate) => candidate.id === choice.variantId,
    );
    return variant && variant.available > 0
      ? { type: "add", variantId: variant.id, quantity: 1 }
      : null;
  }
  if (!product.items.length) return null;
  const selections = product.items.map((item) => {
    const variantId = choice.comboVariants?.[item.id];
    const variant = item.variants.find(
      (candidate) => candidate.id === variantId && candidate.maxQuantity > 0,
    );
    return variant ? { comboItemId: item.id, variantId: variant.id } : null;
  });
  if (selections.some((selection) => selection === null)) return null;
  return {
    type: "addCombo",
    comboId: product.comboId,
    quantity: 1,
    selections: selections.filter(
      (selection): selection is { comboItemId: string; variantId: string } =>
        selection !== null,
    ),
  };
}

export async function addWishlistRowToCart(
  row: WishlistCartRow,
  choice: WishlistChoice,
  addToCart: (intent: CartIntent) => Promise<boolean>,
  removeFromWishlist: (item: WishlistItemInput) => Promise<boolean>,
): Promise<"skipped" | "failed" | "added" | "added-remove-failed"> {
  const intent = wishlistCartIntent(row, choice);
  if (!intent) return "skipped";
  if (!(await addToCart(intent))) return "failed";
  return (await removeFromWishlist({ type: row.type, itemId: row.itemId }))
    ? "added"
    : "added-remove-failed";
}
