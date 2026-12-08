import type { PaginationQuery } from "../../api.utils";
import type { PublicProduct } from "./product.types";

export type WishlistItemType = "PRODUCT" | "COMBO";

export type WishlistItem = {
  id: string;
  type: WishlistItemType;
  itemId: string;
  createdAt: string;
};

export type WishlistQuery = PaginationQuery;
export type WishlistItemInput = Pick<WishlistItem, "type" | "itemId">;
export type HydratedWishlistItem = WishlistItem & {
  product: PublicProduct | undefined;
};
