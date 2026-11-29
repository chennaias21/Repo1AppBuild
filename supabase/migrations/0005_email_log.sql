-- SkillSopan: remember which emails the site has sent, so non-essential ones can be skipped
-- when the daily sending limit is close. Run once in the Supabase SQL editor. Safe to run twice.

create table if not exists public.email_log (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  recipient text not null,
  created_at timestamptz not null default now()
);

create index if not exists email_log_created_idx on public.email_log (created_at);

-- Service role only: no policies, so nothing in the browser can read or write it.
alter table public.email_log enable row level security;
