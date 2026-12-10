/**
 * Turns an API failure into something the owner can act on.
 *
 * The admin used to surface the raw code — "VALIDATION_ERROR" — which tells you
 * nothing about *which* field was wrong. Every manager now shares this mapping.
 */

const FIELD_LABELS: Record<string, string> = {
  slug: "الرابط (slug)",
  name_ar: "الاسم بالعربية",
  name_en: "Name in English",
  description_ar: "الوصف بالعربية",
  description_en: "Description in English",
  price: "السعر",
  compare_at_price: "السعر قبل الخصم",
  category_id: "القسم",
  availability: "حالة التوفر",
  product_type: "نوع المنتج",
  stock_quantity: "الكمية بالمخزن",
  production_days: "مدة التصنيع",
  colors: "الألوان",
  sizes: "المقاسات",
  images: "صور المنتج",
  image_url: "الصورة",
  placement: "مكان البانر",
  title_ar: "العنوان بالعربية",
  title_en: "Title in English",
  sort_order: "الترتيب",
};

const MESSAGES: Record<string, string> = {
  DUPLICATE_SLUG: "الرابط ده مستخدم لمنتج تاني — غيّره.",
  UNAUTHORIZED: "الجلسة انتهت — سجّلي الدخول تاني.",
  INTERNAL_ERROR: "حصل خطأ في السيرفر. جرّبي تاني.",
  INVALID_JSON: "البيانات وصلت بشكل غلط. جرّبي تاني.",
};

interface ApiIssue {
  path?: (string | number)[];
  message?: string;
  code?: string;
}

export function describeApiError(error: string | undefined, details: unknown): string {
  if (error && MESSAGES[error]) return MESSAGES[error];

  if (error === "VALIDATION_ERROR" && Array.isArray(details)) {
    const issues = details as ApiIssue[];
    const described = issues
      .slice(0, 3)
      .map((issue) => {
        const field = String(issue.path?.[0] ?? "");
        const label = FIELD_LABELS[field] ?? field;
        if (issue.message === "invalid_slug") {
          return `${label}: لازم حروف إنجليزي صغيرة وأرقام وشرطات بس`;
        }
        return label ? `${label}: ${issue.message}` : issue.message;
      })
      .filter(Boolean);

    if (described.length) return described.join(" · ");
  }

  return error ?? "فشل الحفظ";
}
