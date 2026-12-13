"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FadeArc } from "@/components/animation/fade-arc";
import Dialog from "@/components/ui/dialog";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/redux/api.utils";
import { useSendNotificationBroadcastMutation } from "@/redux/apis/notification.api";
import { Send } from "lucide-react";

const broadcastSchema = z.object({
  type: z.enum(["system", "promotional"]),
  title: z.string().trim().min(1, "Title is required").max(200),
  body: z.string().trim().min(1, "Message is required").max(2000),
  linkUrl: z.string().trim().max(500).optional(),
});

type BroadcastValues = z.infer<typeof broadcastSchema>;

const DEFAULT_VALUES: BroadcastValues = {
  type: "system",
  title: "",
  body: "",
  linkUrl: "",
};

const TYPE_OPTIONS = [
  { value: "system", label: "System update" },
  { value: "promotional", label: "Promotion" },
];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function BroadcastModal({ open, onOpenChange }: Props) {
  const [errorMsg, setErrorMsg] = useState("");
  const [send, { isLoading }] = useSendNotificationBroadcastMutation();

  const form = useForm<BroadcastValues>({
    resolver: zodResolver(broadcastSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      form.reset(DEFAULT_VALUES);
      setErrorMsg("");
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setErrorMsg("");
    try {
      await send({
        type: values.type,
        title: values.title,
        body: values.body,
        ...(values.linkUrl ? { linkUrl: values.linkUrl } : {}),
      }).unwrap();
      toast.success("Notification sent to customers");
      handleOpenChange(false);
    } catch (error) {
      setErrorMsg(apiErrorMessage(error));
    }
  });

  return (
    <Dialog isAdmin
      open={open}
      onOpenChange={handleOpenChange}
      title="Send customer notification"
      description="Deliver a system update or promotional message to all active customers."
      errorMsg={errorMsg}
      setErrorMsg={setErrorMsg}
      footer={
        <>
          <Button isAdmin
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button isAdmin
            type="submit"
            form="notification-broadcast-form"
            variant="default"
            disabled={isLoading || !form.formState.isDirty}
          >
            {isLoading ? (
              <>
                <FadeArc className="size-3.5" /> Sending…
              </>
            ) : (
              <><Send className="size-3.5" /> Send notification</>
            )}
          </Button>
        </>
      }
    >
      <form
        id="notification-broadcast-form"
        onSubmit={onSubmit}
        className="space-y-4"
      >
        <FormField
          isAdmin
          isSelect
          id="notification-type"
          form={form}
          name="type"
          label="Type"
          options={TYPE_OPTIONS}
        />
        <FormField
          isAdmin
          isInput
          id="notification-title"
          form={form}
          name="title"
          label="Title"
          maxLength={200}
          placeholder="e.g. Weekend flash sale is live"
        />
        <FormField
          isAdmin
          isTextArea
          id="notification-body"
          form={form}
          name="body"
          label="Message"
          maxLength={2000}
          placeholder="Write the message customers will see..."
        />
        <FormField
          isAdmin
          isInput
          id="notification-link"
          form={form}
          name="linkUrl"
          label="Link (optional)"
          maxLength={500}
          placeholder="/shop or /account?tab=coupons"
        />
      </form>
    </Dialog>
  );
}
