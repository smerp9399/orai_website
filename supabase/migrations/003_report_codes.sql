-- Human-readable report codes: {user_number}-{YYYY}-{MM}-{n}
-- Keep audits.id as UUID for internal/runner use; report_code is the public ID.

create sequence if not exists public.user_number_seq;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  user_number bigint not null unique default nextval('public.user_number_seq'),
  created_at timestamptz not null default now()
);

alter sequence public.user_number_seq owned by public.profiles.user_number;

create table if not exists public.report_counters (
  user_id uuid not null references auth.users (id) on delete cascade,
  year integer not null,
  month integer not null check (month between 1 and 12),
  last_n integer not null default 0 check (last_n >= 0),
  primary key (user_id, year, month)
);

alter table public.audits
  add column if not exists report_code text;

create unique index if not exists audits_report_code_uidx
  on public.audits (report_code)
  where report_code is not null;

alter table public.profiles enable row level security;
alter table public.report_counters enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- No direct client writes to counters; only via allocate_report_code().

create or replace function public.ensure_profile(p_user_id uuid)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  profile public.profiles;
begin
  insert into public.profiles (id)
  values (p_user_id)
  on conflict (id) do nothing;

  select * into profile from public.profiles where id = p_user_id;
  return profile;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Atomic USER-YEAR-MONTH-NUMBER allocator (UTC calendar month).
create or replace function public.allocate_report_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  profile public.profiles;
  y integer;
  m integer;
  n integer;
  code text;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  profile := public.ensure_profile(uid);
  y := extract(year from (timezone('utc', now())))::integer;
  m := extract(month from (timezone('utc', now())))::integer;

  insert into public.report_counters (user_id, year, month, last_n)
  values (uid, y, m, 1)
  on conflict (user_id, year, month)
  do update set last_n = public.report_counters.last_n + 1
  returning last_n into n;

  code := profile.user_number::text
    || '-' || y::text
    || '-' || lpad(m::text, 2, '0')
    || '-' || n::text;

  return code;
end;
$$;

revoke all on function public.ensure_profile(uuid) from public;
revoke all on function public.allocate_report_code() from public;
grant execute on function public.ensure_profile(uuid) to service_role;
grant execute on function public.allocate_report_code() to authenticated, service_role;

-- Backfill profiles for existing users (signup order).
insert into public.profiles (id, user_number, created_at)
select
  u.id,
  row_number() over (order by u.created_at asc, u.id asc),
  u.created_at
from auth.users u
on conflict (id) do nothing;

select setval(
  'public.user_number_seq',
  greatest(coalesce((select max(user_number) from public.profiles), 1), 1)
);

-- Backfill report codes for existing audits (per-user, per UTC month, by created_at).
with ordered as (
  select
    a.id,
    p.user_number,
    extract(year from (a.created_at at time zone 'utc'))::integer as y,
    extract(month from (a.created_at at time zone 'utc'))::integer as m,
    row_number() over (
      partition by a.user_id,
        extract(year from (a.created_at at time zone 'utc')),
        extract(month from (a.created_at at time zone 'utc'))
      order by a.created_at asc, a.id asc
    ) as n
  from public.audits a
  join public.profiles p on p.id = a.user_id
  where a.report_code is null
)
update public.audits a
set report_code = o.user_number::text
  || '-' || o.y::text
  || '-' || lpad(o.m::text, 2, '0')
  || '-' || o.n::text
from ordered o
where a.id = o.id;

-- Sync counters to max allocated n so new reports continue the sequence.
insert into public.report_counters (user_id, year, month, last_n)
select
  a.user_id,
  extract(year from (a.created_at at time zone 'utc'))::integer,
  extract(month from (a.created_at at time zone 'utc'))::integer,
  max(
    nullif(split_part(a.report_code, '-', 4), '')::integer
  )
from public.audits a
where a.report_code is not null
group by 1, 2, 3
on conflict (user_id, year, month)
do update set last_n = greatest(public.report_counters.last_n, excluded.last_n);
