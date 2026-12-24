-- Kevin's Health Tracker 2027: complete database setup.
-- Run once, in full, in Supabase > SQL Editor on a NEW project. Safe to re-run.
-- (On an old project with the 2026 tables, first run:
--    drop table if exists daily_logs, habits, push_subscriptions cascade;
--  This permanently deletes the old data.)

create table if not exists profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  settings jsonb not null default '{}'::jsonb
);

create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  category text not null default 'Life',
  sort_order int not null default 0,
  metric text,                                -- steps | water_ml | meditation_min | sleep_hours | protein | training | supplements
  targets jsonb not null default '{}'::jsonb, -- per season, e.g. {"1":2,"2":5}
  start_season int not null default 1,
  is_deleted boolean not null default false,
  every_weeks int,                            -- null = daily; 1 = weekly; 6 = every six weeks
  remind_days int,                            -- remind this many days before it is due
  created_at timestamptz not null default now()
);
alter table habits add column if not exists every_weeks int;
alter table habits add column if not exists remind_days int;

create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  url text not null,
  title text not null,
  published_on date not null,
  read_at timestamptz,
  unique (user_id, url)
);

create table if not exists daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  log_date date not null,
  habit_ids uuid[] not null default '{}',
  mood int check (mood between 1 and 5),
  anxiety int check (anxiety between 1 and 5),
  stress int check (stress between 1 and 5),
  energy int check (energy between 1 and 5),
  sleep_hours numeric check (sleep_hours between 0 and 24),
  sleep_quality int check (sleep_quality between 1 and 5),
  fatigue int check (fatigue between 1 and 5),
  soreness int check (soreness between 1 and 5),
  illness boolean not null default false,
  ulcer_clear boolean,
  ulcer_count int,
  ulcer_pain int check (ulcer_pain between 1 and 5),
  steps int,
  water_ml int,
  meditation_min int,
  supplements text[] not null default '{}',
  tags text[] not null default '{}',
  food_raw text not null default '',
  food_parsed jsonb not null default '[]'::jsonb,
  nutrients jsonb not null default '{}'::jsonb,
  notes text not null default '',
  gratitude text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create table if not exists workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  session_date date not null,
  session_key text not null,
  readiness text not null default 'green',
  sets jsonb not null default '{}'::jsonb,    -- {"exercise id": [reps or seconds per set]}
  effort int check (effort between 1 and 10),
  notes text not null default '',
  unique (user_id, session_date)
);

create table if not exists measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  measured_on date not null,
  metric text not null,
  value numeric not null,
  unique (user_id, measured_on, metric)
);

create table if not exists weekly_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  week_start date not null,
  answers jsonb not null default '[]'::jsonb,
  score int not null default 0,
  reflection text not null default '',
  unique (user_id, week_start)
);

create table if not exists custom_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  nutrients jsonb not null default '{}'::jsonb,
  unique (user_id, name)
);

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subscription jsonb not null,
  notification_time text not null default '09:00',
  time_zone text not null default 'Europe/Dublin',
  last_sent_on date,
  unique (user_id)
);

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists daily_logs_updated on daily_logs;
create trigger daily_logs_updated before update on daily_logs
  for each row execute function set_updated_at();

-- Row Level Security plus explicit API grants (Supabase no longer grants these automatically).
do $$
declare t text;
begin
  foreach t in array array['profiles','habits','daily_logs','workout_sessions','measurements','weekly_checks','custom_foods','push_subscriptions','articles'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role', t);
  end loop;
end $$;
