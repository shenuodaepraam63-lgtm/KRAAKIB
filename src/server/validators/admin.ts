import { z } from "zod";

export const availabilityEnum = z.enum([
  "available",
  "out_of_stock",
  "made_to_order",
  "temporarily_unavailable",
]);

export const productTypeEnum = z.enum(["ready_made", "made_to_order", "customizable"]);

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "invalid_slug");

export const productSchema = z.object({
  slug: slugSchema,
  name_ar: z.string().trim().min(1).max(160),
  name_en: z.string().trim().min(1).max(160),
  description_ar: z.string().trim().max(4000).optional().nullable(),
  description_en: z.string().trim().max(4000).optional().nullable(),
  price: z.coerce.number().int().min(0).max(1_000_000),
  compare_at_price: z.coerce.number().int().min(0).max(1_000_000).nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  availability: availabilityEnum.default("available"),
  product_type: productTypeEnum.default("ready_made"),
  stock_quantity: z.coerce.number().int().min(0).max(100000).default(0),
  production_days: z.coerce.number().int().min(0).max(365).nullable().optional(),
  customization_notes_ar: z.string().trim().max(1000).nullable().optional(),
  customization_notes_en: z.string().trim().max(1000).nullable().optional(),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  sizes: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  is_featured: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_best_seller: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  images: z.array(z.string().trim().min(1).max(500)).max(8).default([]),
});

export const categorySchema = z.object({
  slug: slugSchema,
  name_ar: z.string().trim().min(1).max(120),
  name_en: z.string().trim().min(1).max(120),
  description_ar: z.string().trim().max(600).nullable().optional(),
  description_en: z.string().trim().max(600).nullable().optional(),
  image_url: z.string().trim().max(500).nullable().optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const bannerSchema = z.object({
  placement: z.enum(["hero", "editorial", "collection", "instagram"]).default("hero"),
  button_label_ar: z.string().trim().max(80).nullable().optional(),
  button_label_en: z.string().trim().max(80).nullable().optional(),
  title_ar: z.string().trim().max(160).nullable().optional(),
  title_en: z.string().trim().max(160).nullable().optional(),
  subtitle_ar: z.string().trim().max(300).nullable().optional(),
  subtitle_en: z.string().trim().max(300).nullable().optional(),
  image_url: z.string().trim().max(500).nullable().optional(),
  link_url: z.string().trim().max(500).nullable().optional(),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const testimonialSchema = z.object({
  name_ar: z.string().trim().min(1).max(80),
  name_en: z.string().trim().max(80).nullable().optional(),
  message_ar: z.string().trim().min(1).max(600),
  message_en: z.string().trim().max(600).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const settingsSchema = z.object({
  values: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(80),
        value_ar: z.string().max(2000).nullable().optional(),
        value_en: z.string().max(2000).nullable().optional(),
      })
    )
    .min(1)
    .max(200),
});

/** Per-governorate shipping fees, edited from the settings page. */
export const shippingSchema = z.object({
  items: z
    .array(
      z.object({
        code: z.string().trim().min(2).max(40),
        fee: z.number().int().min(0).max(100_000),
      })
    )
    .min(1)
    .max(60),
});

export const orderStatusSchema = z.object({
  status: z.enum(["pending", "completed", "cancelled"]),
});

export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ShippingInput = z.infer<typeof shippingSchema>;
