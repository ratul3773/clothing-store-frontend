import { baseApi } from "../baseApi";
import {
  unwrapData,
  unwrapPaged,
  type Paged,
  type PaginationQuery,
} from "../api.utils";
import type {
  AdminCouponDetail,
  Coupon,
  CreateCoupon,
  UpdateCoupon,
} from "./types/coupon.types";

export const couponApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCoupons: builder.query<
      Paged<Coupon>,
      PaginationQuery & { owner: string }
    >({
      query: ({ page, limit }) => ({
        url: "/coupons",
        params: { page, limit },
        cache: "no-store",
      }),
      transformResponse: unwrapPaged<Coupon>,
      providesTags: ["Coupons"],
      keepUnusedDataFor: 0,
    }),
    getAdminCoupons: builder.query<
      Paged<Coupon>,
      PaginationQuery & { owner: string }
    >({
      query: ({ page, limit }) => ({
        url: "/admin/coupons",
        params: { page, limit },
        cache: "no-store",
      }),
      transformResponse: unwrapPaged<Coupon>,
      providesTags: ["Coupons"],
    }),
    getAdminCoupon: builder.query<
      AdminCouponDetail,
      { id: string; owner: string }
    >({
      query: ({ id }) => ({ url: `/admin/coupons/${id}`, cache: "no-store" }),
      transformResponse: unwrapData<AdminCouponDetail>,
      providesTags: (_result, _error, { id }) => [{ type: "Coupon", id }],
      keepUnusedDataFor: 0,
    }),
    createCoupon: builder.mutation<Coupon, CreateCoupon>({
      query: (body) => ({ url: "/admin/coupons", method: "POST", body }),
      transformResponse: unwrapData<Coupon>,
      invalidatesTags: (result) => (result ? ["Coupons"] : []),
    }),
    updateCoupon: builder.mutation<Coupon, { id: string; body: UpdateCoupon }>({
      query: ({ id, body }) => ({
        url: `/admin/coupons/${id}`,
        method: "PATCH",
        body,
      }),
      transformResponse: unwrapData<Coupon>,
      invalidatesTags: (result, _error, { id }) =>
        result ? ["Coupons", { type: "Coupon", id }] : [],
    }),
  }),
});
export const {
  useGetCouponsQuery,
  useGetAdminCouponsQuery,
  useGetAdminCouponQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
} = couponApi;
