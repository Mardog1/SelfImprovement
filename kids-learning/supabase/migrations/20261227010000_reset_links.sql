-- Links the owner makes for a parent who forgot their password. Only a hash of the link is kept,
-- one link per parent, and it works once. Only the site's server reads or writes this table.
create table public.reset_links (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null
);
alter table public.reset_links enable row level security;
revoke all on public.reset_links from anon, authenticated;
grant select, insert, update, delete on public.reset_links to service_role;
