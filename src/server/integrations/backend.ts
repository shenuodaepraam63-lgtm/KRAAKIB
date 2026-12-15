import "server-only";

/** Calls a server-only Supabase Edge backend using deployment credentials. */
async function callFunction(
  functionName: string,
  path: string,
  init?: RequestInit
): Promise<Response> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !publishable || !serviceKey)
    throw new Error("Separate backend credentials are not configured");
  return fetch(`${base}/functions/v1/${functionName}/${path.replace(/^\//, "")}`, {
    ...init,
    headers: {
      apikey: publishable,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
    signal: init?.signal ?? AbortSignal.timeout(20_000),
  });
}

export function callBackend(path: string, init?: RequestInit) {
  return callFunction("kraakib-api", path, init);
}

export function callPublicBackend(path: string, init?: RequestInit) {
  return callFunction("kraakib-public", path, init);
}

export function callDataBackend(path: string, init?: RequestInit) {
  return callFunction("kraakib-data", path, init);
}

export function callStorageBackend(path: string, init?: RequestInit) {
  return callFunction("kraakib-storage", path, init);
}

export function callAuthBackend(path: string, init?: RequestInit) {
  return callFunction("kraakib-auth", path, init);
}
