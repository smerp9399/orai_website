-- ORAI Phase 1: authenticated audit submissions
-- Run this in the Supabase SQL editor (or via supabase db push).

create type public.audit_source as enum ('hf', 's3', 'file');
create type public.audit_visibility as enum ('public', 'private');
create type public.audit_status as enum (
  'queued',
  'deception',
  'fairness',
  'sociotech',
  'regulatory',
  'awaiting_runner',
  'complete'
);

create table public.audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  model_name text not null,
  organization text not null,
  task text not null,
  source public.audit_source not null,
  hf_repo text,
  s3_url text,
  preset text not null,
  visibility public.audit_visibility not null default 'private',
  status public.audit_status not null default 'queued',
  hf_meta jsonb,
  seatbelt_command text not null default '',
  constraint audits_source_fields check (
    (source = 'hf' and hf_repo is not null)
    or (source = 's3' and s3_url is not null)
    or (source = 'file')
  )
);

create index audits_user_created_idx on public.audits (user_id, created_at desc);
create index audits_leaderboard_idx on public.audits (created_at desc)
  where visibility = 'public' and status = 'complete';

alter table public.audits enable row level security;

create policy "owners select own"
  on public.audits
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "owners insert own"
  on public.audits
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status in ('queued', 'awaiting_runner')
  );

-- Future leaderboard: anyone can read completed public rows.
create policy "public leaderboard select"
  on public.audits
  for select
  to anon, authenticated
  using (visibility = 'public' and status = 'complete');

-- No UPDATE/DELETE policies for authenticated clients.
-- Status progression must use the service role on the server.
