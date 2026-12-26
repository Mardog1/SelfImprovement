-- The site is open to strangers now. These limits keep one visitor from guessing passwords, locking
-- everyone else out, or filling the small free database.

-- ---------- Brakes on signing in and registering ----------
-- Supabase counts attempts per address, but every sign-in reaches it from the site's server, so it sees
-- all families as one visitor. The site counts for itself. Keys are keyed hashes: no email or address is stored.
create table public.tries (
  key text not null,
  at timestamptz not null default now()
);
create index tries_key_idx on public.tries (key, at);
create index tries_at_idx on public.tries (at);
alter table public.tries enable row level security;
revoke all on public.tries from anon, authenticated;
grant select, insert, delete on public.tries to service_role;

-- Counts one more try. False when there were already `most` of them within the last `minutes`.
create function public.take_try(k text, most int, minutes int) returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  -- One at a time per key, so a burst cannot slip past the count.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(k, 0));
  delete from public.tries where at < now() - interval '1 day';
  if (select count(*) from public.tries where key = k and at > now() - pg_catalog.make_interval(mins => minutes)) >= most then
    return false;
  end if;
  insert into public.tries (key) values (k);
  return true;
end $$;
revoke execute on function public.take_try(text, int, int) from public, anon, authenticated;
grant execute on function public.take_try(text, int, int) to service_role;

-- ---------- How much one account may store ----------
-- "not valid": checked for every new or changed row, without failing on rows that are already there.
alter table public.game_results
  add constraint game_results_size check (
    length(lesson_id) <= 80 and length(subject) <= 40 and grade in (1, 2)
    and score <= total and total <= 1000 and duration_sec between 0 and 86400
    and jsonb_typeof(mistakes) = 'array' and octet_length(mistakes::text) <= 40000
  ) not valid;
alter table public.mood_checks
  add constraint mood_checks_size check (octet_length(answers::text) <= 8000 and octet_length(summary::text) <= 8000) not valid;
alter table public.ai_suggestions
  add constraint ai_suggestions_size check (length(content) <= 40000) not valid;
alter table public.profiles
  add constraint profiles_size check (length(display_name) <= 100 and length(avatar) <= 32) not valid;

-- Far more games than a child can play in a day.
create function public.limit_game_results() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if (select count(*) from public.game_results where child_id = new.child_id and created_at > now() - interval '1 day') >= 500 then
    raise exception 'too many results today';
  end if;
  return new;
end $$;
revoke execute on function public.limit_game_results() from public, anon, authenticated;
create trigger limit_game_results before insert on public.game_results
  for each row execute function public.limit_game_results();

-- The mood check and AI suggestions are for the owner's family. The pages already say so; now the database does too.
drop policy "child inserts own mood" on public.mood_checks;
create policy "trusted child inserts own mood" on public.mood_checks for insert to authenticated
  with check (child_id = (select auth.uid()) and analysis is null
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'child' and p.trusted));
drop policy "parent inserts for own child" on public.ai_suggestions;
create policy "trusted parent inserts for own child" on public.ai_suggestions for insert to authenticated
  with check (parent_id = (select auth.uid()) and (select public.is_parent_of(child_id))
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.trusted));
