import type { ReviewStatus } from "@/redux/apis/types/review.types";

export type ReviewFilters = {
  q: string;
  rating: string;
  status: "" | ReviewStatus;
};

export const tone = { PENDING: "warning", APPROVED: "default", REJECTED: "destructive" } as const;