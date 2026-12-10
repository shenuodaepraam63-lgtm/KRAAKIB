import type { Banner, Testimonial } from "@/types/db";

/**
 * Local mirror of the seeded Supabase data. Used only when the database
 * cannot be reached (e.g. offline sandbox previews), so the storefront
 * always has something to render. Production always reads Supabase.
 */
/**
 * Decorative content only — banners and testimonials.
 *
 * The product catalogue deliberately lives *only* in the database. There is no
 * hardcoded copy of a product name, price or stock level anywhere in this
 * repository, so the site can never quote a stale price or sell a piece that
 * was removed weeks ago. When the catalogue is unreachable the storefront says
 * so and stops, instead of inventing inventory.
 */
const now = new Date("2026-11-20T10:00:00.000Z").toISOString();

export const fallbackTestimonials: Testimonial[] = [
  {
    id: "t1",
    name_ar: "منة",
    name_en: "Mennah",
    message_ar: "الميدالية طلعت أحلى من الصور، والتغليف كان في قمة الذوق!",
    message_en:
      "The keychain turned out even prettier than the photos, and the packaging was tasteful!",
    rating: 5,
    is_active: true,
    sort_order: 1,
  },
  {
    id: "t2",
    name_ar: "أحمد",
    name_en: "Ahmed",
    message_ar: "طلبت هدية لعيد ميلاد ووصلت في وقتها، جودة تستاهل.",
    message_en:
      "I ordered a birthday gift and it arrived right on time. Quality worth it.",
    rating: 5,
    is_active: true,
    sort_order: 2,
  },
  {
    id: "t3",
    name_ar: "سارة",
    name_en: "Sara",
    message_ar: "التعامل عبر واتساب سهل جداً، ورحيل ردت على كل تفاصيل الطلب.",
    message_en: "Ordering over WhatsApp was so easy, and Raheel answered every detail.",
    rating: 5,
    is_active: true,
    sort_order: 3,
  },
];

export const fallbackBanners: Banner[] = [
  {
    id: "b1",
    placement: "hero",
    button_label_ar: null,
    button_label_en: null,
    title_ar: "هدايا مصنوعة بحب",
    title_en: "Handmade with love",
    subtitle_ar: "اكتشفي قطع فريدة مصنوعة يدوياً في مصر",
    subtitle_en: "Discover unique pieces handmade in Egypt",
    image_url: "/images/hero-editorial.jpg",
    link_url: null,
    is_active: true,
    sort_order: 1,
  },
  {
    id: "b2",
    placement: "editorial",
    button_label_ar: null,
    button_label_en: null,
    title_ar: "لمسة دافية",
    title_en: "Warm texture",
    subtitle_ar: null,
    subtitle_en: null,
    image_url: "/images/editorial-1.jpg",
    link_url: null,
    is_active: true,
    sort_order: 1,
  },
  {
    id: "b3",
    placement: "editorial",
    button_label_ar: null,
    button_label_en: null,
    title_ar: "تفاصيل مصنوعة",
    title_en: "Made by hand",
    subtitle_ar: null,
    subtitle_en: null,
    image_url: "/images/editorial-2.jpg",
    link_url: null,
    is_active: true,
    sort_order: 2,
  },
  {
    id: "b4",
    placement: "editorial",
    button_label_ar: null,
    button_label_en: null,
    title_ar: "بريق خفيف",
    title_en: "A little shine",
    subtitle_ar: null,
    subtitle_en: null,
    image_url: "/images/editorial-3.jpg",
    link_url: null,
    is_active: true,
    sort_order: 3,
  },
  {
    id: "b5",
    placement: "collection",
    button_label_ar: "استكشفي الكولكشن",
    button_label_en: "Explore collection",
    title_ar: "قطع الموسم",
    title_en: "Seasonal essentials",
    subtitle_ar: "لمسات جديدة تكمّل إطلالتك. ألوان هادية وتفاصيل ناعمة.",
    subtitle_en: "Fresh touches to finish your look. Calm tones, soft details.",
    image_url: "/images/banner-collection-1.jpg",
    link_url: "/shop?sort=newest",
    is_active: true,
    sort_order: 1,
  },
  {
    id: "b6",
    placement: "collection",
    button_label_ar: "استكشفي الهدايا",
    button_label_en: "Explore gifts",
    title_ar: "هدايا ليها معنى",
    title_en: "Gifts that mean something",
    subtitle_ar: "بنغلّفها بشكل يليق بالمناسبة ونكتب كارت باسمك.",
    subtitle_en: "Hand-wrapped for the occasion with a card in your name.",
    image_url: "/images/shop-the-look.jpg",
    link_url: "/collections/gifts",
    is_active: true,
    sort_order: 2,
  },
  {
    id: "b7",
    placement: "collection",
    button_label_ar: "استكشفي القطع",
    button_label_en: "Explore pieces",
    title_ar: "قطع ما بتقدمش",
    title_en: "Timeless staples",
    subtitle_ar: "كلاسيك بتفضل معاك مهما اتغير الموسم.",
    subtitle_en: "Classics that stay season after season.",
    image_url: "/images/cat-gifts.jpg",
    link_url: "/collections/home",
    is_active: true,
    sort_order: 3,
  },
];
