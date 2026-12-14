"use client";

import Image from "next/image";
import { Controller } from "react-hook-form";
import { FormField } from "@/components/common/form-field";
import ReviewImagePicker from "@/components/common/ReviewImagePicker";
import StarRating from "@/components/common/StarRating";
import { Button } from "@/components/ui/button";
import {
  DialogRoot,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { OrderLine } from "@/redux/apis/types/order.types";
import { MAX_REVIEW_IMAGES, type useReviewForm } from "../_hooks/useReviewForm";
import { FadeArc } from "@/components/animation/fade-arc";
import { TextShimmerWave } from "@/components/animation/text-shimmer";

type Props = {
  form: ReturnType<typeof useReviewForm>;
};

function lineMeta(line: OrderLine) {
  const parts = line.components
    .map((c) => [c.color, c.size].filter(Boolean).join(" / "))
    .filter(Boolean);
  return [...new Set(parts)].join(" • ");
}

export default function ReviewFormDialog({ form }: Props) {
  const line = form.target?.orderLine;
  const open = !!form.target;

  return (
    <DialogRoot open={open} onOpenChange={(next) => !next && form.close()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Write a review</DialogTitle>
          <DialogDescription>
            Share your experience. Reviews are published after approval.
          </DialogDescription>
        </DialogHeader>

        {line && (
          <form onSubmit={form.submit} noValidate className="space-y-4">
            <div className="flex items-center gap-3 rounded-[3px] border border-border bg-muted/30 p-3">
              <Image
                src={
                  line.imageUrl ??
                  line.components.find((c) => c.imageUrl)?.imageUrl ??
                  "/product-placeholder.svg"
                }
                alt={line.name}
                width={52}
                height={66}
                className="h-[66px] w-[52px] rounded-[2px] object-cover"
              />
              <div className="min-w-0">
                <p className="font-semibold leading-tight">{line.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lineMeta(line) || "Order item"}
                </p>
              </div>
            </div>

            <Controller
              control={form.form.control}
              name="rating"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Rating</FieldLabel>
                  <StarRating
                    value={field.value}
                    onChange={field.onChange}
                    size={28}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <FormField
              form={form.form}
              id="review-title"
              name="title"
              label="Title (optional)"
              isInput
              placeholder="What stood out?"
              maxLength={120}
            />
            <FormField
              form={form.form}
              id="review-body"
              name="body"
              label="Review (optional)"
              isTextArea
              placeholder="Fabric, fit, delivery experience..."
              maxLength={2000}
              rows={4}
            />
            <FormField
              form={form.form}
              id="review-size"
              name="purchasedSize"
              label="Size purchased (optional)"
              isInput
              placeholder="e.g. M"
              maxLength={50}
            />

            <ReviewImagePicker
              images={form.previews}
              max={MAX_REVIEW_IMAGES}
              disabled={form.isLoading}
              onAdd={form.addFiles}
              onRemove={form.removeFile}
            />

            <DialogFooter className="sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={form.close}
                disabled={form.isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent" disabled={form.isLoading}>
                {form.isLoading ? <><FadeArc className="size-3.5" /><TextShimmerWave>Submitting...</TextShimmerWave></> : "Submit review"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </DialogRoot>
  );
}
