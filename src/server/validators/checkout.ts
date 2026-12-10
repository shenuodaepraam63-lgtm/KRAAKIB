import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().min(1).max(64),
  slug: z.string().min(1).max(140),
  /** Display names, echoed back only when a line is refused. */
  name: z.string().max(160).optional(),
  nameEn: z.string().max(160).optional(),
  /**
   * The price the customer actually saw. Sent so the server can refuse to
   * order at a stale price instead of silently charging a different one.
   */
  price: z.number().int().min(0).max(1_000_000),
  color: z.string().max(60).nullable().optional(),
  size: z.string().max(60).nullable().optional(),
  quantity: z.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  locale: z.enum(["ar", "en"]),
  items: z.array(checkoutItemSchema).min(1).max(40),
  note: z.string().max(600).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
