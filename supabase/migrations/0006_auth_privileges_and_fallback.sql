-- 0006: repair GoTrue's schema privileges + emergency sign-in path
--
-- Symptom: POST /auth/v1/token returned 500 `Database error querying schema`.
-- Cause: the `supabase_auth_admin` role had no USAGE on the `extensions`
-- schema, while its search_path is `auth` only. pgcrypto's crypt()/gen_salt()
-- live in `extensions`, so GoTrue's own SQL could not resolve them.

grant usage on schema extensions to supabase_auth_admin;
grant usage on schema auth to supabase_auth_admin;
grant select, insert, update, delete on all tables in schema auth to supabase_auth_admin;
grant execute on all functions in schema extensions to supabase_auth_admin;

-- Schema-safe bcrypt check, independent of GoTrue and of search_path.
create or replace function public.verify_admin_password(p_email text, p_password text)
returns boolean
language sql
security definer
set search_path = auth, extensions, public
as $$
  select exists (
    select 1 from auth.users u
     where lower(u.email) = lower(p_email)
       and u.deleted_at is null
       and u.encrypted_password is not null
       and u.encrypted_password = extensions.crypt(p_password, u.encrypted_password)
  );
$$;

revoke all on function public.verify_admin_password(text, text) from public, anon, authenticated;
grant execute on function public.verify_admin_password(text, text) to service_role;

-- Audit trail for logins that had to bypass GoTrue during an outage.
create table if not exists public.auth_fallback_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  username text not null,
  reason text,
  created_at timestamptz not null default now()
);

alter table public.auth_fallback_log enable row level security;

drop policy if exists "admin read fallback log" on public.auth_fallback_log;
create policy "admin read fallback log" on public.auth_fallback_log
  for select to authenticated
  using (public.is_admin());

create index if not exists auth_fallback_log_created_idx
  on public.auth_fallback_log (created_at desc);
