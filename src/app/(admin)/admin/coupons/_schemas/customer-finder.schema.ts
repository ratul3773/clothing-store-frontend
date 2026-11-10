import { z } from "zod";

const integer = z.string().refine((value) => value === "" || (/^\d+$/.test(value) && BigInt(value) <= BigInt("9223372036854775807")), "Enter a nonnegative whole amount");
const count = z.string().refine((value) => value === "" || (/^\d+$/.test(value) && Number(value) <= 2_147_483_647), "Enter a nonnegative whole order count");
export const customerFinderSchema = z.object({
  q: z.string().trim().max(100),
  period: z.enum(["month", "previous", "30days", "all", "custom"]),
  from: z.string(),
  to: z.string(),
  minSpend: integer,
  maxSpend: integer,
  minOrders: count,
  maxOrders: count,
  sort: z.enum(["spend", "orders", "recent"]),
}).superRefine((values, ctx) => {
  for (const [min, max] of [["minSpend", "maxSpend"], ["minOrders", "maxOrders"]] as const) {
    if (values[min] && values[max] && /^\d+$/.test(values[min]) && /^\d+$/.test(values[max]) && BigInt(values[min]) > BigInt(values[max]))
      ctx.addIssue({ code: "custom", path: [max], message: "Maximum must be at least the minimum" });
  }
  if (values.period === "custom") {
    for (const key of ["from", "to"] as const)
      if (!z.iso.date().safeParse(values[key]).success || values[key].startsWith("9999-12-31"))
        ctx.addIssue({ code: "custom", path: [key], message: "Choose a valid date" });
    if (values.from > values.to) ctx.addIssue({ code: "custom", path: ["to"], message: "End must be on or after start" });
  }
});
export type CustomerFinderDraft = z.infer<typeof customerFinderSchema>;
