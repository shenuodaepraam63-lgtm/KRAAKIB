export type FieldType = "text" | "textarea" | "number" | "link" | "image" | "email";

export interface ContentField {
  key: string;
  label: string;
  type?: FieldType;
  hint?: string;
  bilingual?: boolean;
  /** Latin text (handles, numbers) — the input is laid out left-to-right. */
  ltr?: boolean;
}

export interface ContentGroup {
  id: string;
  title: string;
  description: string;
  fields: ContentField[];
}

const bi = true;

export const CONTENT_SCHEMA: ContentGroup[] = [
  {
    id: "hero",
    title: "الهيرو (أول شاشة)",
    description: "الصورة الرئيسية ونصوصها والأزرار.",
    fields: [
      { key: "hero_kicker", label: "السطر الصغير فوق العنوان", bilingual: bi },
      { key: "hero_title", label: "العنوان — السطر الأول", bilingual: bi },
      { key: "hero_title_accent", label: "العنوان — السطر الثاني", bilingual: bi },
      { key: "hero_desc", label: "الوصف", type: "textarea", bilingual: bi },
      { key: "hero_cta", label: "زر رئيسي — النص", bilingual: bi },
      { key: "hero_cta_link", label: "زر رئيسي — الرابط", type: "link" },
      { key: "hero_secondary_cta", label: "زر ثانوي — النص", bilingual: bi },
      { key: "hero_secondary_link", label: "زر ثانوي — الرابط", type: "link" },
    ],
  },
  {
    id: "home",
    title: "أقسام الرئيسية",
    description: "عناوين ونصوص كل قسم في الصفحة الرئيسية.",
    fields: [
      { key: "cat_title", label: "قسم الأقسام — العنوان", bilingual: bi },
      {
        key: "cat_subtitle",
        label: "قسم الأقسام — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "products_title", label: "شبكة المنتجات — العنوان", bilingual: bi },
      { key: "products_cta", label: "شبكة المنتجات — زر", bilingual: bi },
      { key: "look_title", label: "Shop the look — العنوان", bilingual: bi },
      {
        key: "look_subtitle",
        label: "Shop the look — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "look_pieces_label", label: "Shop the look — كلمة «قطع»", bilingual: bi },
      { key: "look_image", label: "Shop the look — الصورة", type: "image" },
      {
        key: "editorial_title",
        label: "عنوان الجاليري التحريري",
        type: "textarea",
        bilingual: bi,
      },
      { key: "new_title", label: "وصل حديثاً — العنوان", bilingual: bi },
      { key: "new_subtitle", label: "وصل حديثاً — الوصف", bilingual: bi },
      { key: "best_title", label: "الأكثر مبيعاً — العنوان", bilingual: bi },
      { key: "best_subtitle", label: "الأكثر مبيعاً — الوصف", bilingual: bi },
      { key: "story_title", label: "حكاية العلامة — العنوان", bilingual: bi },
      {
        key: "story_body",
        label: "حكاية العلامة — النص",
        type: "textarea",
        bilingual: bi,
      },
      {
        key: "story_quote",
        label: "حكاية العلامة — الاقتباس",
        type: "textarea",
        bilingual: bi,
      },
      { key: "story_author", label: "حكاية العلامة — التوقيع", bilingual: bi },
      { key: "story_image", label: "حكاية العلامة — الصورة", type: "image" },
      { key: "why_title", label: "ليه كراكيب — العنوان", bilingual: bi },
      { key: "why1_title", label: "ميزة 1 — العنوان", bilingual: bi },
      { key: "why1_body", label: "ميزة 1 — الوصف", type: "textarea", bilingual: bi },
      { key: "why2_title", label: "ميزة 2 — العنوان", bilingual: bi },
      { key: "why2_body", label: "ميزة 2 — الوصف", type: "textarea", bilingual: bi },
      { key: "why3_title", label: "ميزة 3 — العنوان", bilingual: bi },
      { key: "why3_body", label: "ميزة 3 — الوصف", type: "textarea", bilingual: bi },
      { key: "why4_title", label: "ميزة 4 — العنوان", bilingual: bi },
      { key: "why4_body", label: "ميزة 4 — الوصف", type: "textarea", bilingual: bi },
      { key: "testimonials_title", label: "آراء العملاء — العنوان", bilingual: bi },
      {
        key: "testimonials_subtitle",
        label: "آراء العملاء — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "instagram_title", label: "إنستجرام — العنوان", bilingual: bi },
      { key: "instagram_cta", label: "إنستجرام — نص الزر", bilingual: bi },
      {
        key: "instagram_body",
        label: "إنستجرام — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      {
        key: "instagram_count",
        label: "عدد صور إنستجرام (3–6)",
        type: "number",
      },
      { key: "newsletter_eyebrow", label: "النشرة — السطر الصغير", bilingual: bi },
      { key: "newsletter_title", label: "النشرة — العنوان", bilingual: bi },
      {
        key: "newsletter_body",
        label: "النشرة — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "newsletter_note", label: "النشرة — ملاحظة صغيرة", bilingual: bi },
      { key: "newsletter_placeholder", label: "النشرة — نص خانة الإيميل", bilingual: bi },
      { key: "newsletter_cta", label: "النشرة — نص الزر", bilingual: bi },
      { key: "newsletter_image", label: "النشرة — صورة الخلفية", type: "image" },
      {
        key: "home_styling_eyebrow",
        label: "Shop the look — السطر الصغير",
        bilingual: bi,
      },
      {
        key: "home_reviews_eyebrow",
        label: "آراء العملاء — السطر الصغير",
        bilingual: bi,
      },
    ],
  },
  {
    id: "about",
    title: "صفحة من نحن",
    description: "حكاية العلامة، الفلسفة، وطريقة الشغل.",
    fields: [
      { key: "about_page_title", label: "عنوان الصفحة", bilingual: bi },
      { key: "about_hero_image", label: "صورة أعلى الصفحة", type: "image" },
      { key: "about_eyebrow", label: "السطر الصغير فوق العنوان", bilingual: bi },
      { key: "about_intro", label: "المقدمة", type: "textarea", bilingual: bi },
      { key: "about_story_title", label: "عنوان الحكاية", bilingual: bi },
      { key: "about_story", label: "نص الحكاية", type: "textarea", bilingual: bi },
      { key: "about_philosophy_title", label: "عنوان الفلسفة", bilingual: bi },
      { key: "about_philosophy", label: "نص الفلسفة", type: "textarea", bilingual: bi },
      { key: "about_process_title", label: "عنوان طريقة الشغل", bilingual: bi },
      { key: "about_process1", label: "خطوة 1 — العنوان", bilingual: bi },
      {
        key: "about_process1_body",
        label: "خطوة 1 — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "about_process2", label: "خطوة 2 — العنوان", bilingual: bi },
      {
        key: "about_process2_body",
        label: "خطوة 2 — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "about_process3", label: "خطوة 3 — العنوان", bilingual: bi },
      {
        key: "about_process3_body",
        label: "خطوة 3 — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "owner_name", label: "صاحبة العلامة — الاسم", bilingual: bi },
      { key: "owner_role", label: "صاحبة العلامة — اللقب", bilingual: bi },
      {
        key: "owner_bio",
        label: "صاحبة العلامة — النبذة",
        type: "textarea",
        bilingual: bi,
      },
      { key: "owner_image", label: "صاحبة العلامة — الصورة", type: "image" },
      { key: "about_image", label: "صورة صفحة من نحن", type: "image" },
    ],
  },
  {
    id: "contact",
    title: "صفحة اتصلي بنا",
    description: "نصوص صفحة التواصل.",
    fields: [
      { key: "contact_title", label: "العنوان", bilingual: bi },
      { key: "contact_subtitle", label: "الوصف", type: "textarea", bilingual: bi },
      { key: "contact_hours", label: "ساعات الرد", bilingual: bi },
      { key: "contact_whatsapp_title", label: "بطاقة واتساب — العنوان", bilingual: bi },
      {
        key: "contact_whatsapp_body",
        label: "بطاقة واتساب — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      {
        key: "contact_instagram_title",
        label: "بطاقة إنستجرام — العنوان",
        bilingual: bi,
      },
      {
        key: "contact_instagram_body",
        label: "بطاقة إنستجرام — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "contact_facebook_title", label: "بطاقة فيسبوك — العنوان", bilingual: bi },
      {
        key: "contact_facebook_body",
        label: "بطاقة فيسبوك — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "contact_tiktok_title", label: "بطاقة تيك توك — العنوان", bilingual: bi },
      {
        key: "contact_tiktok_body",
        label: "بطاقة تيك توك — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "contact_instagram_handle", label: "Instagram — الاسم المعروض", ltr: true },
      { key: "contact_facebook_name", label: "Facebook — الاسم المعروض", ltr: true },
      { key: "contact_tiktok_handle", label: "TikTok — الاسم المعروض", ltr: true },
      { key: "whatsapp_fab_label", label: "زر واتساب العائم — النص", bilingual: bi },
      {
        key: "whatsapp_fab_message",
        label: "زر واتساب العائم — الرسالة الجاهزة",
        type: "textarea",
        bilingual: bi,
      },
      { key: "whatsapp_fab_hint", label: "زر واتساب العائم — سطر الشحن", bilingual: bi },
    ],
  },
  {
    id: "product",
    title: "صفحة المنتج",
    description: "العناوين والنصوص اللي بتظهر تحت كل منتج.",
    fields: [
      { key: "product_shipping_title", label: "عنوان الشحن والتوصيل", bilingual: bi },
      { key: "product_payment_title", label: "عنوان الدفع والتأكيد", bilingual: bi },
      {
        key: "product_payment_body",
        label: "نص الدفع والتأكيد",
        type: "textarea",
        bilingual: bi,
      },
      {
        key: "product_whatsapp_message",
        label: "بداية رسالة واتساب (قبل اسم المنتج)",
        type: "textarea",
        bilingual: bi,
      },
    ],
  },
  {
    id: "ui",
    title: "نصوص الواجهة",
    description: "الأزرار والشارات ورسائل الحالة في المتجر.",
    fields: [
      { key: "badge_sale_prefix", label: "شارة الخصم — الكلمة", bilingual: bi },
      { key: "badge_new", label: "شارة «جديد»", bilingual: bi },
      { key: "badge_sold_out", label: "شارة «غير متوفر»", bilingual: bi },
      { key: "quick_view", label: "زر النظرة السريعة", bilingual: bi },
      { key: "quick_view_added", label: "النظرة السريعة — «اتضافت»", bilingual: bi },
      { key: "quick_view_add", label: "النظرة السريعة — زر الإضافة", bilingual: bi },
      {
        key: "quick_view_details",
        label: "النظرة السريعة — التفاصيل الكاملة",
        bilingual: bi,
      },
      { key: "quick_view_ask", label: "النظرة السريعة — اسألي عن القطعة", bilingual: bi },
      { key: "category_shop_cta", label: "كارت القسم — كلمة «تسوقي»", bilingual: bi },
      {
        key: "stock_low",
        label: "المخزون القليل (استخدمي {count})",
        type: "textarea",
        bilingual: bi,
      },
      {
        key: "out_of_stock_note",
        label: "رسالة المنتج غير المتوفر",
        type: "textarea",
        bilingual: bi,
      },
      {
        key: "empty_unavailable_title",
        label: "تعذّر التحميل — العنوان",
        bilingual: bi,
      },
      {
        key: "empty_unavailable_body",
        label: "تعذّر التحميل — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "empty_nothing_title", label: "لا يوجد محتوى — العنوان", bilingual: bi },
      {
        key: "empty_nothing_body",
        label: "لا يوجد محتوى — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "empty_retry", label: "زر إعادة المحاولة", bilingual: bi },
      { key: "empty_back_to_shop", label: "زر الرجوع للمتجر", bilingual: bi },
      { key: "search_results_for", label: "نتائج البحث — المقدمة", bilingual: bi },
      { key: "search_pieces_unit", label: "نتائج البحث — وحدة العدد", bilingual: bi },
      {
        key: "collection_unavailable_title",
        label: "تعذّر عرض الكولكشن — العنوان",
        bilingual: bi,
      },
      {
        key: "product_unavailable_title",
        label: "تعذّر عرض المنتج — العنوان",
        bilingual: bi,
      },
      { key: "product_sale_label", label: "صفحة المنتج — كلمة الخصم", bilingual: bi },
    ],
  },
  {
    id: "policies",
    title: "السياسات",
    description: "نصوص الشحن والاسترجاع والخصوصية والشروط.",
    fields: [
      { key: "policy_shipping", label: "سياسة الشحن", type: "textarea", bilingual: bi },
      {
        key: "policy_returns",
        label: "الاستبدال والاسترجاع",
        type: "textarea",
        bilingual: bi,
      },
      { key: "policy_privacy", label: "الخصوصية", type: "textarea", bilingual: bi },
      { key: "policy_terms", label: "الشروط والأحكام", type: "textarea", bilingual: bi },
      { key: "footer_about", label: "نص الفوتر", type: "textarea", bilingual: bi },
      { key: "footer_delivery_note", label: "الفوتر — سطر التوصيل", bilingual: bi },
      { key: "footer_cod_note", label: "الفوتر — سطر الدفع عند الاستلام", bilingual: bi },
      {
        key: "footer_shipping_policy",
        label: "الفوتر — رابط سياسة الشحن",
        bilingual: bi,
      },
      {
        key: "footer_returns_policy",
        label: "الفوتر — رابط الاستبدال والاسترجاع",
        bilingual: bi,
      },
      { key: "footer_privacy_policy", label: "الفوتر — رابط الخصوصية", bilingual: bi },
      {
        key: "footer_terms_policy",
        label: "الفوتر — رابط الشروط والأحكام",
        bilingual: bi,
      },
    ],
  },
];

export const ALL_CONTENT_KEYS = CONTENT_SCHEMA.flatMap((g) => g.fields.map((f) => f.key));
