-- Finds the parent an address belongs to, for the "forgot my password" email. Only the site's server may
-- ask: the answer tells whether an address is registered, so it is never passed on to the visitor.
create function public.parent_by_email(address text) returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id from auth.users u join public.profiles p on p.id = u.id
  where u.email = lower(address) and p.role in ('parent', 'admin')
$$;
revoke execute on function public.parent_by_email(text) from public, anon, authenticated;
grant execute on function public.parent_by_email(text) to service_role;
