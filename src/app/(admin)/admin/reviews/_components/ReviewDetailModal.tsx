"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Trash2, X } from "lucide-react";
import Image from "next/image";
import Modal from "@/components/cms/Modal";
import AlertDialogText from "@/components/common/Alert-Dialogue";
import { FormField } from "@/components/common/form-field";
import { CmsButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { storageUrl } from "@/lib/image";
import { replySchema } from "../_schemas/reply.schema";
import { fmtDate, stars } from "../_utils/reviews.utils";
import type { useAdminReviews } from "../_hooks/useAdminReviews";
import { Badge } from "@/components/ui/badge";
import { tone } from "../_types/review.types";


type Props = { admin: ReturnType<typeof useAdminReviews> };

export default function ReviewDetailModal({ admin }: Props) {
  const open = !!admin.selectedId;
  const review = admin.detail.data;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && admin.setSelectedId(null)}
      size="lg"
      title={review ? `Review by ${review.reviewerName}` : "Review"}
      description={
        review
          ? `${fmtDate(review.createdAt)} · ${review.orderId}`
          : "Loading review details"
      }
    >
      {admin.detail.isLoading && !review ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : review ? (
        <Detail key={review.id} admin={admin} />
      ) : (
        <p className="text-sm text-muted-foreground">Review not found.</p>
      )}
    </Modal>
  );
}

function Detail({ admin }: Props) {
  const review = admin.detail.data!;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const form = useForm({
    resolver: zodResolver(replySchema),
    defaultValues: { reply: "" },
  });

  const onReply = form.handleSubmit(async ({ reply }) => {
    const ok = await admin.submitReply(review.id, reply);
    if (ok) form.reset({ reply: "" });
  });

  return (
    <>
      <div className="space-y-4 text-[13px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base tracking-wide text-amber-500">
            {stars(review.rating)}
          </span>
          <Badge variant={tone[review.status]}>{review.status}</Badge>
          {review.purchasedSize && <Badge variant="outline">Size: {review.purchasedSize}</Badge>}
          {review.isVerifiedPurchase && (
            <Badge variant="info">Verified purchase</Badge>
          )}
        </div>

        {review.title && <p className="font-semibold">{review.title}</p>}
        {review.body && (
          <p className="whitespace-pre-wrap leading-relaxed">{review.body}</p>
        )}

        {review.imageKeys.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {review.imageKeys.map((key) => (
              <a
                key={key}
                href={storageUrl(key)}
                target="_blank"
                rel="noreferrer"
              >
                <Image
                  width={96}
                  height={96}
                  src={storageUrl(key)}
                  alt="Review photo"
                  className="size-24 rounded-md border border-border object-cover"
                  unoptimized
                />
              </a>
            ))}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          {review.status === "PENDING" && (
            <>
              <CmsButton
                variant="default"
                disabled={admin.statusLoading}
                onClick={() => void admin.changeStatus(review.id, "APPROVED")}
              >
                <Check className="size-4" /> Approve
              </CmsButton>
              <CmsButton
                variant="outline"
                disabled={admin.statusLoading}
                onClick={() => void admin.changeStatus(review.id, "REJECTED")}
              >
                <X className="size-4" /> Reject
              </CmsButton>
            </>
          )}
          <CmsButton
            variant="destructive"
            disabled={admin.deleteLoading}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-4" /> Delete review
          </CmsButton>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-2 font-medium">Admin reply</p>
          {review.reply ? (
            <div className="rounded-md bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">
                {review.reply.admin.name} · {fmtDate(review.reply.repliedAt)}
              </p>
              <p className="mt-1 whitespace-pre-wrap">{review.reply.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Replies cannot be edited or deleted.
              </p>
            </div>
          ) : (
            <form onSubmit={onReply} noValidate className="space-y-3">
              <FormField
                form={form}
                id="review-reply-text"
                name="reply"
                isAdmin
                isTextArea
                label=""
                placeholder="Write a reply visible on the product page"
                className="px-0"
              />
              <div className="flex justify-end">
                <CmsButton
                  type="submit"
                  variant="default"
                  disabled={admin.replyLoading}
                >
                  {admin.replyLoading ? "Posting..." : "Post reply"}
                </CmsButton>
              </div>
            </form>
          )}
        </div>
      </div>

      <AlertDialogText
        mode="normal"
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete review?"
        description="This permanently removes the review and its images. The order line becomes reviewable again."
        actionType="delete"
        onConfirm={() => void admin.remove(review.id)}
        disabled={admin.deleteLoading}
      />
    </>
  );
}
