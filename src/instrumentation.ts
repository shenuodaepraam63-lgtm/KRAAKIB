/**
 * Catches failures that never pass through a route handler — server component
 * renders, layouts, and middleware. Without this, a crash inside a page would
 * only exist in the Vercel log where the owner never looks.
 */
export async function onRequestError(
  error: unknown,
  request: {
    path?: string;
    method?: string;
    headers?: Record<string, string | undefined>;
  },
  context: { routePath?: string; routeType?: string }
) {
  // Avoid importing server-only modules on the edge/client graph.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { reportError } = await import("@/server/errors");
    await reportError({
      code: "SERVER_ERROR",
      error,
      status: 500,
      context: {
        route: context?.routePath ?? request?.path,
        method: request?.method,
        locale: (request?.headers?.["x-locale"] ?? "").slice(0, 5) || undefined,
        userAgent: request?.headers?.["user-agent"] ?? null,
      },
    });
  } catch {
    // Nothing to do if reporting itself fails.
  }
}
