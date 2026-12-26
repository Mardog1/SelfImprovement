-- Families. Anyone may register: the first parent gets a family with its own invite code, and whoever
-- registers with that code joins the same family. The parents of a family share its children.
create table public.families (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{12}$'),
  created_at timestamptz not null default now()
);
alter table public.families enable row level security;
-- No policy and no grant for signed-in users: only the site's server reads the codes.
revoke all on public.families from anon, authenticated;
grant select, insert, update, delete on public.families to service_role;

alter table public.profiles add column family_id uuid references public.families (id);
-- What costs the owner money or is private to the owner's family (the owner's voice, AI, the mood check)
-- is only for trusted profiles. Signed-in users may update display_name, avatar and grade alone.
alter table public.profiles add column trusted boolean not null default false;

-- Everyone registered so far came in with the owner's code. Each parent keeps exactly the children they had.
update public.profiles set trusted = true;
do $$
declare p record; f uuid;
begin
  for p in select id from public.profiles where role <> 'child' loop
    insert into public.families (code)
      values (lpad((('x' || left(replace(gen_random_uuid()::text, '-', ''), 12))::bit(48)::bigint % 1000000000000)::text, 12, '0'))
      returning id into f;
    update public.profiles set family_id = f where id = p.id or parent_id = p.id;
  end loop;
end $$;
alter table public.profiles alter column family_id set not null;
create index profiles_family_idx on public.profiles (family_id);

-- The signed-in parent's family; null for a child, so children see only themselves.
create function public.my_family() returns uuid
language sql stable security definer set search_path = '' as $$
  select family_id from public.profiles where id = (select auth.uid()) and role in ('parent', 'admin')
$$;
revoke execute on function public.my_family() from public, anon;
grant execute on function public.my_family() to authenticated, service_role;

create or replace function public.is_parent_of(child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = child and role = 'child' and family_id = public.my_family())
$$;

drop policy "read own, own children, or all if admin" on public.profiles;
create policy "read own, own family, or all if admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or family_id = (select public.my_family()) or (select public.is_admin()));

drop policy "update own or own children" on public.profiles;
create policy "update own or the family's children" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (role = 'child' and family_id = (select public.my_family())) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (role = 'child' and family_id = (select public.my_family())) or (select public.is_admin()));

drop policy "parent and admin read suggestions" on public.ai_suggestions;
create policy "parents and admin read suggestions" on public.ai_suggestions for select to authenticated
  using ((select public.is_parent_of(child_id)) or (select public.is_admin()));
