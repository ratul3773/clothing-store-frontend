"use client";

import { useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  passwordRules,
  validatePasswordChange,
} from "@/app/(store)/account/_schemas/account.schema";
import { useForm } from "react-hook-form";
import {
  changePasswordSchema,
  ChangePasswordValues,
} from "@/components/common/auth/auth.schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { apiErrorMessage } from "@/redux/api.utils";

const empty = { currentPassword: "", newPassword: "", confirmNewPassword: "" };

export default function usePasswordChange() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  if (!session && !isPending) {
    router.push("/login");
  }

  const { toast, toastError } = useStore();
  const [show, setShow] = useState(false);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: empty,
    mode: "onChange",
  });
  const rules = passwordRules(form.watch("newPassword"));
  const score = rules.filter(([, ok]) => ok).length;
  const submit = async (values: ChangePasswordValues) => {
    try {
      const { data, error } = await authClient.changePassword({
        newPassword: values.newPassword,
        currentPassword: values.currentPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        toastError(apiErrorMessage(error));
        return;
      }
      toast("Password changed successfully.");
      form.reset(empty);
    } catch (error) {
      toastError(apiErrorMessage(error));
    }
  };

  return {
    form,
    show,
    toggle: () => setShow(!show),
    rules,
    score,
    submit,
    isPending,
  };
}
