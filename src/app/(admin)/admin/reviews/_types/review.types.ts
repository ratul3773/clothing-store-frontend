import type { Tone } from "@/components/ui/badge";
import type { ReviewStatus } from "@/redux/apis/types/review.types";

export type ReviewFilters = {
  q: string;
  rating: string;
  status: "" | ReviewStatus;
};

export const tone: Record<ReviewStatus, Tone> = {
  PUBLISHED: "green",
  HIDDEN: "gray",
};