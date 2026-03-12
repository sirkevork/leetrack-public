-- Phase 5 DB Addition: coaching_sessions table and RLS policies

create table if not exists coaching_sessions (
  id              uuid primary key default gen_random_uuid(),
  session_id      uuid references sessions(id) on delete cascade,
  user_id         uuid references auth.users(id) on delete cascade not null,
  track_id        uuid references tracks(id) on delete set null,
  audio_url       text not null,
  coaching_result jsonb,
  analysis_result jsonb,
  models_used     text[],
  processing_time_seconds float,
  status          text not null default 'pending'
                  check (status in ('pending','processing','complete','failed')),
  error_message   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists coaching_sessions_session_id_idx on coaching_sessions (session_id);
create index if not exists coaching_sessions_user_id_idx    on coaching_sessions (user_id);

alter table coaching_sessions enable row level security;

-- RLS Policy: Users read own coaching sessions
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'coaching_sessions' and policyname = 'Users read own coaching sessions'
  ) then
    create policy "Users read own coaching sessions"
      on coaching_sessions for select
      using (auth.uid() = user_id);
  end if;
end $$;

-- RLS Policy: Service role full access
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'coaching_sessions' and policyname = 'Service role full access'
  ) then
    create policy "Service role full access"
      on coaching_sessions for all
      using (true) with check (true);
  end if;
end $$;

-- Ensure profiles.tier column exists for quota enforcement
alter table profiles
  add column if not exists tier text not null default 'free'
  check (tier in ('free', 'pro', 'studio'));
