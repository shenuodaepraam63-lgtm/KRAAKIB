import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().min(1).max(64),
  slug: z.string().min(1).max(140),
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
