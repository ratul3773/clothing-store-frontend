import type { PaginationQuery } from "../../api.utils";

export type ReviewStatus = "PUBLISHED" | "HIDDEN";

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
  imageKeys: string[];
  createdAt: string;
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
  product: { name: string; slug: string; code: string | null } | null;
  combo: { name: string; slug: string } | null;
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

export type FeaturedReview = Review & {
  product: { name: string; slug: string } | null;
  combo: { name: string; slug: string } | null;
};

export type CreateReviewPayload = {
  orderLineId: string;
  rating: number;
  title?: string;
  body?: string;
  purchasedSize?: string;
  imageKeys?: string[];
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
