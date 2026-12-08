"use client";

import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/redux/api.utils";
import {
  useAddWishlistItemMutation,
  useGetWishlistQuery,
  useRemoveWishlistItemMutation,
} from "@/redux/apis/wishlist.api";
import type {
  HydratedWishlistItem,
  WishlistItemInput,
  WishlistItemType,
} from "@/redux/apis/types/wishlist.types";
import type { PublicProduct } from "@/redux/apis/types/product.types";
import { useGetProductsByIdsQuery } from "@/redux/apis/product.api";

const wishlistKey = (type: WishlistItemType, itemId: string) =>
  `${type}:${itemId}`;

export default function useWishlist(hydrate = true) {
  const query = useGetWishlistQuery({ page: 1, limit: 20 });
  const cachedItems = query.currentData?.items;
  const items = useMemo(() => cachedItems ?? [], [cachedItems]);
  const ids = useMemo(
    () => [...new Set(items.map((item) => item.itemId))],
    [items],
  );
  const productsQuery = useGetProductsByIdsQuery(ids, {
    skip: !hydrate || ids.length === 0,
  });
  const products = useMemo(() => {
    const byKey = new Map<string, PublicProduct>();
    for (const product of productsQuery.currentData ?? []) {
      const itemId = product.type === "COMBO" ? product.comboId : product.id;
      byKey.set(wishlistKey(product.type, itemId), product);
    }
    return byKey;
  }, [productsQuery.currentData]);
  const hydratedItems = useMemo<HydratedWishlistItem[]>(
    () =>
      items.map((item) => ({
        ...item,
        product: products.get(wishlistKey(item.type, item.itemId)),
      })),
    [items, products],
  );
  const [addItem, addResult] = useAddWishlistItemMutation({
    fixedCacheKey: "wishlist:add",
  });
  const [removeItem, removeResult] = useRemoveWishlistItemMutation({
    fixedCacheKey: "wishlist:remove",
  });
  const refetchWishlist = query.refetch;
  const refetchProducts = productsQuery.refetch;
  const has = useCallback(
    (type: WishlistItemType, itemId: string) =>
      items.some((item) => item.type === type && item.itemId === itemId),
    [items],
  );
  const runMutation = useCallback(
    async (
      operation: () => Promise<unknown>,
      successMessage: string,
      notify: boolean,
    ) => {
      try {
        await operation();
        if (notify) toast.success(successMessage);
        return true;
      } catch (error) {
        if (notify)
          toast.error(apiErrorMessage(error, "Could not update your wishlist."));
        return false;
      }
    },
    [],
  );
  const add = useCallback(
    (input: WishlistItemInput) =>
      runMutation(
        () => addItem(input).unwrap(),
        "Added to wishlist",
        true,
      ),
    [addItem, runMutation],
  );
  const remove = useCallback(
    (
      input: WishlistItemInput,
      options: { notify?: boolean } = {},
    ) =>
      runMutation(
        () => removeItem(input).unwrap(),
        "Removed from wishlist",
        options.notify ?? true,
      ),
    [removeItem, runMutation],
  );
  const toggle = useCallback(
    (input: WishlistItemInput) =>
      has(input.type, input.itemId) ? remove(input) : add(input),
    [add, has, remove],
  );
  const refetch = useCallback(async () => {
    await refetchWishlist();
    if (hydrate && ids.length) await refetchProducts();
  }, [hydrate, ids.length, refetchProducts, refetchWishlist]);

  return {
    items,
    hydratedItems,
    count: query.currentData?.meta?.total ?? items.length,
    has,
    add,
    remove,
    toggle,
    pending: addResult.isLoading || removeResult.isLoading,
    isLoading: query.isLoading || productsQuery.isLoading,
    isFetching: query.isFetching || productsQuery.isFetching,
    error: query.error ?? productsQuery.error,
    refetch,
  };
}
