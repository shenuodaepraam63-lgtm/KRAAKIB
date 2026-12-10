import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getAdminSession, type AdminSession } from "@/server/auth";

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

/** Centralized error handling for route handlers. */
export async function handleRoute(
  fn: () => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ApiError) {
      return jsonError(error.code, error.status, error.details);
    }
    if (error instanceof ZodError) {
      return jsonError("VALIDATION_ERROR", 422, error.issues);
    }
    console.error("[api] unhandled", error);
    return jsonError("INTERNAL_ERROR", 500);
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
