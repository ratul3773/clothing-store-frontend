export { cn } from "cn"

export const bdt = (n: number) => `৳${n.toLocaleString('en-US')}`

export function getErrorMessage(error: unknown, fallback: string) {
    if (typeof error === 'object' && error !== null) {
        const err = error as {
            data?: { message?: string, data?:{description?: string} };
            error?: string;
            message?: string;
        };
        if (err.data?.data?.description) return err.data.data.description;
        if (err.data?.message) return err.data.message;
        if (err.error) return err.error;
        if (err.message) return err.message;
    }
    return fallback;
}

export function groupOf(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return "Earlier";
}

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - +new Date(iso)) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}