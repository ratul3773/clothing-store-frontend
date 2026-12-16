"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import PasswordStrength from "@/app/(store)/account/_components/PasswordStrength";
import { passwordRules } from "@/app/(store)/account/_schemas/account.schema";
import { FadeArc } from "@/components/animation/fade-arc";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "../_schemas/forgot-password.schema";

type Props = {
  email: string;
  isSending: boolean;
  isResetting: boolean;
  resendSeconds: number;
  onClearError: () => void;
  onResend: () => Promise<void>;
  onChangeEmail: () => void;
  onSubmit: (values: ResetPasswordValues) => Promise<void>;
};

const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60,
  ).padStart(2, "0")}`;

export default function ResetPasswordForm({
  email,
  isSending,
  isResetting,
  resendSeconds,
  onClearError,
  onResend,
  onChangeEmail,
  onSubmit,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      otp: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });
  const password = useWatch({
    control: form.control,
    name: "password",
    defaultValue: "",
  });
  const rules = passwordRules(password);
  const score = rules.filter(([, ok]) => ok).length;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid gap-5"
    >
      <p className="px-2 text-sm text-muted-foreground">
        Enter the 6-digit code sent to{" "}
        <span className="break-all font-medium text-foreground">{email}</span>.
      </p>

      <div className="grid gap-2 px-2">
        <Label htmlFor="reset-password-otp">Reset code</Label>
        <InputOTP
          id="reset-password-otp"
          maxLength={6}
          pattern="^[0-9]+$"
          value={form.watch("otp")}
          onChange={(value) => {
            form.setValue("otp", value, {
              shouldValidate: true,
              shouldDirty: true,
            });
            onClearError();
          }}
          disabled={isResetting}
          aria-label="Six-digit reset code"
          aria-invalid={Boolean(form.formState.errors.otp)}
        >
          <InputOTPGroup className="mx-auto gap-2">
            {Array.from({ length: 3 }, (_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                className="size-10 rounded-md border text-lg sm:size-12"
              />
            ))}
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup className="mx-auto gap-2">
            {Array.from({ length: 3 }, (_, index) => (
              <InputOTPSlot
                key={index + 3}
                index={index + 3}
                className="size-10 rounded-md border text-lg sm:size-12"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {form.formState.errors.otp && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.otp.message}
          </p>
        )}
      </div>

      <FormField
        form={form}
        id="reset-new-password"
        name="password"
        label="New password"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        placeholder="At least 8 characters"
        startIcon={LockKeyhole}
        isInput
        endAction={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 size-8"
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </Button>
        }
        required
      />

      <FormField
        form={form}
        id="reset-confirm-password"
        name="confirmPassword"
        label="Confirm new password"
        type={showConfirm ? "text" : "password"}
        autoComplete="new-password"
        placeholder="Repeat your new password"
        startIcon={LockKeyhole}
        isInput
        endAction={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShowConfirm(!showConfirm)}
            aria-label={showConfirm ? "Hide password" : "Show password"}
            className="absolute right-2 size-8"
          >
            {showConfirm ? <EyeOff /> : <Eye />}
          </Button>
        }
        required
      />

      <div className="px-2">
        <PasswordStrength score={score} rules={rules} />
      </div>

      <Button
        type="submit"
        size="md"
        className="group mx-2"
        disabled={isResetting || form.formState.isSubmitting}
      >
        {isResetting && <FadeArc />}
        {isResetting ? "Resetting password..." : "Reset password"}
        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 px-2">
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs text-muted-foreground"
          onClick={onChangeEmail}
          disabled={isResetting || isSending}
        >
          Use a different email
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs text-muted-foreground"
          onClick={() => void onResend()}
          disabled={isSending || isResetting || resendSeconds > 0}
        >
          {isSending
            ? "Sending..."
            : resendSeconds > 0
              ? `Resend code (${formatTime(resendSeconds)})`
              : "Resend code"}
        </Button>
      </div>
    </form>
  );
}
