"use client";

import { useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  isEmailValid,
  requestEmailChangeSchema,
  RequestEmailChangeValues,
} from "../_schemas/account.schema";
import { useForm } from "react-hook-form";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage } from "@/redux/api.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RESEND_COOLDOWN,
  RESEND_STORAGE_KEY,
} from "@/components/common/auth/otp-form";
import {
  OtpFormValues,
  otpSchema,
} from "@/components/common/auth/auth.schemas";

export default function useEmailChange() {
  const { toast, toastError } = useStore();
  const [pending, setPending] = useState<RequestEmailChangeValues | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const requestEmailChangeForm = useForm<RequestEmailChangeValues>({
    resolver: zodResolver(requestEmailChangeSchema),
    defaultValues: {
      newEmail: "",
    },
    mode: "onChange",
  });
  const changeEmailForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
    mode: "onChange",
  });
  const requestEmailChange = async (values: RequestEmailChangeValues) => {
    setIsSending(true);
    if (!isEmailValid(values.newEmail)) {
      toastError("Please enter a valid email address.");
      return;
    }
    try {
      const { data, error } = await authClient.emailOtp.requestEmailChange({
        newEmail: values.newEmail, // required, New email address to send the OTP.
      });
      if (error) {
        toastError(apiErrorMessage(error));
        setIsSending(false);
        changeEmailForm.reset();
        return;
      }
      setPending(values);
      const expiry = Date.now() + RESEND_COOLDOWN * 1000;

      localStorage.setItem(RESEND_STORAGE_KEY, String(expiry));
      setResendSeconds(RESEND_COOLDOWN);
      toast("Verification code sent to your new email address.");
    } catch (error) {
      toastError(apiErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  };

  const changeEmail = async (values: OtpFormValues) => {
    setIsLoading(true);
    if (!pending) {
      toastError("Please request a verification code first.");
      setIsLoading(false);
      return;
    }
    if (values.otp.trim().length !== 6) {
      toastError("Please enter the 6-digit verification code.");
      setIsLoading(false);
      return;
    }
    try {
      const { data, error } = await authClient.emailOtp.changeEmail({
        newEmail: pending.newEmail,
        otp: values.otp,
      });
      if (error) {
        toastError(apiErrorMessage(error));
        return;
      }
      await authClient.revokeOtherSessions();
      await authClient.updateSession({
        fetchOptions: {
          credentials: "include",
        },
      });
      toast("Email changed successfully.");
    } catch (error) {
      toastError(apiErrorMessage(error));
    } finally {
      changeEmailForm.reset();
      requestEmailChangeForm.reset();
      setPending(null);
      setIsLoading(false);
    }
  };

  return {
    pending,
    setPending,
    isLoading,
    isSending,
    resendSeconds,
    setResendSeconds,
    requestEmailChangeForm,
    changeEmailForm,
    requestEmailChange,
    changeEmail,
  };
}
