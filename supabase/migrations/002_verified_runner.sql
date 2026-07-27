-- Verified runner results: only the trusted worker writes scores.
-- Clients still cannot UPDATE audits (no UPDATE policy).

alter type public.audit_status add value if not exists 'running';
alter type public.audit_status add value if not exists 'failed';

alter table public.audits
  add column if not exists overall_score numeric,
  add column if not exists overall_verdict text,
  add column if not exists scores jsonb,
  add column if not exists probes jsonb,
  add column if not exists report_json jsonb,
  add column if not exists seatbelt_version text,
  add column if not exists model_revision text,
  add column if not exists probe_budget integer,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by text,
  add column if not exists claimed_at timestamptz,
  add column if not exists claimed_by text,
  add column if not exists error text;

create index if not exists audits_queue_idx
  on public.audits (created_at asc)
  where status = 'queued' and source = 'hf';

create or replace function public.claim_next_audit(p_runner_id text)
returns public.audits
language plpgsql
security definer
set search_path = public
as $$
declare
  job public.audits;
begin
  select * into job
  from public.audits
  where status = 'queued'
    and source = 'hf'
    and hf_repo is not null
  order by created_at asc
  for update skip locked
  limit 1;

  if not found then
    return null;
  end if;

  update public.audits
  set
    status = 'running',
    claimed_at = now(),
    claimed_by = p_runner_id,
    error = null
  where id = job.id
  returning * into job;

  return job;
end;
$$;

revoke all on function public.claim_next_audit(text) from public;
grant execute on function public.claim_next_audit(text) to service_role;
