import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/auth";

/** Lightweight session probe used by clients to verify authorization state. */
export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, role: session.role });
}
