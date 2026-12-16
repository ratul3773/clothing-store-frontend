"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { FadeArc } from "@/components/animation/fade-arc";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import {
  requestResetSchema,
  type RequestResetValues,
} from "../_schemas/forgot-password.schema";

type Props = {
  defaultEmail?: string;
  isSending: boolean;
  onSubmit: (values: RequestResetValues) => Promise<void>;
};

export default function RequestResetForm({
  defaultEmail = "",
  isSending,
  onSubmit,
}: Props) {
  const form = useForm<RequestResetValues>({
    resolver: zodResolver(requestResetSchema),
    defaultValues: { email: defaultEmail },
    mode: "onChange",
  });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid gap-5"
    >
      <FormField
        form={form}
        id="forgot-email"
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        startIcon={Mail}
        isInput
        required
      />

      <Button
        type="submit"
        size="md"
        className="group mx-2"
        disabled={isSending || form.formState.isSubmitting}
      >
        {isSending && <FadeArc />}
        {isSending ? "Sending code..." : "Send reset code"}
        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
      </Button>
    </form>
  );
}
