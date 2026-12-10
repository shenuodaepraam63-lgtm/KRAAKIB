export type FieldType = "text" | "textarea" | "number" | "link" | "image" | "email";

export interface ContentField {
  key: string;
  label: string;
  type?: FieldType;
  hint?: string;
  bilingual?: boolean;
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
      { key: "newsletter_title", label: "النشرة — العنوان", bilingual: bi },
      {
        key: "newsletter_body",
        label: "النشرة — الوصف",
        type: "textarea",
        bilingual: bi,
      },
      { key: "newsletter_note", label: "النشرة — ملاحظة صغيرة", bilingual: bi },
    ],
  },
  {
    id: "about",
    title: "صفحة من نحن",
    description: "حكاية العلامة، الفلسفة، وطريقة الشغل.",
    fields: [
      { key: "about_intro", label: "المقدمة", type: "textarea", bilingual: bi },
      { key: "about_story", label: "الحكاية", type: "textarea", bilingual: bi },
      { key: "about_philosophy", label: "الفلسفة", type: "textarea", bilingual: bi },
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
    ],
  },
];

export const ALL_CONTENT_KEYS = CONTENT_SCHEMA.flatMap((g) => g.fields.map((f) => f.key));
