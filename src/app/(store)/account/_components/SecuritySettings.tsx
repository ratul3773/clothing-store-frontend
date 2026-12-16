"use client";

import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import PasswordStrength from "../_components/PasswordStrength";
import usePasswordChange from "../_hooks/usePasswordChange";
import { FormField } from "@/components/common/form-field";
import { FadeArc } from "@/components/animation/fade-arc";

export default function SecuritySettings() {
  const { form, show, toggle, rules, score, submit } = usePasswordChange();
  const type = show ? "text" : "password";
  return (
    <form onSubmit={form.handleSubmit(submit)} className="max-w-xl space-y-5">
      <div className="flex items-center px-1 justify-between">
        <h2 className="font-display flex items-center gap-3 sm:text-lg">
          <ShieldCheck className="text-accent" /> Change password
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={show}
          onClick={toggle}
          className="label-mono h-auto gap-1.5 p-0 text-muted-foreground hover:text-foreground"
        >
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
          {show ? "Hide" : "Show"}
        </Button>
      </div>
      <FormField
        form={form}
        id="current-password"
        name="currentPassword"
        label="Current password"
        placeholder="Enter your current password."
        type={type}
        autoComplete="current-password"
        startIcon={Lock}
        isInput
      />
      <FormField
        form={form}
        id="new-password"
        name="newPassword"
        label="New password"
        placeholder="Enter your new password."
        type={type}
        autoComplete="new-password"
        startIcon={Lock}
        isInput
      />
      <div className="px-2">
        <PasswordStrength score={score} rules={rules} />
      </div>
      <FormField
        form={form}
        id="confirm-new-password"
        name="confirmNewPassword"
        label="Confirm new password"
        placeholder="Re-enter your new password to confirm."
        type={type}
        autoComplete="new-password"
        startIcon={Lock}
        isInput
      />
      {form.formState.errors && (
        <p className="px-2 text-sm text-destructive">
          {form.formState.errors.currentPassword?.message}
        </p>
      )}
      <div className="flex px-2 justify-end">
        <Button
          type="submit"
          variant="accent"
          size="sm"
          disabled={!form.formState.isValid || form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <>
              <FadeArc className="size-3.5" />
              Changing...
            </>
          ) : (
            "Change password"
          )}
        </Button>
      </div>
    </form>
  );
}
