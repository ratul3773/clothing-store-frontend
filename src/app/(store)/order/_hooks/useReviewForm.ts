"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { validateImageFile } from "@/lib/image";
import { apiErrorMessage, isConflictError } from "@/redux/api.utils";
import {
  useCreateGuestReviewMutation,
  useCreateReviewMutation,
  useUploadReviewImageMutation,
} from "@/redux/apis/review.api";
import type { OrderLine } from "@/redux/apis/types/order.types";

export const MAX_REVIEW_IMAGES = 5;

const schema = z.object({
  rating: z.number().int().min(1, "Select a rating").max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  body: z.string().trim().max(2000).optional().or(z.literal("")),
  purchasedSize: z.string().trim().max(50).optional().or(z.literal("")),
});

export type ReviewFormValues = z.infer<typeof schema>;

type Target = {
  orderLine: OrderLine;
  orderNumber: string;
  recipientPhone: string;
  guest: boolean;
};

const lineSize = (line: OrderLine) => {
  const sizes = [
    ...new Set(line.components.map((c) => c.size).filter(Boolean)),
  ];
  return sizes.join(" / ");
};

export function useReviewForm(onDone?: (orderLineId: string) => void) {
  const [target, setTarget] = useState<Target | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploadImage] = useUploadReviewImageMutation();
  const [createReview, createState] = useCreateReviewMutation();
  const [createGuestReview, guestState] = useCreateGuestReviewMutation();

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0, title: "", body: "", purchasedSize: "" },
  });

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const open = (next: Target) => {
    setTarget(next);
    setFiles([]);
    form.reset({
      rating: 0,
      title: "",
      body: "",
      purchasedSize: lineSize(next.orderLine),
    });
  };

  const close = () => {
    if (createState.isLoading || guestState.isLoading) return;
    setTarget(null);
    setFiles([]);
    form.reset({ rating: 0, title: "", body: "", purchasedSize: "" });
  };

  const addFiles = (picked: FileList | null) => {
    if (!picked) return;
    const next: File[] = [];
    for (const file of Array.from(picked)) {
      const err = validateImageFile(file);
      if (err) {
        toast.error(err);
        continue;
      }
      next.push(file);
    }
    setFiles((current) => {
      const room = MAX_REVIEW_IMAGES - current.length;
      if (room <= 0) {
        toast.error(`You can upload up to ${MAX_REVIEW_IMAGES} photos.`);
        return current;
      }
      if (next.length > room)
        toast.error(
          `Only ${room} more photo${room > 1 ? "s" : ""} can be added.`,
        );
      return [...current, ...next.slice(0, room)];
    });
  };

  const removeFile = (index: number) =>
    setFiles((current) => current.filter((_, i) => i !== index));

  const submit = form.handleSubmit(async (values) => {
    if (!target) return;
    try {
      const imageKeys = [];
      for (const file of files) {
        const uploaded = await uploadImage(file).unwrap();
        imageKeys.push(uploaded.key);
      }
      const payload = {
        orderLineId: target.orderLine.id,
        rating: values.rating,
        ...(values.title ? { title: values.title } : {}),
        ...(values.body ? { body: values.body } : {}),
        ...(values.purchasedSize
          ? { purchasedSize: values.purchasedSize }
          : {}),
        ...(imageKeys.length ? { imageKeys } : {}),
      };
      if (target.guest) {
        await createGuestReview({
          ...payload,
          orderNumber: target.orderNumber,
          recipientPhone: target.recipientPhone,
        }).unwrap();
      } else {
        await createReview(payload).unwrap();
      }
      const lineId = target.orderLine.id;
      toast.success("Review published.");
      setTarget(null);
      setFiles([]);
      form.reset({ rating: 0, title: "", body: "", purchasedSize: "" });
      onDone?.(lineId);
    } catch (error) {
      const lineId = target.orderLine.id;
      toast.error(apiErrorMessage(error));
      if (isConflictError(error)) {
        setTarget(null);
        setFiles([]);
        onDone?.(lineId);
      }
    }
  });

  return {
    form,
    target,
    open,
    close,
    submit,
    previews,
    addFiles,
    removeFile,
    isLoading: createState.isLoading || guestState.isLoading,
  };
}
