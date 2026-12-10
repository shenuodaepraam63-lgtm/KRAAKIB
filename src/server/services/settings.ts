import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/server/integrations/supabase/public";
import { liveOrFallback } from "@/server/services/fallback";
import type { SettingsMap } from "@/types/db";

export const FALLBACK_SETTINGS: SettingsMap = {
  whatsapp_number: { ar: "201552992003", en: "201552992003" },
  instagram_url: {
    ar: "https://instagram.com/kraakib",
    en: "https://instagram.com/kraakib",
  },
  facebook_url: {
    ar: "https://facebook.com/kraakib",
    en: "https://facebook.com/kraakib",
  },
  tiktok_url: { ar: "https://tiktok.com/@kraakib", en: "https://tiktok.com/@kraakib" },
  contact_email: { ar: "hello@kraakib.com", en: "hello@kraakib.com" },
  contact_phone: { ar: "+20 15 52992003", en: "+20 15 52992003" },
  shipping_fee: { ar: "60", en: "60" },
  free_shipping_threshold: { ar: "1000", en: "1000" },
  shipping_note: {
    ar: "الشحن متاح لجميع محافظات مصر. الشحن 60 جنيه، ومجاني للطلبات فوق 1000 جنيه.",
    en: "Shipping is available to all Egyptian governorates. 60 EGP, free for orders above 1000 EGP.",
  },
  delivery_estimate: {
    ar: "من 2 إلى 5 أيام عمل حسب المحافظة.",
    en: "2 to 5 business days depending on the governorate.",
  },
  announcement_bar: {
    ar: "شحن لكل محافظات مصر • الدفع عند الاستلام • صناعة يدوية بحب",
    en: "Nationwide shipping across Egypt • Cash on delivery • Handmade with love",
  },
  brand_story_ar: {
    ar: "بدأت كراكيب من شغف بسيط بالأشياء المصنوعة باليد. كل قطعة بتمر بين إيدين رحيل قبل ما توصلك، ومفيش قطعتين متشابهين تماماً.",
    en: "Karakeeb started from a simple love for handmade things. Every piece passes through Raheel's hands before it reaches you, and no two pieces are exactly alike.",
  },
  about_ar: {
    ar: "كراكيب علامة مستقلة للمنتجات اليدوية، هدفها إن كل هدية أو قطعة تحمل إحساس شخصي ومتكررش.",
    en: "Karakeeb is an independent handmade brand with one goal: every gift and every piece should feel personal and never repeated.",
  },
  currency: { ar: "EGP", en: "EGP" },
  hero_kicker: { ar: "كراكيب — صناعة يدوية مصرية", en: "Karakeeb — Egyptian handmade" },
  hero_title: { ar: "الحكاية مش في الهدية…", en: "It is not the gift…" },
  hero_title_accent: { ar: "الحكاية في التفاصيل", en: "it is the details" },
  hero_desc: {
    ar: "قطع يدوية بتتعمل واحدة واحدة، بخامات ناعمة وتفاصيل صغيرة تخلّي الهدية تحس إنها ليك إنت بس.",
    en: "Pieces crafted one by one, with soft materials and small details that make a gift feel made only for you.",
  },
  hero_cta: { ar: "تسوقي الكوليكشن", en: "Shop the collection" },
  hero_cta_link: { ar: "/shop", en: "/shop" },
  hero_secondary_cta: { ar: "اعرفي حكايتنا", en: "Our story" },
  hero_secondary_link: { ar: "/about", en: "/about" },
  cat_title: { ar: "اختاري القسم", en: "Shop by category" },
  cat_subtitle: {
    ar: "من الهدايا البسيطة للقطع المميزة — كل حاجة بتتعمل بإيد.",
    en: "From simple gifts to statement pieces — everything made by hand.",
  },
  products_title: {
    ar: "قطع يدوية لإطلالة مختلفة",
    en: "Handmade pieces for a different look",
  },
  products_cta: { ar: "عرض الكل", en: "View all" },
  look_title: { ar: "اشتري الديكور كامل", en: "Shop the look" },
  look_subtitle: {
    ar: "قطعة واحدة تكمّل التانية — اختاري الديكور اللي على ذوقك في مرة واحدة.",
    en: "One piece completes the next — build your whole corner in one pass.",
  },
  look_pieces_label: { ar: "قطع متكاملة", en: "Pieces linked" },
  editorial_title: {
    ar: "هادي، جريء، أو في النص — اختاري اللي شبهك.",
    en: "Quiet, bold, or somewhere in between — wear what feels like you.",
  },
  new_title: { ar: "وصل حديثاً", en: "New arrivals" },
  new_subtitle: { ar: "آخر اللي خرج من الورشة.", en: "Fresh from the studio." },
  best_title: { ar: "الأكثر مبيعاً", en: "Best sellers" },
  best_subtitle: {
    ar: "الحاجات اللي الكل بيسأل عليها.",
    en: "The pieces everyone asks about.",
  },
  story_title: { ar: "حكاية كراكيب", en: "The Karakeeb story" },
  story_body: {
    ar: "كراكيب بدأت من شغف بسيط بالأشياء المصنوعة باليد. كل قطعة بتمر بين إيدين رحيل قبل ما توصلك، ومفيش قطعتين متشابهين تماماً — عشان كده كل حاجة عندنا ليها شخصية خاصة.",
    en: "Karakeeb began with a simple love for handmade things. Every piece passes through Raheel's hands before it reaches you, and no two pieces are exactly alike.",
  },
  story_quote: {
    ar: "بحب كل قطعة تطلع من إيدي وكأنها هدية لصاحبتها.",
    en: "I love when a piece leaves my hands feeling like it was already a gift for someone.",
  },
  story_author: { ar: "رحيل — مؤسسة كراكيب", en: "Raheel — founder of Karakeeb" },
  story_image: { ar: "/images/editorial-2.jpg", en: "/images/editorial-2.jpg" },
  why_title: { ar: "ليه كراكيب؟", en: "Why Karakeeb?" },
  why1_title: { ar: "صناعة يدوية 100%", en: "100% handmade" },
  why1_body: {
    ar: "كل قطعة معمولة يدوياً بحب واهتمام بالتفاصيل.",
    en: "Every piece is made by hand with attention to detail.",
  },
  why2_title: { ar: "تصميمات فريدة", en: "Unique designs" },
  why2_body: {
    ar: "مفيش قطعتين متشابهين تماماً.",
    en: "No two pieces are exactly alike.",
  },
  why3_title: { ar: "تغليف هدية", en: "Gift wrapping" },
  why3_body: {
    ar: "بنغلّف هداياك بشكل يليق بالمناسبة.",
    en: "We wrap your gifts to fit the occasion.",
  },
  why4_title: { ar: "شحن لكل مصر", en: "Nationwide shipping" },
  why4_body: {
    ar: "لجميع المحافظات مع الدفع عند الاستلام.",
    en: "All governorates, cash on delivery.",
  },
  testimonials_title: { ar: "كلام عملائنا", en: "What our customers say" },
  testimonials_subtitle: {
    ar: "آراء حقيقية من ناس طلبوا وفرحوا.",
    en: "Real words from people who ordered.",
  },
  instagram_title: { ar: "تابعينا على إنستجرام", en: "Follow us on Instagram" },
  instagram_body: {
    ar: "كل يوم جديد وورا الكواليس.",
    en: "Daily posts and behind the scenes.",
  },
  newsletter_title: { ar: "تابعي الجديد أول واحدة", en: "See new pieces first" },
  newsletter_body: {
    ar: "اشتركي ونبعتلك أول ما تنزل قطع جديدة أو عروض.",
    en: "Subscribe and we will write when new pieces land.",
  },
  newsletter_note: {
    ar: "هنبعتلك بس الجديد، وممكن تلغي في أي وقت.",
    en: "Only the good stuff, unsubscribe any time.",
  },
  about_intro: {
    ar: "كراكيب علامة يدوية مستقلة، بدأت من حب رحيل للأشياء اللي ليها روح.",
    en: "Karakeeb is an independent handmade brand that began with Raheel's love for things that carry soul.",
  },
  about_story: {
    ar: "بدأت كراكيب كتجربة صغيرة على السوشيال ميديا، بقطعة أو قطعتين في الشهر. مع الوقت كبر الحب، وبقت كراكيب مساحة لكل حاجة معمولة بإيدين.",
    en: "Karakeeb started as a small experiment on social media, a piece or two a month. Over time the love grew into a space for everything made by hand.",
  },
  about_philosophy: {
    ar: "إحنا مؤمنين إن الهدية الحقيقية هي اللي فيها جزء من الشخص اللي عملها.",
    en: "We believe a real gift holds a part of the person who made it.",
  },
  about_process1: { ar: "اختيار الخامة والألوان", en: "Choosing materials and colours" },
  about_process1_body: {
    ar: "بنختار خامات آمنة وألوان هادية قريبة من هوية كراكيب.",
    en: "Safe materials and calm colours that match the Karakeeb identity.",
  },
  about_process2: { ar: "التصنيع اليدوي", en: "Handmade production" },
  about_process2_body: {
    ar: "كل قطعة بتتعمل يدوياً من أول الشكل لأدق التفاصيل.",
    en: "Every piece is made by hand, down to the finest details.",
  },
  about_process3: { ar: "التغليف والشحن", en: "Packaging and shipping" },
  about_process3_body: {
    ar: "بنغلّف كل طلب بعناية وبنشح لكل محافظات مصر.",
    en: "Each order is packed with care and shipped across Egypt.",
  },
  owner_name: { ar: "رحيل", en: "Raheel" },
  owner_role: { ar: "مؤسسة كراكيب", en: "Founder of Karakeeb" },
  owner_bio: {
    ar: "بدأت كراكيب لأني بحب أهدي الناس حاجات فيها إحساس. لو عندك مناسبة أو فكرة خاصة كلميني على واتساب.",
    en: "I started Karakeeb because I love gifting people things that feel personal. Message me on WhatsApp for anything custom.",
  },
  owner_image: { ar: "/images/editorial-1.jpg", en: "/images/editorial-1.jpg" },
  about_image: { ar: "/images/editorial-2.jpg", en: "/images/editorial-2.jpg" },
  contact_title: { ar: "اتصلي بنا", en: "Contact us" },
  contact_subtitle: {
    ar: "لأي سؤال أو طلب خاص، إحنا موجودين.",
    en: "For any question or custom order, we are here.",
  },
  contact_hours: {
    ar: "كل يوم من 10 صباحاً إلى 10 مساءً",
    en: "Every day, 10 AM to 10 PM",
  },
  policy_shipping: {
    ar: "بنشحن لجميع محافظات مصر. مدة التوصيل من 2 إلى 5 أيام عمل حسب المحافظة. رسوم الشحن تتأكد نهائياً على واتساب قبل تأكيد الطلب.",
    en: "We ship to all Egyptian governorates. Delivery takes 2 to 5 business days. Final shipping fees are confirmed on WhatsApp before the order is accepted.",
  },
  policy_returns: {
    ar: "القطع الجاهزة يمكن استبدالها خلال 3 أيام من الاستلام لو كانت بحالتها الأصلية. القطع المخصصة غير قابلة للاسترجاع إلا لو وصلت تالفة.",
    en: "Ready-made pieces can be exchanged within 3 days if in original condition. Custom pieces cannot be returned unless they arrive damaged.",
  },
  policy_privacy: {
    ar: "بنجمع بس البيانات اللي بتقدميها على واتساب لإتمام الطلب. مش بنبيع بياناتك ولا بنشاركها، وسلة التسوق بتتخزن على جهازك فقط.",
    en: "We only collect the details you share on WhatsApp to fulfil your order. We never sell or share your data, and your cart stays on your device.",
  },
  policy_terms: {
    ar: "استخدام الموقع معناه موافقتك إن الأسعار بالجنيه المصري وقابلة للتحديث، وإن الطلب بيعتبر مؤكد بعد موافقة كراكيب على واتساب فقط.",
    en: "By using this site you agree prices are in EGP and may change, and an order is confirmed only after Karakeeb accepts it on WhatsApp.",
  },
  footer_about: {
    ar: "كراكيب — منتجات يدوية مصنوعة بحب في مصر.",
    en: "Karakeeb — handmade pieces made with love in Egypt.",
  },
};

export const getSettings = cache(async (): Promise<SettingsMap> =>
  liveOrFallback<SettingsMap>(
    async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("site_settings")
        .select("key, value_ar, value_en");
      if (error) throw error;

      const merged: SettingsMap = { ...FALLBACK_SETTINGS };
      for (const row of data ?? []) {
        merged[row.key] = {
          ar: row.value_ar ?? merged[row.key]?.ar ?? "",
          en: row.value_en ?? merged[row.key]?.en ?? "",
        };
      }
      return merged;
    },
    FALLBACK_SETTINGS,
    (value) => Object.keys(value).length === 0
  )
);

export function settingValue(settings: SettingsMap, key: string, locale: string) {
  const entry = settings[key];
  if (!entry) return "";
  return locale === "ar" ? entry.ar : entry.en || entry.ar;
}

export function settingNumber(settings: SettingsMap, key: string) {
  const raw = settings[key]?.en || settings[key]?.ar || "0";
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}
