import "server-only";
import { callDataBackend } from "@/server/integrations/backend";

type Filter = { column: string; operator: string; value: unknown };
type QueryPayload = {
  table: string;
  operation: string;
  select?: string;
  values?: unknown;
  filters: Filter[];
  orders: { column: string; ascending: boolean }[];
  limit?: number;
  range?: [number, number];
  count?: string;
  head?: boolean;
  single?: "single" | "maybeSingle";
  onConflict?: string;
};
type QueryResult<T = any> = {
  data: T;
  error: { message: string; code?: string } | null;
  count?: number | null;
};

class BackendQuery implements PromiseLike<QueryResult> {
  private spec: QueryPayload;
  constructor(table: string) {
    this.spec = { table, operation: "select", filters: [], orders: [] };
  }
  select(columns = "*", options?: { count?: string; head?: boolean }) {
    this.spec.select = columns;
    if (options?.count) this.spec.count = options.count;
    if (options?.head) this.spec.head = true;
    return this;
  }
  insert(values: unknown) {
    this.spec.operation = "insert";
    this.spec.values = values;
    return this;
  }
  upsert(values: unknown, options?: { onConflict?: string }) {
    this.spec.operation = "upsert";
    this.spec.values = values;
    this.spec.onConflict = options?.onConflict;
    return this;
  }
  update(values: unknown) {
    this.spec.operation = "update";
    this.spec.values = values;
    return this;
  }
  delete() {
    this.spec.operation = "delete";
    return this;
  }
  eq(column: string, value: unknown) {
    return this.filter(column, "eq", value);
  }
  neq(column: string, value: unknown) {
    return this.filter(column, "neq", value);
  }
  lt(column: string, value: unknown) {
    return this.filter(column, "lt", value);
  }
  lte(column: string, value: unknown) {
    return this.filter(column, "lte", value);
  }
  gt(column: string, value: unknown) {
    return this.filter(column, "gt", value);
  }
  gte(column: string, value: unknown) {
    return this.filter(column, "gte", value);
  }
  ilike(column: string, value: unknown) {
    return this.filter(column, "ilike", value);
  }
  is(column: string, value: unknown) {
    return this.filter(column, "is", value);
  }
  in(column: string, value: unknown[]) {
    return this.filter(column, "in", value);
  }
  private filter(column: string, operator: string, value: unknown) {
    this.spec.filters.push({ column, operator, value });
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.spec.orders.push({ column, ascending: options?.ascending ?? true });
    return this;
  }
  limit(value: number) {
    this.spec.limit = value;
    return this;
  }
  range(from: number, to: number) {
    this.spec.range = [from, to];
    return this;
  }
  single() {
    this.spec.single = "single";
    return this;
  }
  maybeSingle() {
    this.spec.single = "maybeSingle";
    return this;
  }
  then<TResult1 = QueryResult, TResult2 = never>(
    onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): PromiseLike<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
  private async execute(): Promise<QueryResult> {
    try {
      const response = await callDataBackend("db", {
        method: "POST",
        body: JSON.stringify(this.spec),
      });
      const result = await response.json();
      if (!response.ok)
        return {
          data: null,
          error: result.error ?? { message: "Backend database request failed" },
          count: null,
        };
      return result;
    } catch (error) {
      return { data: null, error: { message: (error as Error).message }, count: null };
    }
  }
}

export function createBackendClient() {
  return {
    from(table: string) {
      return new BackendQuery(table);
    },
    async rpc(name: string, args?: Record<string, unknown>) {
      try {
        const response = await callDataBackend("db", {
          method: "POST",
          body: JSON.stringify({ operation: "rpc", name, args }),
        });
        const result = await response.json();
        return response.ok
          ? result
          : { data: null, error: result.error ?? { message: "Backend RPC failed" } };
      } catch (error) {
        return { data: null, error: { message: (error as Error).message } };
      }
    },
  };
}
