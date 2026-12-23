-- AI analysis of a mood check-in. Lives on mood_checks, which children cannot read.
alter table public.mood_checks add column analysis text;

-- Only the server (service role) writes the analysis; a child's insert may not carry one.
drop policy "child inserts own mood" on public.mood_checks;
create policy "child inserts own mood" on public.mood_checks for insert to authenticated
  with check (child_id = (select auth.uid()) and (select public.my_role()) = 'child' and analysis is null);
