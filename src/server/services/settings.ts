import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/server/integrations/supabase/public";
import { liveOrFallback } from "@/server/services/fallback";
import type { SettingsMap } from "@/types/db";

export const getSettings = cache(async (): Promise<SettingsMap> =>
  liveOrFallback<SettingsMap>(async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value_ar, value_en");
    if (error) throw error;

    const map: SettingsMap = {};
    for (const row of data ?? []) {
      map[row.key] = { ar: row.value_ar ?? "", en: row.value_en ?? "" };
    }
    return map;
  }, {})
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
