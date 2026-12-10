import { baseApi } from "../baseApi";
import {
  unwrapData,
  unwrapPaged,
  type Paged,
  type PageMeta,
} from "../api.utils";
import type {
  AdminReview,
  AdminReviewListQuery,
  CreateGuestReviewPayload,
  CreateReviewPayload,
  FeaturedReview,
  MyReview,
  ReviewListData,
  ReviewListQuery,
  ReviewStatus,
  UploadedReviewImage,
} from "./types/review.types";

type ListArg = ReviewListQuery & { id: string };
type MyListArg = { page?: number; limit?: number; owner: string };
type AdminListArg = AdminReviewListQuery & { owner: string };

export const reviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadReviewImage: builder.mutation<UploadedReviewImage, File>({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return { url: "/reviews/uploads", method: "POST", body };
      },
      transformResponse: unwrapData<UploadedReviewImage>,
    }),
    createReview: builder.mutation<MyReview, CreateReviewPayload>({
      query: (body) => ({ url: "/reviews", method: "POST", body }),
      transformResponse: unwrapData<MyReview>,
      invalidatesTags: [
        { type: "Reviews", id: "LIST" },
        { type: "Reviews", id: "MINE" },
        { type: "Order" },
      ],
    }),
    createGuestReview: builder.mutation<MyReview, CreateGuestReviewPayload>({
      query: (body) => ({ url: "/reviews/guest", method: "POST", body }),
      transformResponse: unwrapData<MyReview>,
      invalidatesTags: [
        { type: "Reviews", id: "LIST" },
        { type: "Reviews", id: "MINE" },
        { type: "Order" },
      ],
    }),
    getProductReviews: builder.query<
      ReviewListData & { meta?: PageMeta },
      ListArg
    >({
      query: ({ id, ...params }) => ({
        url: `/reviews/product/${id}`,
        params,
        cache: "no-store",
      }),
      transformResponse: (response: unknown) => {
        const envelope = response as { data: ReviewListData; meta?: PageMeta };
        return { ...envelope.data, meta: envelope.meta };
      },
      providesTags: (_r, _e, { id }) => [
        { type: "Reviews", id: "LIST" },
        { type: "Reviews", id: `product-${id}` },
      ],
    }),
    getComboReviews: builder.query<
      ReviewListData & { meta?: PageMeta },
      ListArg
    >({
      query: ({ id, ...params }) => ({
        url: `/reviews/combo/${id}`,
        params,
        cache: "no-store",
      }),
      transformResponse: (response: unknown) => {
        const envelope = response as { data: ReviewListData; meta?: PageMeta };
        return { ...envelope.data, meta: envelope.meta };
      },
      providesTags: (_r, _e, { id }) => [
        { type: "Reviews", id: "LIST" },
        { type: "Reviews", id: `combo-${id}` },
      ],
    }),
    getFeaturedReviews: builder.query<
      FeaturedReview[],
      { limit?: number } | void
    >({
      query: (params) => ({
        url: "/reviews/featured",
        params: params ?? undefined,
        cache: "no-store",
      }),
      transformResponse: unwrapData<FeaturedReview[]>,
      providesTags: [{ type: "Reviews", id: "LIST" }],
    }),
    getMyReviews: builder.query<Paged<MyReview>, MyListArg>({
      query: ({ owner: _owner, ...params }) => ({
        url: "/reviews/me",
        params,
        cache: "no-store",
      }),
      transformResponse: unwrapPaged<MyReview>,
      providesTags: [{ type: "Reviews", id: "MINE" }],
    }),
    getAdminReviews: builder.query<Paged<AdminReview>, AdminListArg>({
      query: ({ owner: _owner, ...params }) => ({
        url: "/admin/reviews",
        params,
        cache: "no-store",
      }),
      transformResponse: unwrapPaged<AdminReview>,
      providesTags: [{ type: "Reviews", id: "ADMIN" }],
    }),
    getAdminReview: builder.query<AdminReview, { id: string; owner: string }>({
      query: ({ id }) => ({ url: `/admin/reviews/${id}`, cache: "no-store" }),
      transformResponse: unwrapData<AdminReview>,
      providesTags: (_r, _e, { id }) => [{ type: "Reviews", id }],
    }),
    updateAdminReviewStatus: builder.mutation<
      AdminReview,
      { id: string; status: ReviewStatus }
    >({
      query: ({ id, status }) => ({
        url: `/admin/reviews/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      transformResponse: unwrapData<AdminReview>,
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Reviews", id },
        { type: "Reviews", id: "ADMIN" },
        { type: "Reviews", id: "LIST" },
        { type: "Reviews", id: "MINE" },
      ],
    }),
    replyAdminReview: builder.mutation<
      AdminReview,
      { id: string; body: string }
    >({
      query: ({ id, body }) => ({
        url: `/admin/reviews/${id}/reply`,
        method: "POST",
        body: { body },
      }),
      transformResponse: unwrapData<AdminReview>,
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Reviews", id },
        { type: "Reviews", id: "ADMIN" },
        { type: "Reviews", id: "LIST" },
      ],
    }),
    updateAdminReviewReply: builder.mutation<
      AdminReview,
      { id: string; body: string }
    >({
      query: ({ id, body }) => ({
        url: `/admin/reviews/${id}/update-reply`,
        method: "PATCH",
        body: { body },
      }),
      transformResponse: unwrapData<AdminReview>,
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Reviews", id },
        { type: "Reviews", id: "ADMIN" },
        { type: "Reviews", id: "LIST" },
      ],
    }),
    deleteAdminReviewReply: builder.mutation<AdminReview, string>({
      query: (id) => ({ url: `/admin/reviews/${id}/delete-reply`, method: "DELETE" }),
      transformResponse: unwrapData<AdminReview>,
      invalidatesTags: (_r, _e, id) => [
        { type: "Reviews", id },
        { type: "Reviews", id: "ADMIN" },
        { type: "Reviews", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useUploadReviewImageMutation,
  useCreateReviewMutation,
  useCreateGuestReviewMutation,
  useGetProductReviewsQuery,
  useGetComboReviewsQuery,
  useGetFeaturedReviewsQuery,
  useGetMyReviewsQuery,
  useGetAdminReviewsQuery,
  useGetAdminReviewQuery,
  useUpdateAdminReviewStatusMutation,
  useReplyAdminReviewMutation,
  useUpdateAdminReviewReplyMutation,
  useDeleteAdminReviewReplyMutation,
} = reviewApi;
