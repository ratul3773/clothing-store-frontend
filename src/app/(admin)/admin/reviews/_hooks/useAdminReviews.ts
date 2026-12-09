"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage } from "@/redux/api.utils";
import {
  useDeleteAdminReviewMutation,
  useGetAdminReviewQuery,
  useGetAdminReviewsQuery,
  useReplyAdminReviewMutation,
  useUpdateAdminReviewStatusMutation,
} from "@/redux/apis/review.api";
import { EMPTY_FILTERS } from "../_constants/reviews.constants";
import type { ReviewFilters } from "../_types/review.types";

export function useAdminReviews() {
  const session = authClient.useSession();
  const owner = session.data?.user?.id ?? "";
  const [filters, setFilters] = useState<ReviewFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const query = useGetAdminReviewsQuery(
    {
      owner,
      page,
      limit,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.rating ? { rating: Number(filters.rating) } : {}),
      ...(filters.q.trim() ? { q: filters.q.trim() } : {}),
    },
    { skip: !owner, refetchOnMountOrArgChange: true },
  );

  const detail = useGetAdminReviewQuery(
    { id: selectedId ?? "", owner },
    { skip: !owner || !selectedId },
  );

  const [updateStatus, statusState] = useUpdateAdminReviewStatusMutation();
  const [reply, replyState] = useReplyAdminReviewMutation();
  const [deleteReview, deleteState] = useDeleteAdminReviewMutation();

  const setFilter = <K extends keyof ReviewFilters>(key: K, value: ReviewFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const changeStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success(status === "APPROVED" ? "Review approved" : "Review rejected");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  const submitReply = async (id: string, body: string) => {
    try {
      await reply({ id, body }).unwrap();
      toast.success("Reply posted");
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error));
      return false;
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteReview(id).unwrap();
      toast.success("Review deleted");
      setSelectedId(null);
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error));
      return false;
    }
  };

  return {
    sessionPending: session.isPending,
    filters,
    setFilter,
    page,
    setPage,
    limit,
    setLimit: (value: number) => {
      setLimit(value);
      setPage(1);
    },
    query,
    detail,
    selectedId,
    setSelectedId,
    changeStatus,
    submitReply,
    remove,
    statusLoading: statusState.isLoading,
    replyLoading: replyState.isLoading,
    deleteLoading: deleteState.isLoading,
  };
}
