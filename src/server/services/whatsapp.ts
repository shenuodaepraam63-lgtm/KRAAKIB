import "server-only";
import { createBackendClient } from "@/server/integrations/backend-client";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";
import { looksLikeBot } from "@/lib/bot-detect";
import { WHATSAPP_SOURCES, type WhatsappSource } from "@/lib/whatsapp-sources";

export { WHATSAPP_SOURCES };
export type { WhatsappSource };

export interface ClickInput {
  source: string;
  path?: string;
  locale?: string;
  device?: string;
  itemCount?: number;
  subtotal?: number;
}

/**
 * Records a "visitor opened WhatsApp" event.
 *
 * Previously the only writer was /api/checkout — the final hand-off from the
 * cart — so the dashboard chart stayed at zero even while people were tapping
 * the floating button and the product-page link. Now every entry point reports.
 *
 * Bots are dropped before the insert. Analytics failure is silent: a lost count
 * must never stop a real customer from reaching the shop.
 */
export async function recordWhatsappClick(
  input: ClickInput,
  userAgent: string | null
): Promise<{ ok: boolean }> {
  if (!canUseLiveData()) return { ok: false };
  if (looksLikeBot(userAgent)) return { ok: true };

  try {
    const supabase = createBackendClient();
    await withTimeout(
      supabase
        .from("whatsapp_clicks")
        .insert({
          source: WHATSAPP_SOURCES.includes(input.source as WhatsappSource)
            ? input.source
            : "other",
          path: input.path?.slice(0, 300) ?? null,
          locale: input.locale?.slice(0, 8) ?? null,
          device: input.device?.slice(0, 12) ?? null,
          item_count: Math.max(0, Math.min(input.itemCount ?? 0, 999)),
          subtotal: Math.max(0, Math.min(Math.round(input.subtotal ?? 0), 10_000_000)),
        })
        .then((r) => r),
      3000
    );
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
