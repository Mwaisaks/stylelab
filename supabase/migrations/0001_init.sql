-- StyleSchool initial schema (TRD section 7) and row-level security (TRD section 5.3).
-- Run this in the Supabase SQL editor.
--
-- This file replaces the first draft schema (camelCase columns), so it drops
-- those tables first. No photos are stored in any table.
--
-- Design rule: learners are NOT Supabase Auth users. Every learner request
-- goes through a server route that checks a signed session cookie and uses the
-- service role. Teachers ARE Supabase Auth users. RLS protects teacher access;
-- learner tables get no public policies.

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_teacher() cascade;
drop table if exists
  public.consent_log,
  public.counters,
  public.tryon_cache,
  public.assignments,
  public.badges_earned,
  public.xp_events,
  public.practice_results,
  public.progress,
  public.learners,
  public.classes,
  public.teachers
cascade;

create extension if not exists pgcrypto;

-- Random codes --------------------------------------------------------------
-- Alphabet skips look-alike characters: no 0/O and no 1/I.

create or replace function public.random_code(len integer)
returns text
language plpgsql
volatile
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i integer;
begin
  if len is null or len < 1 then
    raise exception 'len must be positive';
  end if;
  for i in 1..len loop
    result := result || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
  end loop;
  return result;
end;
$$;

-- Tables --------------------------------------------------------------------

create table public.teachers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  name text not null,
  code text not null unique default public.random_code(6),
  leaderboard_on boolean not null default false,
  created_at timestamptz not null default now()
);
create index classes_teacher_id_idx on public.classes (teacher_id);

create table public.learners (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  progress_code text not null unique default public.random_code(8),
  class_id uuid references public.classes(id) on delete set null,
  created_at timestamptz not null default now()
);
create index learners_class_id_idx on public.learners (class_id);

create table public.progress (
  learner_id uuid not null references public.learners(id) on delete cascade,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  score integer check (score between 0 and 4),
  primary key (learner_id, lesson_id)
);

create table public.practice_results (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  lesson_id text not null,
  score integer not null check (score between 0 and 4),
  criteria_missed text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index practice_results_learner_id_idx on public.practice_results (learner_id);

create table public.xp_events (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  kind text not null,
  ref_id text not null,
  points integer not null,
  created_at timestamptz not null default now(),
  unique (learner_id, kind, ref_id)
);
create index xp_events_learner_id_idx on public.xp_events (learner_id);

create table public.badges_earned (
  learner_id uuid not null references public.learners(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (learner_id, badge_id)
);

create table public.assignments (
  class_id uuid not null references public.classes(id) on delete cascade,
  lesson_id text not null,
  due_at timestamptz,
  primary key (class_id, lesson_id)
);

create table public.tryon_cache (
  key text primary key,
  result_url text not null,
  expires_at timestamptz not null
);

create table public.counters (
  scope text primary key,
  value integer not null default 0,
  reset_at timestamptz not null
);

create table public.consent_log (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  accepted_at timestamptz not null default now(),
  version text not null
);
create index consent_log_learner_id_idx on public.consent_log (learner_id);

-- Teacher profile row for each Supabase Auth user --------------------------

create or replace function public.handle_new_teacher()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.teachers (id, name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'name', ''),
      nullif(new.raw_user_meta_data->>'full_name', ''),
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_teacher();

-- Row-level security -------------------------------------------------------

alter table public.teachers enable row level security;
alter table public.classes enable row level security;
alter table public.learners enable row level security;
alter table public.progress enable row level security;
alter table public.practice_results enable row level security;
alter table public.xp_events enable row level security;
alter table public.badges_earned enable row level security;
alter table public.assignments enable row level security;
alter table public.tryon_cache enable row level security;
alter table public.counters enable row level security;
alter table public.consent_log enable row level security;

-- teachers: a teacher reads and updates only their own row. Rows are created
-- by the auth trigger above.

create policy "teachers read own row"
on public.teachers for select
to authenticated
using (id = auth.uid());

create policy "teachers update own row"
on public.teachers for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- classes: a teacher reads and updates only their own classes (and can create
-- one under their own id).

create policy "teachers read own classes"
on public.classes for select
to authenticated
using (teacher_id = auth.uid());

create policy "teachers insert own classes"
on public.classes for insert
to authenticated
with check (teacher_id = auth.uid());

create policy "teachers update own classes"
on public.classes for update
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

-- learners: a teacher reads only learners in their own classes.

create policy "teachers read own class learners"
on public.learners for select
to authenticated
using (class_id in (select id from public.classes where teacher_id = auth.uid()));

-- progress, practice_results, xp_events, badges_earned: a teacher reads only
-- rows for learners in their own classes.

create policy "teachers read own class progress"
on public.progress for select
to authenticated
using (
  learner_id in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l.class_id
    where c.teacher_id = auth.uid()
  )
);

create policy "teachers read own class practice results"
on public.practice_results for select
to authenticated
using (
  learner_id in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l.class_id
    where c.teacher_id = auth.uid()
  )
);

create policy "teachers read own class xp events"
on public.xp_events for select
to authenticated
using (
  learner_id in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l.class_id
    where c.teacher_id = auth.uid()
  )
);

create policy "teachers read own class badges"
on public.badges_earned for select
to authenticated
using (
  learner_id in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l.class_id
    where c.teacher_id = auth.uid()
  )
);

-- assignments, tryon_cache, counters, consent_log: service role only. RLS is
-- on with no policies, so no client can read or write them.

-- Anonymous users read and write nothing. Authenticated teachers get only the
-- table rights their policies need.

revoke all on public.teachers, public.classes, public.learners, public.progress,
  public.practice_results, public.xp_events, public.badges_earned,
  public.assignments, public.tryon_cache, public.counters, public.consent_log
  from anon, authenticated;

grant select, insert, update on public.teachers, public.classes to authenticated;
grant select on public.learners, public.progress, public.practice_results,
  public.xp_events, public.badges_earned
  to authenticated;
