"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useSearchParams } from "@/lib/nav";
import { apiErrorMessage } from "@/redux/api.utils";
import {
  useDeleteAdminReviewReplyMutation,
  useGetAdminReviewQuery,
  useGetAdminReviewsQuery,
  useReplyAdminReviewMutation,
  useUpdateAdminReviewReplyMutation,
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
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("id");
  const setSelectedId = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set("id", id);
    else next.delete("id");
    setSearchParams(next);
  };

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
  const [updateReply, updateReplyState] = useUpdateAdminReviewReplyMutation();
  const [deleteReply, deleteReplyState] = useDeleteAdminReviewReplyMutation();

  const setFilter = <K extends keyof ReviewFilters>(key: K, value: ReviewFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const changeStatus = async (id: string, status: "PUBLISHED" | "HIDDEN") => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success(status === "PUBLISHED" ? "Review published" : "Review hidden");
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

  const updateReplyText = async (id: string, body: string) => {
    try {
      await updateReply({ id, body }).unwrap();
      toast.success("Reply updated");
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error));
      return false;
    }
  };

  const removeReply = async (id: string) => {
    try {
      await deleteReply(id).unwrap();
      toast.success("Reply deleted");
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
    updateReplyText,
    removeReply,
    statusLoading: statusState.isLoading,
    replyLoading: replyState.isLoading,
    updateReplyLoading: updateReplyState.isLoading,
    deleteReplyLoading: deleteReplyState.isLoading,
  };
}
