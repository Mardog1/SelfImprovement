-- Kids learning site: roles (admin / parent / child), progress, mood checks, AI suggestions.

create type public.user_role as enum ('admin', 'parent', 'child');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'parent',
  display_name text not null default '',
  -- children only
  parent_id uuid references public.profiles (id) on delete cascade,
  username text unique,
  grade smallint check (grade in (1, 2)),
  avatar text not null default '🐻',
  created_at timestamptz not null default now(),
  constraint child_has_parent check (role <> 'child' or parent_id is not null)
);

create index profiles_parent_idx on public.profiles (parent_id);

-- Every new auth user starts as a parent. Children are created by the server
-- (service role), which then switches the row to role = 'child'. Nobody can
-- choose their own role at sign-up; admin is granted by SQL (see README).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role helpers (security definer so policies don't recurse into profiles RLS).
create function public.my_role() returns public.user_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
$$;

create function public.is_parent_of(child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = child and parent_id = (select auth.uid()))
$$;

alter table public.profiles enable row level security;

create policy "read own, own children, or all if admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or parent_id = (select auth.uid()) or (select public.is_admin()));

-- Users may only edit harmless columns of their own row; parents may edit their children's.
create policy "update own or own children" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or parent_id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or parent_id = (select auth.uid()) or (select public.is_admin()));

revoke update on public.profiles from authenticated, anon;
grant update (display_name, avatar, grade) on public.profiles to authenticated;

-- ---------- Game results (lesson games and quizzes) ----------
create table public.game_results (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null,
  subject text not null,
  grade smallint not null,
  kind text not null check (kind in ('lesson', 'quiz')),
  score int not null check (score >= 0),
  total int not null check (total > 0),
  duration_sec int not null default 0,
  mistakes jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index game_results_child_idx on public.game_results (child_id, created_at desc);

alter table public.game_results enable row level security;

create policy "child inserts own results" on public.game_results for insert to authenticated
  with check (child_id = (select auth.uid()) and (select public.my_role()) = 'child');

create policy "child, parent, admin read results" on public.game_results for select to authenticated
  using (child_id = (select auth.uid()) or (select public.is_parent_of(child_id)) or (select public.is_admin()));

-- ---------- Mood check-ins ----------
create table public.mood_checks (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null,
  summary jsonb not null,
  created_at timestamptz not null default now()
);
create index mood_checks_child_idx on public.mood_checks (child_id, created_at desc);

alter table public.mood_checks enable row level security;

create policy "child inserts own mood" on public.mood_checks for insert to authenticated
  with check (child_id = (select auth.uid()) and (select public.my_role()) = 'child');

-- The child plays the game but the results live in the parent corner only.
create policy "parent and admin read mood" on public.mood_checks for select to authenticated
  using ((select public.is_parent_of(child_id)) or (select public.is_admin()));

-- ---------- AI suggestions for parents ----------
create table public.ai_suggestions (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid not null references public.profiles (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);
create index ai_suggestions_child_idx on public.ai_suggestions (child_id, created_at desc);

alter table public.ai_suggestions enable row level security;

create policy "parent inserts for own child" on public.ai_suggestions for insert to authenticated
  with check (parent_id = (select auth.uid()) and (select public.is_parent_of(child_id)));

create policy "parent and admin read suggestions" on public.ai_suggestions for select to authenticated
  using (parent_id = (select auth.uid()) or (select public.is_admin()));
