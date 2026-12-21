-- StyleSchool initial schema (TRD section 7) and row-level security (TRD section 5.3).
-- Run this in the Supabase SQL editor, or apply it with the Supabase CLI.

create extension if not exists pgcrypto;

-- Tables --------------------------------------------------------------------

create table public.teachers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  "createdAt" timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  "teacherId" uuid not null references public.teachers(id) on delete cascade,
  name text not null,
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  "leaderboardOn" boolean not null default false,
  "createdAt" timestamptz not null default now()
);
create index classes_teacher_idx on public.classes ("teacherId");

create table public.learners (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  "progressCode" text not null unique,
  "classId" uuid references public.classes(id) on delete set null,
  "createdAt" timestamptz not null default now()
);
create index learners_class_idx on public.learners ("classId");

create table public.progress (
  "learnerId" uuid not null references public.learners(id) on delete cascade,
  "lessonId" text not null,
  "completedAt" timestamptz not null default now(),
  score integer check (score between 0 and 4),
  primary key ("learnerId", "lessonId")
);

create table public.practice_results (
  id uuid primary key default gen_random_uuid(),
  "learnerId" uuid not null references public.learners(id) on delete cascade,
  "lessonId" text not null,
  score integer not null check (score between 0 and 4),
  "criteriaMissed" text[] not null default '{}',
  "createdAt" timestamptz not null default now()
);
create index practice_results_learner_idx on public.practice_results ("learnerId");

create table public.xp_events (
  id uuid primary key default gen_random_uuid(),
  "learnerId" uuid not null references public.learners(id) on delete cascade,
  kind text not null,
  "refId" text not null,
  points integer not null,
  "createdAt" timestamptz not null default now(),
  unique ("learnerId", kind, "refId")
);

create table public.badges_earned (
  "learnerId" uuid not null references public.learners(id) on delete cascade,
  "badgeId" text not null,
  "earnedAt" timestamptz not null default now(),
  primary key ("learnerId", "badgeId")
);

create table public.assignments (
  "classId" uuid not null references public.classes(id) on delete cascade,
  "lessonId" text not null,
  "dueAt" timestamptz,
  primary key ("classId", "lessonId")
);

create table public.tryon_cache (
  key text primary key,
  "resultUrl" text not null,
  "expiresAt" timestamptz not null
);

create table public.counters (
  scope text primary key,
  value integer not null default 0,
  "resetAt" timestamptz not null
);

create table public.consent_log (
  id uuid primary key default gen_random_uuid(),
  "learnerId" uuid not null references public.learners(id) on delete cascade,
  "acceptedAt" timestamptz not null default now(),
  version text not null
);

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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_teacher();

-- Row-level security -------------------------------------------------------
-- Teachers use Supabase Auth (role: authenticated). Learners sign in through
-- API routes with a signed session cookie, so learner reads and writes go
-- through the server (service role) and are not exposed to anon or
-- authenticated clients.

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

-- teachers: a teacher reads and updates only their own row.

create policy "teachers read own row"
on public.teachers for select
to authenticated
using (id = auth.uid());

create policy "teachers insert own row"
on public.teachers for insert
to authenticated
with check (id = auth.uid());

create policy "teachers update own row"
on public.teachers for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- classes: a teacher reads and manages only their own classes.

create policy "teachers read own classes"
on public.classes for select
to authenticated
using ("teacherId" = auth.uid());

create policy "teachers insert own classes"
on public.classes for insert
to authenticated
with check ("teacherId" = auth.uid());

create policy "teachers update own classes"
on public.classes for update
to authenticated
using ("teacherId" = auth.uid())
with check ("teacherId" = auth.uid());

create policy "teachers delete own classes"
on public.classes for delete
to authenticated
using ("teacherId" = auth.uid());

-- learners: a teacher reads, updates and removes learners in their own classes.

create policy "teachers read own class learners"
on public.learners for select
to authenticated
using ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

create policy "teachers update own class learners"
on public.learners for update
to authenticated
using ("classId" in (select id from public.classes where "teacherId" = auth.uid()))
with check ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

create policy "teachers delete own class learners"
on public.learners for delete
to authenticated
using ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

-- Learner rows: read only for teachers of the learner's class.

create policy "teachers read own class progress"
on public.progress for select
to authenticated
using (
  "learnerId" in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l."classId"
    where c."teacherId" = auth.uid()
  )
);

create policy "teachers read own class practice results"
on public.practice_results for select
to authenticated
using (
  "learnerId" in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l."classId"
    where c."teacherId" = auth.uid()
  )
);

create policy "teachers read own class xp events"
on public.xp_events for select
to authenticated
using (
  "learnerId" in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l."classId"
    where c."teacherId" = auth.uid()
  )
);

create policy "teachers read own class badges"
on public.badges_earned for select
to authenticated
using (
  "learnerId" in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l."classId"
    where c."teacherId" = auth.uid()
  )
);

create policy "teachers read own class consent log"
on public.consent_log for select
to authenticated
using (
  "learnerId" in (
    select l.id
    from public.learners l
    join public.classes c on c.id = l."classId"
    where c."teacherId" = auth.uid()
  )
);

-- assignments: a teacher manages assignments for their own classes.

create policy "teachers read own class assignments"
on public.assignments for select
to authenticated
using ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

create policy "teachers insert own class assignments"
on public.assignments for insert
to authenticated
with check ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

create policy "teachers update own class assignments"
on public.assignments for update
to authenticated
using ("classId" in (select id from public.classes where "teacherId" = auth.uid()))
with check ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

create policy "teachers delete own class assignments"
on public.assignments for delete
to authenticated
using ("classId" in (select id from public.classes where "teacherId" = auth.uid()));

-- tryon_cache and counters: server (service role) only. RLS is on with no
-- policies, so no client can read or write them.

-- Only authenticated teachers can reach the API roles above.
revoke all on public.teachers, public.classes, public.learners, public.progress,
  public.practice_results, public.xp_events, public.badges_earned,
  public.assignments, public.tryon_cache, public.counters, public.consent_log
  from anon, authenticated;

grant select, insert, update, delete on public.teachers, public.classes,
  public.learners, public.assignments
  to authenticated;
grant select on public.progress, public.practice_results, public.xp_events,
  public.badges_earned, public.consent_log
  to authenticated;
