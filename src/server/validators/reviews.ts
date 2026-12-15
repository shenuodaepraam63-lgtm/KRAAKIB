import { z } from "zod";
import { normalizeEgyptianMobile } from "@/lib/egypt-regions";

/**
 * Customer review submitted from the storefront. The phone is stored for the
 * admin's eyes only (moderation / follow-up) and is never rendered publicly.
 */
export const reviewSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .max(20)
    .transform((value, ctx) => {
      const normalized = normalizeEgyptianMobile(value);
      if (!normalized) {
        ctx.addIssue({ code: "custom", message: "INVALID_PHONE" });
        return z.NEVER;
      }
      return normalized;
    }),
  rating: z.coerce.number().int().min(1).max(5),
  message: z.string().trim().min(10).max(500),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
