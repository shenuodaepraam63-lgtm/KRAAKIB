-- 0005: security hardening

-- `rls_auto_enable()` was created by the Supabase dashboard helper and left
-- behind as a SECURITY DEFINER function with no callers in this project.
drop function if exists public.rls_auto_enable() cascade;

-- Every storefront table must have RLS on.
alter table public.products        enable row level security;
alter table public.product_images  enable row level security;
alter table public.categories      enable row level security;
alter table public.banners         enable row level security;
alter table public.testimonials    enable row level security;
alter table public.site_settings   enable row level security;
alter table public.whatsapp_clicks enable row level security;
alter table public.admin_profiles  enable row level security;

-- Admin profiles: an admin reads their own row (or all, if is_admin()).
drop policy if exists "admin read own profile" on public.admin_profiles;
create policy "admin read own profile" on public.admin_profiles
  for select to authenticated
  using ((id = auth.uid()) or public.is_admin());

-- Analytics rows are written by the server (service role) only.
drop policy if exists "public insert clicks" on public.whatsapp_clicks;

-- NOTE: is_admin() MUST stay executable by `anon`. The public read policies
-- (`is_active = true OR is_admin()`) are evaluated as anon, so revoking it
-- would break every storefront query. Kept explicit here as a guard:
grant execute on function public.is_admin() to anon, authenticated, service_role;
