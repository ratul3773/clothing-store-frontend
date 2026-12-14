"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Pencil, Reply, Save, Trash2 } from "lucide-react";
import Image from "next/image";
import Dialog from "@/components/ui/dialog";
import AlertDialogText from "@/components/ui/confirm-dialog";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { storageUrl } from "@/lib/image";
import { replySchema } from "../_schemas/reply.schema";
import { fmtDate, stars } from "../_utils/reviews.utils";
import type { useAdminReviews } from "../_hooks/useAdminReviews";
import { Badge } from "@/components/ui/badge";
import { tone } from "../_types/review.types";
import { FadeArc } from "@/components/animation/fade-arc";

type Props = { admin: ReturnType<typeof useAdminReviews> };

export default function ReviewDetailModal({ admin }: Props) {
  const open = !!admin.selectedId;
  const review = admin.detail.data;

  return (
    <Dialog
      isAdmin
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
        <div role="status" aria-label="Loading review details" className="space-y-4">
          <span className="sr-only">Loading review details…</span>
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3.5 w-28" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="space-y-2 rounded-md border border-border p-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="size-16 rounded-md" />
            <Skeleton className="size-16 rounded-md" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Skeleton className="h-8 w-24 rounded-md" />
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>
        </div>
      ) : review ? (
        <Detail key={review.id} admin={admin} />
      ) : (
        <p className="text-sm text-muted-foreground">Review not found.</p>
      )}
    </Dialog>
  );
}

function Detail({ admin }: Props) {
  const review = admin.detail.data!;
  const [confirmStatus, setConfirmStatus] = useState<
    "PUBLISHED" | "HIDDEN" | null
  >(null);
  const [editingReply, setEditingReply] = useState(false);
  const [confirmDeleteReply, setConfirmDeleteReply] = useState(false);
  const form = useForm({
    resolver: zodResolver(replySchema),
    defaultValues: { reply: "" },
  });

  const onReply = form.handleSubmit(async ({ reply }) => {
    const ok =
      review.reply && editingReply
        ? await admin.updateReplyText(review.id, reply)
        : await admin.submitReply(review.id, reply);
    if (ok) {
      form.reset({ reply: "" });
      setEditingReply(false);
    }
  });

  const startEditReply = () => {
    form.reset({ reply: review.reply?.body ?? "" });
    setEditingReply(true);
  };

  const nextStatus = review.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED";

  return (
    <div className="space-y-4 text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-base tracking-wide text-amber-500">
          {stars(review.rating)}
        </span>
        <Badge tone={tone[review.status]}>{review.status}</Badge>
        {review.purchasedSize && (
          <Badge tone="gray">Size: {review.purchasedSize}</Badge>
        )}
        {review.isVerifiedPurchase && (
          <Badge tone="blue">Verified purchase</Badge>
        )}
      </div>

      <div className="rounded-md border border-border bg-muted/30 p-3">
        <p className="text-xs text-muted-foreground">Reviewed item</p>
        <p className="mt-1 font-medium">
          {review.product?.name ?? review.combo?.name ?? "Unknown item"}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{review.combo ? "Combo" : "Product"}</span>
          {(review.product?.slug ?? review.combo?.slug) && (
            <span>Slug: {review.product?.slug ?? review.combo?.slug}</span>
          )}
          {review.product?.code && <span>Code: {review.product.code}</span>}
        </div>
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
        <Button
          isAdmin
          variant={review.status === "PUBLISHED" ? "outline" : "default"}
          disabled={admin.statusLoading}
          onClick={() => setConfirmStatus(nextStatus)}
        >
          {review.status === "PUBLISHED" ? (
            <>
              <EyeOff className="size-4" />
              Hide review
            </>
          ) : (
            <>
              <Eye className="size-4" />
              Restore review
            </>
          )}
        </Button>
      </div>

      <div className="border-t border-border pt-4">
        <p className="mb-2 font-medium">Admin reply</p>
        {review.reply && !editingReply ? (
          <div className="rounded-md bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">
              {review.reply.admin.name} · {fmtDate(review.reply.repliedAt)}
            </p>
            <p className="mt-1 whitespace-pre-wrap">{review.reply.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                isAdmin
                type="button"
                variant="outline"
                size="sm"
                onClick={startEditReply}
              >
                <Pencil className="size-4" /> Edit
              </Button>
              <Button
                isAdmin
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setConfirmDeleteReply(true)}
                disabled={admin.deleteReplyLoading}
              >
                {admin.deleteReplyLoading ? (
                  <>
                    <FadeArc className="size-3.5" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="size-4" /> Delete reply
                  </>
                )}
              </Button>
            </div>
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
            <div className="flex justify-end gap-2">
              {editingReply && (
                <Button
                  isAdmin
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingReply(false);
                    form.reset({ reply: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button
                isAdmin
                type="submit"
                variant="default"
                disabled={admin.replyLoading || admin.updateReplyLoading}
              >
                {editingReply ? (
                  admin.updateReplyLoading ? (
                    <>
                      <FadeArc className="size-3.5" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="size-3.5" /> Save reply
                    </>
                  )
                ) : admin.replyLoading ? (
                  <>
                    <FadeArc className="size-3.5" /> Posting...
                  </>
                ) : (
                  <>
                    <Reply className="size-3.5" /> Post reply
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>

      <AlertDialogText
        isAdmin
        open={!!confirmStatus}
        onOpenChange={(open) => !open && setConfirmStatus(null)}
        title={
          nextStatus === "HIDDEN" ? "Hide this review?" : "Restore this review?"
        }
        description={
          nextStatus === "HIDDEN"
            ? "This review will be hidden from the store. It will be permanently removed after the retention period."
            : "This review will be visible on the store again."
        }
        actionType={nextStatus === "HIDDEN" ? "warning" : "confirm"}
        onConfirm={() => {
          if (!confirmStatus) return;
          void admin.changeStatus(review.id, confirmStatus);
          setConfirmStatus(null);
        }}
        disabled={admin.statusLoading}
      />

      <AlertDialogText
        isAdmin
        open={confirmDeleteReply}
        onOpenChange={setConfirmDeleteReply}
        title="Delete this reply?"
        description="The reply will be removed from the review. You can post a new reply later."
        actionType="delete"
        onConfirm={() => {
          void admin.removeReply(review.id);
          setConfirmDeleteReply(false);
          setEditingReply(false);
        }}
        disabled={admin.deleteReplyLoading}
      />
    </div>
  );
}
