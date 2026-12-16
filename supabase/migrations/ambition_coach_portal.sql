-- Ambition Coach portal, phase 1 (specs/ambition-coach-portal.md).
--
-- The coach program now runs on the website (Remi, Dec 15 2026): coaches and
-- students sign in at ambitionangels.org/coach/signin, see their calls, the
-- script or prep for each, and the student's Ambition Plan. Staff run it at
-- ambitionangels.org/admin/coach. Sign-ups still go to BloomOS too, so the
-- coach stays on the people list for Comms.
--
-- ac_people      one row per coach or student. Status is set by staff; only
--                ready, matched and done may sign in. The onboarding columns
--                are staff-set dates; a coach can't be matched until the
--                screen and the background check are recorded.
-- ac_matches     one coach + one student, holds the plan.
-- ac_calls       the four calls of a match (n = 1..4). meet_url is a Google
--                Meet room on the Ambition Angels coaching account, set by
--                staff in phase 1 and created automatically in phase 4.
-- ac_login_codes six-digit sign-in codes, stored as an HMAC, 10 minutes,
--                five tries.
-- ac_logins      signed-in browsers: the sha256 of an opaque cookie token.
--                Revoked by staff or by sign-out.
--
-- Service role only, like every website table: RLS on, no policies, no grants.
-- Apply by hand in the Supabase SQL editor (website project).

create table if not exists public.ac_people (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('coach', 'student')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  field text not null,
  role text,
  company text,
  linkedin text,
  age int check (age is null or age between 13 and 99),
  school text,
  program text,
  goal text,
  timing text,
  referral text,
  note text,
  staff_note text,
  status text not null default 'new'
    check (status in ('new', 'talked', 'ready', 'matched', 'done', 'not_now', 'paused')),
  screened_at date,
  background_cleared_at date,
  background_vendor text,
  conduct_signed_at date,
  trained_at date,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists ac_people_kind_email_idx on public.ac_people (kind, lower(email));
create index if not exists ac_people_created_idx on public.ac_people (created_at desc);

create table if not exists public.ac_matches (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.ac_people(id) on delete cascade,
  student_id uuid not null references public.ac_people(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'done', 'ended')),
  plan jsonb not null default '{}'::jsonb,
  plan_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ac_matches_coach_idx on public.ac_matches (coach_id);
create index if not exists ac_matches_student_idx on public.ac_matches (student_id);

create table if not exists public.ac_calls (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.ac_matches(id) on delete cascade,
  n int not null check (n between 1 and 4),
  scheduled_at timestamptz,
  meet_url text check (meet_url is null or meet_url ~ '^https://meet\.google\.com/[a-z0-9-]+$'),
  done_at timestamptz,
  verdict text check (verdict is null or verdict in ('yes', 'adjacent', 'not_it')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (match_id, n)
);

create index if not exists ac_calls_scheduled_idx on public.ac_calls (scheduled_at);

create table if not exists public.ac_login_codes (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.ac_people(id) on delete cascade,
  code_hash text not null,
  attempts int not null default 0,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists ac_login_codes_person_idx on public.ac_login_codes (person_id, created_at desc);

create table if not exists public.ac_logins (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.ac_people(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists ac_logins_person_idx on public.ac_logins (person_id);

create or replace function public.ac_set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists ac_people_updated on public.ac_people;
create trigger ac_people_updated before update on public.ac_people
  for each row execute function public.ac_set_updated_at();
drop trigger if exists ac_matches_updated on public.ac_matches;
create trigger ac_matches_updated before update on public.ac_matches
  for each row execute function public.ac_set_updated_at();
drop trigger if exists ac_calls_updated on public.ac_calls;
create trigger ac_calls_updated before update on public.ac_calls
  for each row execute function public.ac_set_updated_at();

do $$
declare t text;
begin
  foreach t in array array['ac_people', 'ac_matches', 'ac_calls', 'ac_login_codes', 'ac_logins'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
