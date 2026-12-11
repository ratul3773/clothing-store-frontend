import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    credentials: "include",
  }),

  tagTypes: [
    "Coupons",
    "Coupon",
    "Combos",
    "Combo",
    "Auth",
    "Products",
    "Product",
    "Categories",
    "Category",
    "Variant",
    "Catalog",
    "Image",
    "Offer",
    "Inventory",
    "Order",
    "Customer",
    "Message",
    "Cart",
    "Wishlist",
    "Address",
    "Reviews",
    "Notifications",
  ] as const,

  endpoints: () => ({}),
});
