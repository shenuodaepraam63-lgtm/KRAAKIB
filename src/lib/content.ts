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

/**
 * Does `heading` already contain the `accent` phrase? The hero appends the
 * accent line under the heading unless the heading says the same words, so a
 * banner title written "it's the details" must still match an accent written
 * "it is the details" — compared after punctuation stripping and contraction
 * expansion ("it's" → "it is", "don't" → "do not", …).
 */
export function phraseIncluded(heading: string, accent: string): boolean {
  const normalize = (value: string) =>
    value
      .normalize("NFKC")
      .replace(/[.…,:;!?؟،؛]/g, "")
      .replace(/(\w+)['’]s\b/gi, "$1 is")
      .replace(/(\w+)['’]re\b/gi, "$1 are")
      .replace(/(\w+)['’]ll\b/gi, "$1 will")
      .replace(/(\w+)['’]ve\b/gi, "$1 have")
      .replace(/\b(\w+)n['’]t\b/gi, "$1 not")
      .replace(/\bcan['’]t\b/gi, "can not")
      .replace(/\bwon['’]t\b/gi, "will not")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase();
  const headingText = normalize(heading);
  const accentText = normalize(accent);
  return accentText.length > 0 && headingText.includes(accentText);
}
