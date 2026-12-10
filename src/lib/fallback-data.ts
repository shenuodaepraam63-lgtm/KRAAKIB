import type {
  Banner,
  Category,
  Product,
  Testimonial,
} from "@/types/db";

/**
 * Local mirror of the seeded Supabase data. Used only when the database
 * cannot be reached (e.g. offline sandbox previews), so the storefront
 * always has something to render. Production always reads Supabase.
 */
const now = new Date("2026-11-20T10:00:00.000Z").toISOString();

export const fallbackCategories: Category[] = [
  { id: "c1", slug: "accessories", name_ar: "إكسسوارات", name_en: "Accessories", description_ar: "قطع يدوية صغيرة تكمّل إطلالتك.", description_en: "Small handmade pieces to complete your look.", image_url: "/images/cat-accessories.jpg", sort_order: 1, is_active: true, created_at: now, updated_at: now },
  { id: "c2", slug: "gifts", name_ar: "هدايا", name_en: "Gifts", description_ar: "هدايا مصنوعة بحب لكل مناسبة.", description_en: "Handmade gifts for every occasion.", image_url: "/images/cat-gifts.jpg", sort_order: 2, is_active: true, created_at: now, updated_at: now },
  { id: "c3", slug: "home", name_ar: "ديكور المنزل", name_en: "Home Decor", description_ar: "لمسات دافئة لبيتك.", description_en: "Warm touches for your home.", image_url: "/images/cat-home.jpg", sort_order: 3, is_active: true, created_at: now, updated_at: now },
  { id: "c4", slug: "toys", name_ar: "ألعاب", name_en: "Toys", description_ar: "ألعاب ناعمة وآمنة للأطفال.", description_en: "Soft and safe toys for kids.", image_url: "/images/cat-toys.jpg", sort_order: 4, is_active: true, created_at: now, updated_at: now },
];

type Seed = [
  string, string, string, string, string, number, number | null,
  string, string, string, number, number | null, string[], string[],
  boolean, boolean, boolean, string
];

const seeds: Seed[] = [
  ["cute-bear-keychain", "ميدالية دب كيوت", "Cute Bear Keychain", "ميدالية مصنوعة يدوياً من الصلصال البوليمري بتصميم دب لطيف، مثالية كهدية صغيرة.", "Handmade polymer clay keychain with a cute bear design, perfect as a little gift.", 85, 110, "accessories", "available", "ready_made", 12, 3, ["Turquoise", "Pink", "Lavender"], [], true, true, true, "2026-11-28T09:00:00.000Z"],
  ["personalized-name-necklace", "سلسلة بالاسم", "Personalized Name Necklace", "سلسلة رقيقة بالاسم مصنوعة يدوياً حسب طلبك، تغليف هدية مجاني.", "A delicate handmade name necklace made to order, free gift wrapping.", 220, 260, "accessories", "available", "customizable", 0, 8, ["Gold", "Silver"], ["40cm", "45cm", "50cm"], true, true, true, "2026-11-26T09:00:00.000Z"],
  ["custom-name-embroidered-pouch", "محفظة مطرزة بالاسم", "Custom Name Embroidered Pouch", "محفظة صغيرة مطرزة يدوياً باسمك أو اسم من تحب، قابلة للتخصيص بالكامل.", "Small hand-embroidered pouch with your name or a loved one's, fully customizable.", 110, null, "accessories", "available", "customizable", 0, 5, ["Cream", "Teal", "Pink"], [], true, true, false, "2026-11-24T09:00:00.000Z"],
  ["crochet-flower-brooch", "بروش وردة كروشيه", "Crochet Flower Brooch", "بروش وردة كروشيه رقيق بألوان باستيل ناعمة، خفيف على الملابس.", "Delicate crochet flower brooch in soft pastel colors, light on fabric.", 65, null, "accessories", "available", "ready_made", 20, 2, ["Pink", "Cream", "Lavender"], [], false, false, true, "2026-10-12T09:00:00.000Z"],
  ["mini-gift-box-set", "طقم علب هدايا صغيرة", "Mini Gift Box Set", "طقم من 3 علب صغيرة مزخرفة يدوياً، مثالية للهدايا الصغيرة والمناسبات.", "Set of three handmade decorative mini boxes, ideal for small gifts and occasions.", 120, null, "gifts", "available", "ready_made", 8, 4, [], [], true, false, true, "2026-10-20T09:00:00.000Z"],
  ["lavender-sachet-bundle", "باقة أكياس لافندر", "Lavender Sachet Bundle", "باقة من 5 أكياس كتان معبأة باللافندر المجفف، برائحة تدوم.", "Bundle of five linen sachets filled with dried lavender, long-lasting scent.", 70, null, "gifts", "available", "ready_made", 25, 2, ["Lavender", "Cream"], [], false, true, false, "2026-11-18T09:00:00.000Z"],
  ["handmade-bookmark-set", "طقم علامات كتب يدوية", "Handmade Bookmark Set", "طقم من 4 علامات كتب مضغوطة ومزخرفة يدوياً لعشاق القراءة.", "Set of four pressed and hand-decorated bookmarks for reading lovers.", 55, null, "gifts", "available", "ready_made", 30, 2, [], [], false, false, true, "2026-09-15T09:00:00.000Z"],
  ["handmade-candle", "شمعة يدوية", "Handmade Candle", "شمعة من شمع الصويا برائحة فانيليا ناعمة، مصبوبة يدوياً في قالب زجاجي.", "Soy wax candle with a soft vanilla scent, hand-poured in a glass jar.", 95, null, "home", "available", "ready_made", 15, 3, ["Cream"], ["S", "M"], false, true, false, "2026-11-10T09:00:00.000Z"],
  ["resin-coaster-set", "طقم كوسترز ريزن", "Resin Coaster Set", "طقم من 4 كوسترز ريزن يدوية مع رقائق ذهبية وطبقة حماية.", "Set of four handmade resin coasters with gold flakes and a protective layer.", 180, 210, "home", "available", "made_to_order", 0, 7, [], [], true, true, false, "2026-11-02T09:00:00.000Z"],
  ["wooden-photo-stand", "ستاند صور خشبي", "Wooden Photo Stand", "ستاند صور خشبي مرسوم يدوياً بتصميم لطيف، يضيف دفئاً لرفوفك.", "Hand-painted wooden photo stand with a cute design that warms up your shelves.", 110, 130, "home", "out_of_stock", "ready_made", 0, null, [], [], false, false, false, "2026-08-05T09:00:00.000Z"],
  ["felt-animal-plush", "دمية حيوان فيلت", "Felt Animal Plush", "دمية حيوان ناعمة من الفيلت مصنوعة يدوياً للأطفال، بحشوة قطنية آمنة.", "Soft handmade felt animal plush toy for kids with safe cotton filling.", 150, null, "toys", "made_to_order", "made_to_order", 0, 10, ["Brown", "Cream"], ["Small", "Large"], false, false, false, "2026-10-01T09:00:00.000Z"],
  ["mini-bear-plush", "دبدوب صغير", "Mini Bear Plush", "دبدوب صغير كروشيه بالمفتاح، مستوحى من تميمة العلامة.", "A tiny crochet keychain bear inspired by the brand mascot.", 130, null, "toys", "temporarily_unavailable", "ready_made", 0, null, ["Brown", "Cream"], [], false, false, false, "2026-07-11T09:00:00.000Z"],
];

const imageMap: Record<string, string> = {
  "cute-bear-keychain": "/images/p-bear-keychain.jpg",
  "mini-gift-box-set": "/images/p-gift-boxes.jpg",
  "handmade-candle": "/images/p-candle.jpg",
  "crochet-flower-brooch": "/images/p-brooch.jpg",
  "resin-coaster-set": "/images/p-coasters.jpg",
  "felt-animal-plush": "/images/p-felt-plush.jpg",
  "custom-name-embroidered-pouch": "/images/p-pouch.jpg",
  "wooden-photo-stand": "/images/p-photo-stand.jpg",
  "lavender-sachet-bundle": "/images/p-lavender.jpg",
  "handmade-bookmark-set": "/images/p-bookmarks.jpg",
  "personalized-name-necklace": "/images/p-necklace.jpg",
  "mini-bear-plush": "/images/p-bear-plush.jpg",
};

export const fallbackProducts: Product[] = seeds.map((s, index) => {
  const [
    slug, name_ar, name_en, description_ar, description_en, price, compare_at_price,
    category, availability, product_type, stock, days, colors, sizes,
    is_featured, is_new_arrival, is_best_seller, created_at,
  ] = s;
  const cat = fallbackCategories.find((c) => c.slug === category)!;
  return {
    id: `p${index + 1}`,
    slug,
    name_ar,
    name_en,
    description_ar,
    description_en,
    price,
    compare_at_price,
    category_id: cat.id,
    availability: availability as Product["availability"],
    product_type: product_type as Product["product_type"],
    stock_quantity: stock,
    production_days: days,
    customization_notes_ar: product_type === "customizable" ? "اكتبي الاسم أو التفاصيل المطلوبة في ملاحظات الطلب." : null,
    customization_notes_en: product_type === "customizable" ? "Add the name or details you want in the order notes." : null,
    colors,
    sizes,
    is_featured,
    is_new_arrival,
    is_best_seller,
    is_active: true,
    sort_order: index,
    created_at,
    updated_at: created_at,
    product_images: [
      {
        id: `img-${index + 1}`,
        product_id: `p${index + 1}`,
        url: imageMap[slug],
        alt_ar: name_ar,
        alt_en: name_en,
        sort_order: 0,
      },
    ],
    categories: { id: cat.id, slug: cat.slug, name_ar: cat.name_ar, name_en: cat.name_en },
  };
});

export const fallbackTestimonials: Testimonial[] = [
  { id: "t1", name_ar: "منة", name_en: "Mennah", message_ar: "الميدالية طلعت أحلى من الصور، والتغليف كان في قمة الذوق!", message_en: "The keychain turned out even prettier than the photos, and the packaging was tasteful!", rating: 5, is_active: true, sort_order: 1 },
  { id: "t2", name_ar: "أحمد", name_en: "Ahmed", message_ar: "طلبت هدية لعيد ميلاد ووصلت في وقتها، جودة تستاهل.", message_en: "I ordered a birthday gift and it arrived right on time. Quality worth it.", rating: 5, is_active: true, sort_order: 2 },
  { id: "t3", name_ar: "سارة", name_en: "Sara", message_ar: "التعامل عبر واتساب سهل جداً، ورحيل ردت على كل تفاصيل الطلب.", message_en: "Ordering over WhatsApp was so easy, and Raheel answered every detail.", rating: 5, is_active: true, sort_order: 3 },
];

export const fallbackBanners: Banner[] = [
  {
    id: "b1",
    title_ar: "هدايا مصنوعة بحب",
    title_en: "Handmade with love",
    subtitle_ar: "اكتشفي قطع فريدة مصنوعة يدوياً في مصر",
    subtitle_en: "Discover unique pieces handmade in Egypt",
    image_url: "/images/hero.jpg",
    link_url: null,
    is_active: true,
    sort_order: 1,
  },
];
