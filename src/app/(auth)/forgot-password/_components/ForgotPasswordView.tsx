"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AlertText from "@/components/common/Alert";
import { useForgotPassword } from "../_hooks/useForgotPassword";
import RequestResetForm from "./RequestResetForm";
import ResetPasswordForm from "./ResetPasswordForm";

export default function ForgotPasswordView() {
  const {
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
  } = useForgotPassword();

  return (
    <div className="w-full max-w-lg rounded-[3px] border border-border bg-card p-6 sm:p-8">
      <div className="mb-6 space-y-1.5 px-2">
        <h1 className="font-display text-2xl">
          {step === "request" ? "Forgot password" : "Set a new password"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {step === "request" &&
            "Enter your account email and we will send you a 6-digit reset code."}
        </p>
      </div>

      {errorMessage && (
        <div className="mb-5 px-2">
          <AlertText
            title="Reset Error"
            description={errorMessage}
            setSubmitError={setErrorMessage}
            showCrossIcon={true}
          />
        </div>
      )}

      {step === "request" ? (
        <RequestResetForm
          defaultEmail={email}
          isSending={isSending}
          onSubmit={requestReset}
        />
      ) : (
        <ResetPasswordForm
          email={email}
          isSending={isSending}
          isResetting={isResetting}
          resendSeconds={resendSeconds}
          onClearError={() => setErrorMessage("")}
          onResend={resendCode}
          onChangeEmail={changeEmail}
          onSubmit={resetPassword}
        />
      )}

      <div className="mt-6 border-t border-border pt-4 px-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground underline underline-offset-4"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
