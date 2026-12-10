-- 0007: durable admin login lockout
--
-- The in-memory limiter in src/lib/rate-limit.ts is per-instance, so an attacker
-- spreading attempts across serverless instances could bypass it. This table
-- makes the lockout survive cold starts and apply across every instance.
--
-- RLS is enabled with no policies: only the service role (server side) can read
-- or write. Nothing here is exposed to anon or authenticated clients.

create table if not exists public.admin_login_attempts (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  ip text,
  succeeded boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.admin_login_attempts enable row level security;

create index if not exists admin_login_attempts_email_time_idx
  on public.admin_login_attempts (lower(email), created_at desc);

create index if not exists admin_login_attempts_ip_time_idx
  on public.admin_login_attempts (ip, created_at desc);
