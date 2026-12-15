// @ts-nocheck
// Server-only query gateway. The service-role JWT is held by Next server code;
// callers can access only known application tables and a small RPC allowlist.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
  }
);
const TABLES = new Set([
  "admin_login_attempts",
  "admin_profiles",
  "auth_fallback_log",
  "banners",
  "categories",
  "error_reports",
  "orders",
  "product_images",
  "products",
  "site_settings",
  "subscribers",
  "testimonials",
  "visitor_sessions",
  "whatsapp_clicks",
]);
const RPCS = new Set([
  "consume_api_rate_limit",
  "record_visitor_session",
  "verify_admin_credentials",
]);
const SAFE_COLUMN = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const SAFE_SELECT = /^[a-zA-Z0-9_.*,()\s-]+$/;
const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

function validateFilter(filter: any) {
  const allowed = new Set(["eq", "neq", "lt", "lte", "gt", "gte", "ilike", "is", "in"]);
  if (!filter || !SAFE_COLUMN.test(filter.column) || !allowed.has(filter.operator))
    throw new Error("Invalid filter");
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return reply({ error: "METHOD_NOT_ALLOWED" }, 405);
  try {
    const input = await request.json();
    if (input.operation === "rpc") {
      if (!RPCS.has(input.name) || typeof input.args !== "object" || input.args === null)
        return reply({ error: "FORBIDDEN_OPERATION" }, 403);
      const { data, error } = await db.rpc(input.name, input.args);
      return error
        ? reply(
            { error: { message: "Database operation failed", code: error.code } },
            400
          )
        : reply({ data, error: null });
    }

    const { table, operation } = input;
    if (
      !TABLES.has(table) ||
      !["select", "insert", "upsert", "update", "delete"].includes(operation)
    )
      return reply({ error: "FORBIDDEN_OPERATION" }, 403);
    if (input.select && (!SAFE_SELECT.test(input.select) || input.select.length > 1000))
      return reply({ error: "INVALID_SELECT" }, 400);
    const filters = Array.isArray(input.filters) ? input.filters : [];
    if (filters.length > 20) return reply({ error: "TOO_MANY_FILTERS" }, 400);
    for (const filter of filters) validateFilter(filter);
    const orders = Array.isArray(input.orders) ? input.orders : [];
    if (orders.length > 5 || orders.some((item: any) => !SAFE_COLUMN.test(item.column)))
      return reply({ error: "INVALID_ORDER" }, 400);
    const limit = Number.isInteger(input.limit)
      ? Math.max(0, Math.min(input.limit, 5000))
      : undefined;
    if (
      ["insert", "upsert", "update"].includes(operation) &&
      (input.values === undefined || input.values === null)
    )
      return reply({ error: "INVALID_INPUT" }, 400);

    let query: any = db.from(table);
    if (operation === "select")
      query = query.select(input.select ?? "*", {
        count: input.count,
        head: input.head === true,
      });
    else if (operation === "insert") query = query.insert(input.values);
    else if (operation === "upsert")
      query = query.upsert(input.values, { onConflict: input.onConflict });
    else if (operation === "update") query = query.update(input.values);
    else query = query.delete();

    for (const filter of filters) {
      if (filter.operator === "in") {
        if (!Array.isArray(filter.value) || filter.value.length > 500)
          return reply({ error: "INVALID_FILTER" }, 400);
        query = query.in(filter.column, filter.value);
      } else {
        query = query[filter.operator](filter.column, filter.value);
      }
    }
    for (const order of orders)
      query = query.order(order.column, { ascending: order.ascending !== false });
    if (limit !== undefined) query = query.limit(limit);
    if (Array.isArray(input.range) && input.range.length === 2) {
      const [from, to] = input.range;
      if (
        !Number.isInteger(from) ||
        !Number.isInteger(to) ||
        from < 0 ||
        to < from ||
        to - from > 5000
      )
        return reply({ error: "INVALID_RANGE" }, 400);
      query = query.range(from, to);
    }
    if (operation !== "select" && input.select)
      query = query.select(input.select, { count: input.count });
    if (input.single === "single") query = query.single();
    else if (input.single === "maybeSingle") query = query.maybeSingle();

    const { data, error, count } = await query;
    if (error)
      return reply(
        { data: null, error: { message: error.message, code: error.code }, count: null },
        400
      );
    return reply({ data, error: null, count: count ?? null });
  } catch (error) {
    console.error("[kraakib-data]", (error as Error)?.message ?? error);
    return reply({ error: "INVALID_REQUEST" }, 400);
  }
});
