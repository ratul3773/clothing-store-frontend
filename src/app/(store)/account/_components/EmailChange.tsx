"use client";

import { AnimatePresence, motion } from "motion/react";
import { Mail, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import useEmailChange from "@/app/(store)/account/_hooks/useEmailChange";
import { cn } from "@/lib/utils";
import { FormField } from "@/components/common/form-field";
import { FadeArc } from "@/components/animation/fade-arc";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useEffect, useState } from "react";
import { RESEND_STORAGE_KEY } from "@/components/common/auth/otp-form";

export default function EmailChange({ email }: { email: string }) {
  const {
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
  } = useEmailChange();
  const [timerReady, setTimerReady] = useState(false);
  useEffect(() => {
    const storedExpiry = localStorage.getItem(RESEND_STORAGE_KEY);
    const expiry = storedExpiry ? Number(storedExpiry) : 0;

    if (expiry > Date.now()) {
      setResendSeconds(Math.ceil((expiry - Date.now()) / 1000));
    } else {
      localStorage.removeItem(RESEND_STORAGE_KEY);
      setResendSeconds(0);
    }

    setTimerReady(true);
  }, []);

  useEffect(() => {
    if (!timerReady || resendSeconds <= 0) return;

    const timer = window.setInterval(() => {
      const storedExpiry = Number(
        localStorage.getItem(RESEND_STORAGE_KEY) || 0,
      );

      const remaining = Math.max(
        0,
        Math.ceil((storedExpiry - Date.now()) / 1000),
      );

      setResendSeconds(remaining);

      if (remaining === 0) {
        localStorage.removeItem(RESEND_STORAGE_KEY);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [timerReady, resendSeconds]);
  return (
    <section className="space-y-5">
      <h2 className="font-display sm:text-lg">Email address</h2>
      <div className="flex items-center gap-3 rounded-[3px] border border-border bg-card/70 p-4">
        <MailCheck className="text-moss" size={20} />
        <div className="min-w-0 flex-1">
          <p className="label-mono text-muted-foreground">Current · verified</p>
          <p className="truncate font-semibold">{email}</p>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {!pending ? (
          <motion.div
            key="new"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            <form
              noValidate
              onSubmit={requestEmailChangeForm.handleSubmit(requestEmailChange)}
              className="space-y-3"
            >
              <FormField
                form={requestEmailChangeForm}
                id="new-email"
                name="newEmail"
                label="New email"
                type="email"
                placeholder="you@example.com"
                isInput
                className="px-0"
                startIcon={Mail}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="outline"
                  disabled={
                    pending || !requestEmailChangeForm.formState.isValid
                  }
                >
                  {isSending ? (
                    <>
                      <FadeArc className="size-3.5" />
                      Sending...
                    </>
                  ) : (
                    "Send verification code"
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="verify"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3 rounded-[3px] border border-accent bg-accent/10 p-4"
          >
            <p className="text-sm">
              We sent a 6-digit code to <b>{pending.newEmail}</b>. Your email
              stays <b>{email}</b> until it is verified.
            </p>
            <form
              onSubmit={changeEmailForm.handleSubmit(changeEmail)}
              className="space-y-3"
            >
              <InputOTP
                id="phone-verification-otp"
                maxLength={6}
                pattern="^[0-9]+$"
                value={changeEmailForm.watch("code")}
                onChange={(value) => {
                  changeEmailForm.setValue("code", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
                disabled={isLoading}
                aria-label="Six-digit verification code"
                aria-invalid={Boolean(changeEmailForm.formState.errors.code)}
              >
                <InputOTPGroup className="mx-auto gap-2">
                  {Array.from({ length: 3 }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="size-10 rounded-md border border-accent/50 text-lg sm:size-12"
                    />
                  ))}
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup className="mx-auto gap-2">
                  {Array.from({ length: 3 }, (_, index) => (
                    <InputOTPSlot
                      key={index + 3}
                      index={index + 3}
                      className="size-10 rounded-md border border-accent/50 text-lg sm:size-12"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  variant="accent"
                  disabled={changeEmailForm.getValues().code.length !== 6}
                >
                  {isLoading ? (
                    <>
                      <FadeArc className="size-3.5" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & change email"
                  )}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => requestEmailChange(pending)}
                  disabled={
                    resendSeconds > 0 || isSending || isLoading || !timerReady
                  }
                >
                  {isSending ? (
                    <>
                      <FadeArc className="size-3.5" />
                      Resending...
                    </>
                  ) : resendSeconds > 0 ? (
                    `Resend in ${resendSeconds}s`
                  ) : (
                    "Resend"
                  )}
                </Button>
                <Button
                  variant="ghost"
                  disabled={isSending || isLoading}
                  onClick={() => {
                    changeEmailForm.reset();
                    requestEmailChangeForm.reset();
                    setPending(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
