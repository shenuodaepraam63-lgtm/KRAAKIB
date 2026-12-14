import type { Banner, Testimonial } from "@/types/db";

/**
 * The database is the single source of truth for every piece of content.
 *
 * Banners, testimonials, products, categories and all site copy live in
 * Supabase and are edited from the admin dashboard. There is deliberately no
 * hardcoded mirror of any of it in the codebase: when the database cannot be
 * reached the storefront renders an honest empty/unavailable state instead of
 * inventing content that the owner never wrote.
 */
export const emptyBanners: Banner[] = [];
export const emptyTestimonials: Testimonial[] = [];
