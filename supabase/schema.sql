-- مدرسة الطريق: قاعدة بيانات الحسابات. Accounts database for Supabase (Postgres 15+).
-- Run once in the SQL editor of a NEW, empty project (see SETUP.md). Running it again is safe: it deletes no data.
-- Idea: the browser key (anon) can do nothing at all; a signed-in user reaches only their own rows, and only the
-- columns named below; plan and dates of payment are written by the server (service_role) only.

begin;

-- The tables use FORCE ROW LEVEL SECURITY. The functions below run as their owner, who needs BYPASSRLS
-- (the "postgres" role of Supabase has it). Stop here with a clear message instead of breaking sign-up later.
do $$ begin
  if not exists (select 1 from pg_catalog.pg_roles where rolname = current_user and (rolsuper or rolbypassrls)) then
    raise exception 'Run this as the postgres role (it needs BYPASSRLS); current role: %', current_user;
  end if;
end $$;

-- ---------- nothing is open by default ----------
revoke create on schema public from public;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

create schema if not exists private;                 -- not exposed by the API
revoke all on schema private from public, anon, authenticated;

-- ---------- tables ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  plan          text        not null default 'free' check (plan in ('free', 'trial', 'paid')),
  trial_ends_at timestamptz,
  paid_until    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
comment on table public.profiles is 'One row per account, made by a trigger. Users read their own row; only service_role writes.';

create table if not exists public.progress (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  section    text        not null check (section in ('lang', 'games', 'drive')),
  data       jsonb       not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 262144),
  generation integer     not null default 0 check (generation between 0 and 1000000),  -- +1 when the user resets a section
  rev        bigint      not null default 1,                                           -- +1 on every change (set by trigger)
  updated_at timestamptz not null default now(),
  primary key (user_id, section)
);
comment on table public.progress is 'Learning progress, one JSON object per user and section (max 256 KB).';

create table if not exists public.consents (
  id         bigint generated always as identity primary key,
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  type       text        not null check (type in ('terms', 'analytics')),
  version    text        not null check (version ~ '^\d{4}-\d{2}-\d{2}$'),
  granted    boolean     not null,
  created_at timestamptz not null default now(),
  check (type <> 'terms' or granted)
);
create index if not exists consents_latest on public.consents (user_id, type, id desc);
comment on table public.consents is 'History of choices: rows are added, never changed. The newest row per type counts.';

create table if not exists public.analytics_events (
  id      bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name    text not null check (name in ('app_open', 'section_switch', 'lesson_start', 'lesson_done', 'test_start', 'test_done', 'exam_start', 'exam_done')),
  day     date not null default current_date
);
create index if not exists analytics_user_day on public.analytics_events (user_id, day);
comment on table public.analytics_events is 'Name and day only: no text, address, device or exact time. Same list of names as brand/consent.js.';

-- ---------- trigger functions (private, fixed empty search_path) ----------
create or replace function private.new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

create or replace function private.touch_profile() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := pg_catalog.now(); return new; end $$;

create or replace function private.touch_progress() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.generation < old.generation then
    raise exception 'generation cannot go back' using errcode = '23514';
  end if;
  new.rev := old.rev + 1;
  new.updated_at := pg_catalog.now();
  return new;
end $$;

-- ceilings, so that one account cannot fill the database
create or replace function private.cap_consents() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select pg_catalog.count(*) from public.consents c where c.user_id = new.user_id) >= 200 then
    raise exception 'too many consent changes' using errcode = '54000';
  end if;
  return new;
end $$;

create or replace function private.cap_events() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select pg_catalog.count(*) from public.analytics_events e where e.user_id = new.user_id and e.day = new.day) >= 300 then
    raise exception 'too many events today' using errcode = '54000';
  end if;
  return new;
end $$;

-- withdrawing the analytics consent also deletes the events collected so far
create or replace function private.drop_events() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.analytics_events e where e.user_id = new.user_id;
  return null;
end $$;

revoke all on all functions in schema private from public, anon, authenticated;

create or replace trigger taalam_new_user after insert on auth.users for each row execute function private.new_user();
drop trigger if exists touch on public.profiles;
create trigger touch before update on public.profiles for each row execute function private.touch_profile();
drop trigger if exists touch on public.progress;
create trigger touch before update on public.progress for each row execute function private.touch_progress();
drop trigger if exists cap on public.consents;
create trigger cap before insert on public.consents for each row execute function private.cap_consents();
drop trigger if exists withdrawn on public.consents;
create trigger withdrawn after insert on public.consents for each row when (new.type = 'analytics' and not new.granted) execute function private.drop_events();
drop trigger if exists cap on public.analytics_events;
create trigger cap before insert on public.analytics_events for each row execute function private.cap_events();

-- accounts that existed before this file was run
insert into public.profiles (id) select u.id from auth.users u on conflict (id) do nothing;

-- ---------- row-level security ----------
alter table public.profiles         enable row level security;
alter table public.profiles         force  row level security;
alter table public.progress         enable row level security;
alter table public.progress         force  row level security;
alter table public.consents         enable row level security;
alter table public.consents         force  row level security;
alter table public.analytics_events enable row level security;
alter table public.analytics_events force  row level security;

drop policy if exists own_read on public.profiles;
create policy own_read on public.profiles for select to authenticated using (id = (select auth.uid()));

drop policy if exists own_read on public.progress;
create policy own_read on public.progress for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists own_add on public.progress;
create policy own_add on public.progress for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists own_change on public.progress;
create policy own_change on public.progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists own_read on public.consents;
create policy own_read on public.consents for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists own_add on public.consents;
create policy own_add on public.consents for insert to authenticated with check (user_id = (select auth.uid()));

-- the newest analytics choice must be "yes"
drop policy if exists own_add_with_consent on public.analytics_events;
create policy own_add_with_consent on public.analytics_events for insert to authenticated with check (
  user_id = (select auth.uid())
  and coalesce((select c.granted from public.consents c
                where c.user_id = (select auth.uid()) and c.type = 'analytics'
                order by c.id desc limit 1), false)
);

-- ---------- rights: first take everything away, then give the minimum ----------
revoke all on public.profiles, public.progress, public.consents, public.analytics_events from public, anon, authenticated, service_role;

grant select on public.profiles to authenticated;
grant select on public.progress to authenticated;
grant insert (user_id, section, data, generation) on public.progress to authenticated;
grant update (data, generation) on public.progress to authenticated;
grant select on public.consents to authenticated;
grant insert (user_id, type, version, granted) on public.consents to authenticated;      -- the time comes from the server
grant insert (user_id, name) on public.analytics_events to authenticated;                -- no select, no day

grant select, insert, update on public.profiles to service_role;                         -- later: the payment webhook
grant select on public.consents, public.analytics_events to service_role;

-- ---------- functions a signed-in user may call ----------
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from auth.users u where u.id = me;          -- every table above follows by "on delete cascade"
end $$;

create or replace function public.export_my_data() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'account',  (select pg_catalog.jsonb_build_object('email', u.email, 'created_at', u.created_at) from auth.users u where u.id = me),
    'profile',  (select pg_catalog.to_jsonb(p) from public.profiles p where p.id = me),
    'progress', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(g) - 'user_id'), '[]'::jsonb) from public.progress g where g.user_id = me),
    'consents', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(c) - 'user_id' order by c.id), '[]'::jsonb) from public.consents c where c.user_id = me),
    'events',   (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('name', e.name, 'day', e.day) order by e.id), '[]'::jsonb) from public.analytics_events e where e.user_id = me));
end $$;

revoke all on function public.delete_my_account(), public.export_my_data() from public, anon, authenticated, service_role;
grant execute on function public.delete_my_account(), public.export_my_data() to authenticated;

commit;
