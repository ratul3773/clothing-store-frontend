export const stars = (n: number) => "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n));

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
