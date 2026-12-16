"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/utils";
import type {
  RequestResetValues,
  ResetPasswordValues,
} from "../_schemas/forgot-password.schema";

const RESEND_COOLDOWN = 60;

export function useForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  async function requestReset(values: RequestResetValues) {
    setErrorMessage("");
    setIsSending(true);
    const normalizedEmail = values.email.trim().toLowerCase();
    try {
      const { error } = await authClient.emailOtp.requestPasswordReset({
        email: normalizedEmail,
      });
      if (error) {
        setErrorMessage(
          error.message || "Unable to send reset code. Please try again.",
        );
        return;
      }
      setEmail(normalizedEmail);
      setStep("reset");
      setResendSeconds(RESEND_COOLDOWN);
      toast.info(
        "If an account exists for that email, we sent a 6-digit reset code.",
      );
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Unable to send reset code. Please try again."),
      );
    } finally {
      setIsSending(false);
    }
  }

  async function resendCode() {
    if (!email || resendSeconds > 0 || isSending || isResetting) return;
    setErrorMessage("");
    setIsSending(true);
    try {
      const { error } = await authClient.emailOtp.requestPasswordReset({
        email,
      });
      if (error) {
        setErrorMessage(
          error.message || "Unable to resend reset code. Please try again.",
        );
        return;
      }
      setResendSeconds(RESEND_COOLDOWN);
      toast.success("A new reset code has been sent if the account exists.");
    } catch (error) {
      setErrorMessage(
        getErrorMessage(
          error,
          "Unable to resend reset code. Please try again.",
        ),
      );
    } finally {
      setIsSending(false);
    }
  }

  async function resetPassword(values: ResetPasswordValues) {
    setErrorMessage("");
    setIsResetting(true);
    try {
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp: values.otp.trim(),
        password: values.password,
      });
      if (error) {
        setErrorMessage(
          error.message || "Unable to reset password. Please check your code.",
        );
        return;
      }
      toast.success("Password updated. Please sign in.");
      router.replace("/login");
    } catch (error) {
      setErrorMessage(
        getErrorMessage(
          error,
          "Unable to reset password. Please check your code.",
        ),
      );
    } finally {
      setIsResetting(false);
    }
  }

  function changeEmail() {
    setErrorMessage("");
    setResendSeconds(0);
    setStep("request");
  }

  return {
    step,
    email,
    errorMessage,
    setErrorMessage,
    isSending,
    isResetting,
    resendSeconds,
    requestReset,
    resendCode,
    resetPassword,
    changeEmail,
  };
}
