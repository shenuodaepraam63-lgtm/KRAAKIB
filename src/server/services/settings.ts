import "server-only";
import { cache } from "react";
import { callPublicBackend } from "@/server/integrations/backend";
import { canUseLiveData, markOffline } from "@/server/services/fallback";
import type { SettingsMap } from "@/types/db";

export const getSettings = cache(async (): Promise<SettingsMap> => {
  if (!canUseLiveData()) return {};
  try {
    const response = await callPublicBackend("content/settings");
    if (!response.ok) return {};
    const payload = await response.json();
    return (payload.settings ?? {}) as SettingsMap;
  } catch {
    markOffline();
    return {};
  }
});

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
