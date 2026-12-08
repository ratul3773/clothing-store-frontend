import { baseApi } from "../baseApi";
import { unwrapData, unwrapPaged, type Paged } from "../api.utils";
import type {
  WishlistItem,
  WishlistItemInput,
  WishlistQuery,
} from "./types/wishlist.types";

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query<Paged<WishlistItem>, WishlistQuery>({
      query: (params) => ({ url: "/wishlist", params, cache: "no-store" }),
      transformResponse: unwrapPaged<WishlistItem>,
      providesTags: ["Wishlist"],
    }),
    addWishlistItem: builder.mutation<WishlistItem, WishlistItemInput>({
      query: (body) => ({
        url: "/wishlist/items",
        method: "POST",
        body,
      }),
      transformResponse: unwrapData<WishlistItem>,
      invalidatesTags: (result) => (result ? ["Wishlist"] : []),
    }),
    removeWishlistItem: builder.mutation<
      { removed: boolean },
      WishlistItemInput
    >({
      query: ({ type, itemId }) => ({
        url: `/wishlist/items/${type}/${itemId}`,
        method: "DELETE",
      }),
      transformResponse: unwrapData<{ removed: boolean }>,
      invalidatesTags: (result) => (result ? ["Wishlist"] : []),
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useAddWishlistItemMutation,
  useRemoveWishlistItemMutation,
} = wishlistApi;
