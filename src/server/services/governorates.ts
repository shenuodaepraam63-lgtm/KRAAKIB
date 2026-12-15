import "server-only";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";
import { governorateByCode } from "@/lib/egypt-regions";

export interface GovernorateRow {
  code: string;
  name_ar: string;
  name_en: string;
  shipping_fee: number;
  sort_order: number;
}

/**
 * Per-governorate shipping fees for the cart page: `{ cairo: 60, … }`.
 * Returns an empty map when the table cannot be reached — the UI then falls
 * back to the global `shipping_fee` setting, and checkout re-resolves the
 * real fee server-side anyway.
 */
export async function getGovernorateFees(): Promise<Record<string, number>> {
  if (!canUseLiveData()) return {};
  try {
    const supabase = createAdminClient();
    const { data, error } = await withTimeout(
      supabase.from("governorates").select("code, shipping_fee").order("sort_order"),
      2500
    );
    if (error) throw new Error(error.message);
    const map: Record<string, number> = {};
    for (const row of (data ?? []) as { code: string; shipping_fee: number }[]) {
      map[row.code] = row.shipping_fee;
    }
    return map;
  } catch {
    return {};
  }
}

/** All governorates with their fees, for the admin shipping editor. */
export async function getGovernoratesForAdmin(): Promise<{
  items: GovernorateRow[];
  unavailable: boolean;
}> {
  if (!canUseLiveData()) return { items: [], unavailable: true };
  try {
    const supabase = createAdminClient();
    const { data, error } = await withTimeout(
      supabase.from("governorates").select("*").order("sort_order"),
      4000
    );
    if (error) throw new Error(error.message);
    return { items: (data ?? []) as GovernorateRow[], unavailable: false };
  } catch {
    return { items: [], unavailable: true };
  }
}

/**
 * Resolves the shipping fee and the Arabic display name for a governorate
 * code at checkout. The table is authoritative; when it cannot be reached we
 * fall back to the bundled region list plus the caller's default fee, so a
 * database blip never charges a wrong *specific* price — only the old flat
 * one. Returns null only when the code is genuinely unknown.
 */
export async function getGovernorateShipping(
  code: string,
  fallbackFee: number
): Promise<{ fee: number; nameAr: string } | null> {
  if (canUseLiveData()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await withTimeout(
        supabase
          .from("governorates")
          .select("code, name_ar, shipping_fee")
          .eq("code", code)
          .maybeSingle(),
        2500
      );
      if (!error && data) {
        const row = data as { code: string; name_ar: string; shipping_fee: number };
        return { fee: row.shipping_fee, nameAr: row.name_ar };
      }
    } catch {
      // fall through to the bundled list
    }
  }
  const staticGov = governorateByCode(code);
  if (!staticGov) return null;
  return { fee: fallbackFee, nameAr: staticGov.nameAr };
}
