"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
// import { Field, inputCls } from '@/components/common/FormField'
import { useStore } from "@/components/providers/StoreProvider";
import EmailChange from "@/app/(store)/account/_components/EmailChange";
import { isProfileValid } from "@/app/(store)/account/_schemas/account.schema";
import { FormField } from "@/components/common/form-field";
import useSettings from "../_hooks/useSettings";
import { FadeArc } from "@/components/animation/fade-arc";
import { Pencil, PenSquare, Phone, User } from "lucide-react";

export default function ProfileSettings({
  user,
}: {
  user: { name: string; phone: string; email: string };
}) {
  const { form, submit } = useSettings();
  useEffect(() => {
    form.reset({
      name: user.name || "",
      phone: user.phone || "",
    });
  }, [user, form]);
  return (
    <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
      <section className="space-y-5">
        <h2 className="font-display sm:text-lg px-2">Your details</h2>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-5">
          <FormField
            form={form}
            id="name"
            name="name"
            label="Full name"
            placeholder="Enter your full name"
            startIcon={User}
            isInput
          />
          <FormField
            form={form}
            id="phone"
            name="phone"
            label="Mobile number"
            placeholder="Enter your mobile number"
            inputMode="tel"
            startIcon={Phone}
            isInput
          />
          <div className="flex justify-end gap-3 px-2">
            <Button
              variant="ghost"
              size="sm"
              type="reset"
              onClick={() => form.reset()}
              disabled={
                !form.formState.isDirty ||
                form.formState.isSubmitting
              }
            >
              Discard
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="accent"
              disabled={
                !form.formState.isValid ||
                form.formState.isSubmitting ||
                !form.formState.isDirty
              }
            >
              {form.formState.isSubmitting ? (
                <>
                  <FadeArc className="size-3.5" />
                  Saving...
                </>
              ) : (
                <>
                  <PenSquare className="size-3.5" /> Save changes
                </>
              )}
            </Button>
          </div>
        </form>
      </section>
      <EmailChange email={user.email} />
    </div>
  );
}
