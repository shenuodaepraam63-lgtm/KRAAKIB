import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number, locale: string = "ar") {
  const intlLocale = locale === "ar" ? "ar-EG" : "en-EG";
  const formatted = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 0,
  }).format(value);
  return locale === "ar" ? `${formatted} ج.م` : `EGP ${formatted}`;
}

export function formatDate(date: string, locale: string = "ar") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

/**
 * URL-safe ASCII slug.
 *
 * Arabic letters are NOT valid in the slug column (see admin validators), so a
 * fully-Arabic name would previously produce a slug the API then rejected with
 * VALIDATION_ERROR. Accents are folded, non-ASCII is dropped, and a short hash
 * keeps the result unique when everything was stripped.
 */
export function slugify(input: string) {
  const base = input
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (base) return base;

  // Nothing ASCII survived (e.g. "كراكيب"): fall back to a stable short hash so
  // two Arabic-only products never collide on an empty slug.
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return `item-${Math.abs(hash).toString(36)}`;
}

export function truncate(text: string, max = 120) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}
