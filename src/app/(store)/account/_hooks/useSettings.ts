import { useStore } from "@/components/providers/StoreProvider";
import { useState } from "react";
import { profileSchema, ProfileValues } from "../_schemas/account.schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage } from "@/redux/api.utils";
import { useRouter } from "next/navigation";

export default function useSettings() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  if (!session && !isPending) {
    router.push("/login");
  }
  const { toast, toastError } = useStore();
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
    },
    mode: "onChange",
  });
  const submit = async (values: ProfileValues) => {
    try {
      const { data, error } = await authClient.updateUser({
        name: values.name,
        phone: values.phone,
      });
      if (error) {
        toastError(apiErrorMessage(error));
        return;
      }
      toast("Profile updated successfully.");
    } catch (error) {
      toastError("Failed to update profile. Please try again.");
    }
  };
  return {
    form,
    submit,
    isPending,
  };
}
