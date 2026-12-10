import { describeIssues, MESSAGES, messageFor } from "@/lib/messages";

/**
 * Client-side reader for API failures.
 *
 * The server already sends a human `message`. This keeps working against older
 * responses by falling back to the shared catalogue, and never shows a raw code.
 */
export async function readApiError(res: Response): Promise<string> {
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    message?: string;
    details?: unknown;
  };

  if (data.error === "VALIDATION_ERROR" && Array.isArray(data.details)) {
    const described = describeIssues(
      data.details as Parameters<typeof describeIssues>[0],
      "ar"
    );
    if (described) return described;
  }

  if (data.message) return data.message;
  if (data.error) return messageFor(data.error, "ar");
  return MESSAGES.SERVER_ERROR.ar;
}

/** Synchronous helper for call sites that already parsed the body. */
export function describeApiError(error: string | undefined, details: unknown): string {
  if (error === "VALIDATION_ERROR" && Array.isArray(details)) {
    const described = describeIssues(
      details as Parameters<typeof describeIssues>[0],
      "ar"
    );
    if (described) return described;
  }
  if (error) return messageFor(error, "ar");
  return MESSAGES.SERVER_ERROR.ar;
}
