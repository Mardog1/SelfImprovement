-- IT learning track: placement results (step 1). Applied once the owner connects a Supabase project.
create table if not exists public.it_placement_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  taken_at timestamptz not null default now(),
  seconds int not null,
  answers jsonb not null,           -- { question_id: chosen_index }
  scores jsonb not null,            -- { skill_id: { correct, total, pct } }
  xp int not null
);

alter table public.it_placement_results enable row level security;

create policy "own placement read" on public.it_placement_results
  for select using (auth.uid() = user_id);
create policy "own placement insert" on public.it_placement_results
  for insert with check (auth.uid() = user_id);
