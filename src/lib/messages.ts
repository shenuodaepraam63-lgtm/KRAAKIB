/**
 * One catalogue for everything the server can say back.
 *
 * The rule:
 *   - The visitor did something fixable (wrong field, empty cart, too many
 *     attempts) -> a calm sentence telling them exactly what to fix.
 *   - It is OUR failure (database down, auth provider broken, unhandled crash)
 *     -> a short apology plus a reference code, and the detail is reported to
 *         the admin instead of being dumped on the visitor.
 *
 * Nothing here ever includes a stack trace or a database string.
 */

export type Locale = "ar" | "en";

export interface Message {
  ar: string;
  en: string;
}

export const MESSAGES = {
  // ── fixable by the visitor ───────────────────────────────────────────────
  REQUIRED_FIELD: {
    ar: "في خانة ناقصة — املأيها وجرّبي تاني.",
    en: "A required field is empty.",
  },
  INVALID_EMAIL: {
    ar: "الإيميل مش مظبوط — اكتبيه بالشكل الصحيح.",
    en: "That email doesn't look right.",
  },
  SUBSCRIBED: {
    ar: "اتسجلتي — هنبعتلك أول ما ينزل جديد.",
    en: "You're in — we'll write when something new lands.",
  },
  SUBSCRIBE_FAILED: {
    ar: "معرفناش نسجّلك دلوقتي — جرّبي تاني بعد شوية.",
    en: "We couldn't save that just now — please try again.",
  },
  INVALID_SLUG: {
    ar: "الرابط لازم حروف إنجليزي صغيرة وأرقام وشرطات بس (مثال: candle-set).",
    en: "The slug can only use lowercase letters, numbers and dashes.",
  },
  TOO_SHORT: { ar: "البيانات أقصر من اللازم.", en: "That value is too short." },
  TOO_LONG: { ar: "البيانات أطول من المسموح.", en: "That value is too long." },
  INVALID_NUMBER: {
    ar: "لازم رقم صحيح موجب.",
    en: "Please enter a valid positive number.",
  },
  INVALID_INPUT: {
    ar: "في بيانات مش مظبوطة — راجعي الخانات المعلّمة.",
    en: "Some fields need fixing.",
  },
  DUPLICATE_SLUG: {
    ar: "الرابط ده مستخدم بالفعل — اختاري رابط تاني.",
    en: "That slug is already taken.",
  },
  INVALID_CREDENTIALS: {
    ar: "الإيميل أو كلمة المرور غير صحيحة.",
    en: "Wrong email or password.",
  },
  NOT_AUTHORIZED: {
    ar: "الحساب ده مش مصرّح له بالدخول.",
    en: "This account is not authorized.",
  },
  RATE_LIMITED: {
    ar: "محاولات كتير جداً — استني شوية وجرّبي تاني.",
    en: "Too many attempts. Try again shortly.",
  },
  EMPTY_CART: { ar: "السلة فاضية — اختاري حاجة الأول.", en: "Your cart is empty." },
  CART_UNAVAILABLE: {
    ar: "بعض القطع مش متوفرة دلوقتي.",
    en: "Some pieces are unavailable right now.",
  },
  INVALID_JSON: {
    ar: "الطلب مش مظبوط — حدّثي الصفحة وجرّبي.",
    en: "The request was malformed. Refresh and retry.",
  },
  MESSAGE_REQUIRED: { ar: "اكتبي رسالتك الأول.", en: "Please write your message first." },
  PRICE_CHANGED: {
    ar: "السعر اتغيّر من آخر مرة شوفتيها — راجعي السلة واضغطي تحديث قبل ما نبعت الطلب.",
    en: "A price changed since you added it. Review your bag and press update before sending.",
  },
  STOCK_CHANGED: {
    ar: "الكمية المتاحة اتغيّرت — راجعي السلة واضغطي تحديث.",
    en: "Availability changed. Review your bag and press update.",
  },
  INVALID_PHONE: {
    ar: "رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01 — راجعيه وجرّبي تاني.",
    en: "The mobile number must be 11 digits starting with 01 — please check it.",
  },
  INVALID_GOVERNORATE: {
    ar: "اختاري المحافظة من القايمة عشان نحسب الشحن.",
    en: "Pick your governorate from the list so we can calculate shipping.",
  },
  INVALID_DELIVERY: {
    ar: "بيانات التوصيل ناقصة — كمّلي المركز والعنوان بالتفصيل.",
    en: "Delivery details are incomplete — finish your area and full address.",
  },
  UNAUTHORIZED: {
    ar: "الجلسة انتهت — سجّلي الدخول تاني وكمّلي.",
    en: "Your session expired. Please sign in again.",
  },

  // ── our fault: apologize, keep the detail internal ───────────────────────
  SERVER_ERROR: {
    ar: "حصلت مشكلة عندنا إحنا — وصلت للفريق وهنصلحها. جرّبي تاني بعد شوية.",
    en: "Something broke on our side. The team has been notified — please try again later.",
  },
  DATABASE_DOWN: {
    ar: "قاعدة البيانات مش متاحة دلوقتي — وصل إشعار للفريق. جرّبي بعد دقايق.",
    en: "The database is unavailable right now. The team has been notified.",
  },
  AUTH_DOWN: {
    ar: "خدمة الدخول مش متاحة دلوقتي — وصل إشعار للفريق. جرّبي بعد دقايق.",
    en: "Sign-in is unavailable right now. The team has been notified.",
  },
  NETWORK: {
    ar: "تعذّر الوصول للسيرفر — اتأكدي من النت وجرّبي تاني.",
    en: "Couldn't reach the server. Check your connection and retry.",
  },
} as const satisfies Record<string, Message>;

export type MessageKey = keyof typeof MESSAGES;

/** Codes that mean "the visitor can fix this by editing a field". */
const FIXABLE = new Set<string>([
  "REQUIRED_FIELD",
  "INVALID_EMAIL",
  "INVALID_SLUG",
  "INVALID_INPUT",
  "INVALID_JSON",
  "DUPLICATE_SLUG",
  "INVALID_CREDENTIALS",
  "NOT_AUTHORIZED",
  "RATE_LIMITED",
  "EMPTY_CART",
  "CART_UNAVAILABLE",
  "MESSAGE_REQUIRED",
  "VALIDATION_ERROR",
  "UNAUTHORIZED",
  "PRICE_CHANGED",
  "STOCK_CHANGED",
  "INVALID_PHONE",
  "INVALID_GOVERNORATE",
  "INVALID_DELIVERY",
]);

/** Codes that mean the platform is broken and the admin must know. */
const OURS = new Set<string>([
  "SERVER_ERROR",
  "INTERNAL_ERROR",
  "DATABASE_DOWN",
  "AUTH_DOWN",
  "NETWORK",
]);

export function isFixable(code: string | undefined | null): boolean {
  return Boolean(code && FIXABLE.has(code));
}

export function isOurFault(code: string | undefined | null): boolean {
  return Boolean(code && OURS.has(code));
}

/** Resolves a code to a sentence in the visitor's language. */
export function messageFor(
  code: string | undefined | null,
  locale: Locale = "ar"
): string {
  const key = (code ?? "SERVER_ERROR") as MessageKey;
  const entry = MESSAGES[key];
  if (entry) return entry[locale];
  // Unknown code: never leak it, just apologize.
  return MESSAGES.SERVER_ERROR[locale];
}

/** Human field names, so validation errors name the actual input. */
export const FIELD_LABELS: Record<string, Message> = {
  slug: { ar: "الرابط (slug)", en: "Slug" },
  name_ar: { ar: "الاسم بالعربية", en: "Arabic name" },
  name_en: { ar: "الاسم بالإنجليزي", en: "English name" },
  description_ar: { ar: "الوصف بالعربية", en: "Arabic description" },
  description_en: { ar: "الوصف بالإنجليزي", en: "English description" },
  price: { ar: "السعر", en: "Price" },
  compare_at_price: { ar: "السعر قبل الخصم", en: "Compare-at price" },
  category_id: { ar: "القسم", en: "Category" },
  availability: { ar: "حالة التوفر", en: "Availability" },
  product_type: { ar: "نوع المنتج", en: "Product type" },
  stock_quantity: { ar: "الكمية بالمخزن", en: "Stock" },
  production_days: { ar: "مدة التصنيع", en: "Production days" },
  colors: { ar: "الألوان", en: "Colours" },
  sizes: { ar: "المقاسات", en: "Sizes" },
  images: { ar: "صور المنتج", en: "Images" },
  image_url: { ar: "الصورة", en: "Image" },
  placement: { ar: "مكان البانر", en: "Placement" },
  title_ar: { ar: "العنوان بالعربية", en: "Arabic title" },
  title_en: { ar: "العنوان بالإنجليزي", en: "English title" },
  email: { ar: "الإيميل", en: "Email" },
  message: { ar: "الرسالة", en: "Message" },
  items: { ar: "القطع في السلة", en: "Cart items" },
  name: { ar: "الاسم", en: "Name" },
  phone: { ar: "رقم الموبايل", en: "Mobile number" },
  phone2: { ar: "رقم موبايل تاني", en: "Second mobile" },
  governorate: { ar: "المحافظة", en: "Governorate" },
  center: { ar: "المركز / الحي", en: "Area / centre" },
  addressDetails: { ar: "العنوان بالتفصيل", en: "Full address" },
};

/** Turns Zod issues into a sentence naming each field and what to change. */
export function describeIssues(
  issues: readonly {
    path?: readonly PropertyKey[];
    code?: string;
    message?: string;
    origin?: string;
  }[],
  locale: Locale = "ar"
): string {
  const parts = issues.slice(0, 3).map((issue) => {
    const field = String(issue.path?.[0] ?? "");
    const label = FIELD_LABELS[field]?.[locale] ?? "";

    let reason: string;
    switch (issue.code) {
      case "invalid_format":
        reason =
          field === "slug"
            ? MESSAGES.INVALID_SLUG[locale]
            : field === "email"
              ? MESSAGES.INVALID_EMAIL[locale]
              : MESSAGES.INVALID_INPUT[locale];
        break;
      case "too_small":
        if (issue.origin === "array") reason = MESSAGES.EMPTY_CART[locale];
        else if (issue.origin === "string") reason = MESSAGES.REQUIRED_FIELD[locale];
        else reason = MESSAGES.INVALID_NUMBER[locale];
        break;
      case "too_big":
        reason = MESSAGES.TOO_LONG[locale];
        break;
      case "invalid_type":
        reason = MESSAGES.REQUIRED_FIELD[locale];
        break;
      default:
        reason = MESSAGES.INVALID_INPUT[locale];
    }
    return label ? `${label}: ${reason}` : reason;
  });
  return parts.join(" · ");
}
