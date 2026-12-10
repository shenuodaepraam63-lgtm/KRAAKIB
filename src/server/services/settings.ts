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
    en: "KRAAKIB started from a simple love for handmade things. Every piece passes through Raheel's hands before it reaches you, and no two pieces are exactly alike.",
  },
  about_ar: {
    ar: "كراكيب علامة مستقلة للمنتجات اليدوية، هدفها إن كل هدية أو قطعة تحمل إحساس شخصي ومتكررش.",
    en: "KRAAKIB is an independent handmade brand with one goal: every gift and every piece should feel personal and never repeated.",
  },
  currency: { ar: "EGP", en: "EGP" },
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
