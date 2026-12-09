import type { PaginationQuery } from "../../api.utils";

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ReviewImage = {
  id: string;
  key: string;
  width: number | null;
  height: number | null;
};

export type ReviewReply = {
  body: string;
  repliedAt: string;
  admin: { name: string; id?: string };
  repliedById?: string;
};

export type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  purchasedSize: string | null;
  reviewerName: string;
  createdAt: string;
  images: ReviewImage[];
  reply: ReviewReply | null;
};

export type MyReview = Review & {
  status: ReviewStatus;
  orderLineId: string;
  productId: string | null;
  comboId: string | null;
};

export type AdminReview = MyReview & {
  orderId: string;
  customerId: string | null;
  isVerifiedPurchase: boolean;
  updatedAt: string;
};

export type ReviewSummary = {
  averageRating: number;
  total: number;
  counts: { 1: number; 2: number; 3: number; 4: number; 5: number };
};

export type ReviewListData = {
  reviews: Review[];
  summary: ReviewSummary;
};

export type ReviewSort = "newest" | "rating_desc" | "rating_asc";

export type ReviewListQuery = PaginationQuery & { sort?: ReviewSort };

export type AdminReviewListQuery = PaginationQuery & {
  status?: ReviewStatus;
  productId?: string;
  comboId?: string;
  rating?: number;
  q?: string;
};

export type ReviewImageInput = {
  key: string;
  width?: number | null;
  height?: number | null;
};

export type CreateReviewPayload = {
  orderLineId: string;
  rating: number;
  title?: string;
  body?: string;
  purchasedSize?: string;
  images?: ReviewImageInput[];
};

export type CreateGuestReviewPayload = CreateReviewPayload & {
  orderNumber: string;
  recipientPhone: string;
};

export type UploadedReviewImage = {
  key: string;
  width: number | null;
  height: number | null;
};
