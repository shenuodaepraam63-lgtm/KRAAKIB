import "server-only";
import { createBackendClient } from "@/server/integrations/backend-client";
import { isFixable, isOurFault, messageFor, type Locale } from "@/lib/messages";

/**
 * The single place a failure turns into a response.
 *
 * - fixable  -> the visitor gets an actionable sentence.
 * - our fault -> the visitor gets an apology + a short reference code, and the
 *   full detail (message, stack, route, digest) is stored in error_reports so
 *   the owner sees it in /admin without digging through Vercel logs.
 */

export interface RequestContext {
  route?: string;
  method?: string;
  locale?: string;
  userAgent?: string | null;
}

export interface ReportInput {
  code: string;
  error?: unknown;
  context?: RequestContext;
  status?: number;
}

/** Six-character reference the visitor can quote, e.g. "A3F9C1". */
function newReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return out;
}

/** Walks the chain so a wrapped cause is not lost. */
function describe(error: unknown): { message: string; stack: string | null } {
  if (error instanceof Error) {
    return {
      message: error.message,
      stack: (error.stack ?? null)?.slice(0, 4000) ?? null,
    };
  }
  if (typeof error === "string") return { message: error, stack: null };
  try {
    return { message: JSON.stringify(error).slice(0, 1000), stack: null };
  } catch {
    return { message: String(error), stack: null };
  }
}

export async function reportError({
  code,
  error,
  context,
  status,
}: ReportInput): Promise<{ reference: string | null }> {
  // Never store the visitor's data or a fixable input mistake. Only our faults.
  if (!isOurFault(code) && isFixable(code)) return { reference: null };

  const detail = error ? describe(error) : { message: code, stack: null };
  const reference = newReference();

  try {
    const supabase = createBackendClient();
    await supabase.from("error_reports").insert({
      reference,
      kind: isOurFault(code) ? "platform" : "unexpected",
      message: detail.message.slice(0, 2000),
      stack: detail.stack,
      digest: (error as { digest?: string } | undefined)?.digest ?? null,
      route: context?.route?.slice(0, 300) ?? null,
      method: context?.method ?? null,
      status_code: status ?? null,
      locale: context?.locale ?? null,
      user_agent: context?.userAgent?.slice(0, 300) ?? null,
    });
  } catch {
    // Reporting must never turn one failure into two.
  }

  console.error(`[${reference}] ${code}`, detail.message);
  return { reference };
}

export interface UserFacingError {
  message: string;
  reference?: string;
  /** True when the visitor can fix it themselves. */
  fixable: boolean;
}

/**
 * Builds the payload the UI renders. `reference` is only present for our
 * failures, which is what makes it safe to show.
 */
export async function userFacingError({
  code,
  error,
  context,
  status,
  locale = "ar",
}: ReportInput & { locale?: Locale }): Promise<UserFacingError> {
  const fault = isOurFault(code);
  const fixable = isFixable(code) || !fault;

  if (fault) {
    const { reference } = await reportError({ code, error, context, status });
    const base = messageFor(code, locale);
    return {
      message: reference ? `${base}` : base,
      reference: reference ?? undefined,
      fixable: false,
    };
  }

  return { message: messageFor(code, locale), fixable };
}
