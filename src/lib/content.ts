import type { Banner, SettingsMap } from "@/types/db";

/**
 * Typed access to editable site content.
 * Every string the storefront renders comes from `site_settings` / `banners`
 * so Raheel can change anything from the admin dashboard.
 */
export function txt(
  settings: SettingsMap,
  key: string,
  locale: string,
  fallback = ""
): string {
  const entry = settings[key];
  if (!entry) return fallback;
  const value = locale === "ar" ? entry.ar : entry.en || entry.ar;
  return value?.trim() ? value : fallback;
}

export function img(settings: SettingsMap, key: string, fallback: string): string {
  const entry = settings[key];
  const value = entry?.en || entry?.ar;
  return value?.trim() ? value : fallback;
}

export function num(settings: SettingsMap, key: string, fallback = 0): number {
  const raw = settings[key]?.en || settings[key]?.ar;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** All banners for one placement, ordered and active-only. */
export function placement(banners: Banner[], name: string): Banner[] {
  return banners
    .filter((b) => (b.placement ?? "hero") === name && b.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export function bannerTitle(banner: Banner | undefined, locale: string): string {
  if (!banner) return "";
  return (locale === "ar" ? banner.title_ar : banner.title_en) ?? "";
}

export function bannerSubtitle(banner: Banner | undefined, locale: string): string {
  if (!banner) return "";
  return (locale === "ar" ? banner.subtitle_ar : banner.subtitle_en) ?? "";
}

export function bannerButton(banner: Banner | undefined, locale: string): string {
  if (!banner) return "";
  return (locale === "ar" ? banner.button_label_ar : banner.button_label_en) ?? "";
}
