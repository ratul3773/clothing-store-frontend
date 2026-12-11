"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import NotificationsList from "@/components/common/NotificationsList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage } from "@/redux/api.utils";
import { useSendNotificationBroadcastMutation } from "@/redux/apis/notification.api";

export default function AdminNotificationsPage() {
  const [type, setType] = useState<"system" | "promotional">("system");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [send, { isLoading }] = useSendNotificationBroadcastMutation();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await send({ type, title: title.trim(), body: body.trim(), ...(linkUrl.trim() ? { linkUrl: linkUrl.trim() } : {}) }).unwrap();
      toast.success("Notification sent to customers");
      setTitle("");
      setBody("");
      setLinkUrl("");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return <div className="space-y-8">
    <div>
      <p className="text-xs text-muted-foreground">Admin / Notifications</p>
      <h1 className="mt-1 text-xl font-semibold">Notifications</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review admin alerts and send updates to customers.</p>
    </div>

    <section className="rounded-lg border bg-card">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold">Send a customer notification</h2>
        <p className="text-sm text-muted-foreground">This will be delivered to all active customers.</p>
      </div>
      <form onSubmit={submit} className="grid gap-4 p-4">
        <div className="flex gap-2">
          {(["system", "promotional"] as const).map((value) => <Button key={value} type="button" variant={type === value ? "default" : "outline"} size="sm" onClick={() => setType(value)}>{value === "system" ? "System update" : "Promotion"}</Button>)}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notification-title">Title</Label>
          <Input id="notification-title" isAdmin maxLength={200} required value={title} onChange={(event) => setTitle(event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notification-body">Message</Label>
          <Textarea id="notification-body" isAdmin maxLength={2000} required value={body} onChange={(event) => setBody(event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notification-link">Link (optional)</Label>
          <Input id="notification-link" isAdmin maxLength={500} value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="/shop or /account?tab=coupons" />
        </div>
        <div><Button type="submit" mode="normal" disabled={isLoading}>{isLoading ? "Sending…" : "Send notification"}</Button></div>
      </form>
    </section>

    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Admin inbox</h2>
        <p className="text-sm text-muted-foreground">Orders, reviews, and inventory alerts for your admin account.</p>
      </div>
      <NotificationsList limit={20} />
    </section>
  </div>;
}
