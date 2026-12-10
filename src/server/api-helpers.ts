import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getAdminSession, type AdminSession } from "@/server/auth";
import { reportError } from "@/server/errors";
import { describeIssues, messageFor, type Locale } from "@/lib/messages";

export class ApiError extends Error {
  constructor(
    public code: string,
    public status = 400,
    public details?: unknown
  ) {
    super(code);
  }
}

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonError(code: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: code, details }, { status });
}

/** Reads the request locale so the message comes back in the right language. */
function localeOf(request?: Request): Locale {
  const header = request?.headers.get("x-locale") ?? "";
  if (header === "en") return "en";
  if (!header && typeof request?.url === "string") {
    return request.url.includes("/en/") || request.url.includes("/en?") ? "en" : "ar";
  }
  return "ar";
}

/**
 * Centralized error handling for route handlers.
 *
 * Fixable problems come back as a sentence the visitor can act on. Anything
 * else is logged to error_reports and comes back as an apology plus a short
 * reference — never a database string or a stack trace.
 */
export async function handleRoute(
  fn: () => Promise<NextResponse>,
  context?: { route?: string; request?: Request }
): Promise<NextResponse> {
  const locale = localeOf(context?.request);
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ApiError) {
      // Auth and validation are the visitor's to fix; 5xx is ours.
      if (error.status >= 500) {
        const { reference } = await reportError({
          code: "SERVER_ERROR",
          error,
          status: error.status,
          context: { route: context?.route, method: context?.request?.method },
        });
        return NextResponse.json(
          {
            error: "SERVER_ERROR",
            message: messageFor("SERVER_ERROR", locale),
            reference,
          },
          { status: 500 }
        );
      }
      return NextResponse.json(
        {
          error: error.code,
          message: messageFor(error.code, locale),
          details: error.details,
        },
        { status: error.status }
      );
    }

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: describeIssues(error.issues, locale),
          details: error.issues,
        },
        { status: 422 }
      );
    }

    const { reference } = await reportError({
      code: "SERVER_ERROR",
      error,
      status: 500,
      context: { route: context?.route, method: context?.request?.method },
    });
    return NextResponse.json(
      { error: "SERVER_ERROR", message: messageFor("SERVER_ERROR", locale), reference },
      { status: 500 }
    );
  }
}

export async function requireAdminApi(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new ApiError("UNAUTHORIZED", 401);
  return session;
}

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ApiError("INVALID_JSON", 400);
  }
  return schema.parse(raw);
}
