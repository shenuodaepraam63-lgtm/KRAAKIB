export type Locale = "ar" | "en";

export type Availability =
  "available" | "out_of_stock" | "made_to_order" | "temporarily_unavailable";

export type ProductType = "ready_made" | "made_to_order" | "customizable";

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_ar: string | null;
  alt_en: string | null;
  sort_order: number;
}

export interface Category {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  price: number;
  compare_at_price: number | null;
  category_id: string | null;
  availability: Availability;
  product_type: ProductType;
  stock_quantity: number;
  production_days: number | null;
  customization_notes_ar: string | null;
  customization_notes_en: string | null;
  colors: string[];
  sizes: string[];
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  product_images?: ProductImage[];
  categories?: Pick<Category, "id" | "slug" | "name_ar" | "name_en"> | null;
}

export interface SiteSetting {
  key: string;
  value_ar: string | null;
  value_en: string | null;
}

export type BannerPlacement = "hero" | "editorial" | "collection" | "instagram";

export interface Banner {
  id: string;
  placement: BannerPlacement;
  title_ar: string | null;
  title_en: string | null;
  subtitle_ar: string | null;
  subtitle_en: string | null;
  image_url: string | null;
  link_url: string | null;
  button_label_ar: string | null;
  button_label_en: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Testimonial {
  id: string;
  name_ar: string;
  name_en: string | null;
  message_ar: string;
  message_en: string | null;
  rating: number;
  is_active: boolean;
  sort_order: number;
  /** pending → published only after admin moderation. */
  status: "pending" | "published" | "rejected";
}

/** Admin-only view: carries the customer's phone, which the public never sees. */
export interface AdminTestimonial extends Testimonial {
  phone: string | null;
}

export type SettingsMap = Record<string, { ar: string; en: string }>;
