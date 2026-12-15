-- Shared atomic rate-limit buckets for independently scaled Vercel functions.
create table if not exists public.api_rate_limits (
  bucket_key text primary key,
  window_started_at timestamptz not null,
  hits integer not null check (hits > 0)
);

alter table public.api_rate_limits enable row level security;
revoke all on public.api_rate_limits from anon, authenticated;
grant all on public.api_rate_limits to service_role;

create or replace function public.consume_api_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
)
returns table (allowed boolean, remaining integer, retry_after_seconds integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_started timestamptz;
  v_hits integer;
begin
  if p_bucket_key is null or length(p_bucket_key) < 8 or length(p_bucket_key) > 128
     or p_limit < 1 or p_limit > 10000
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid rate limit arguments';
  end if;

  insert into public.api_rate_limits as current_bucket (bucket_key, window_started_at, hits)
  values (p_bucket_key, v_now, 1)
  on conflict (bucket_key) do update
    set window_started_at = case
          when current_bucket.window_started_at <= v_now - make_interval(secs => p_window_seconds)
            then v_now
          else current_bucket.window_started_at
        end,
        hits = case
          when current_bucket.window_started_at <= v_now - make_interval(secs => p_window_seconds)
            then 1
          else current_bucket.hits + 1
        end
  returning window_started_at, hits into v_started, v_hits;

  if random() < 0.01 then
    delete from public.api_rate_limits
      where window_started_at < v_now - interval '1 day';
  end if;

  return query select
    v_hits <= p_limit,
    greatest(0, p_limit - v_hits),
    case when v_hits <= p_limit then 0 else
      greatest(1, ceil(extract(epoch from
        (v_started + make_interval(secs => p_window_seconds) - v_now)
      ))::integer)
    end;
end;
$$;

revoke all on function public.consume_api_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, integer, integer) to service_role;
