export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    const missing = [
      !url && "NEXT_PUBLIC_SUPABASE_URL",
      !publishableKey && "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ].filter(Boolean);
    throw new Error(`Supabase env missing: ${missing.join(", ")}`);
  }
  if (!/^https:\/\/\S+\.supabase\.co$/.test(url.replace(/\/$/, ""))) {
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_URL is not a project URL ("${url.slice(0, 12)}…"). Expected https://<ref>.supabase.co`
    );
  }
  return { url, publishableKey };
}

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export function getSecretKey() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("SUPABASE_SECRET_KEY is missing (server-only).");
  return secret;
}
