/**
 * Egypt's 27 governorates and their centres — the single source of truth for
 * the delivery form. One JSON file feeds both the storefront dropdowns and
 * the admin shipping table, so the two can never drift apart.
 *
 * Shipping *fees* are not here: they live in the `governorates` table so the
 * owner can change them from admin without a deploy.
 */
import regions from "./egypt-regions.json";

export interface Center {
  nameAr: string;
  nameEn: string;
}

export interface Governorate {
  code: string;
  nameAr: string;
  nameEn: string;
  centers: Center[];
}

export const GOVERNORATES: Governorate[] = regions as Governorate[];

export function governorateByCode(code: string): Governorate | undefined {
  return GOVERNORATES.find((g) => g.code === code);
}

/**
 * Normalises what a customer types into an Egyptian mobile number:
 * "010 1234-5678", "+20 10 1234 5678", "00201012345678" → "01012345678".
 * Returns null when it cannot be a valid mobile.
 */
export function normalizeEgyptianMobile(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "");
  let number = digits;
  if (number.startsWith("0020")) number = "0" + number.slice(4);
  else if (number.startsWith("20") && number.length === 12)
    number = "0" + number.slice(2);
  if (!/^01[0125]\d{8}$/.test(number)) return null;
  return number;
}
