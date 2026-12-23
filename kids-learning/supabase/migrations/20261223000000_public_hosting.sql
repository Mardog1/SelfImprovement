-- Hosted projects may not open new tables to the API by themselves, so say exactly who gets what.
-- Row level security still decides which rows each person sees.
revoke all on public.profiles, public.game_results, public.mood_checks, public.ai_suggestions from anon, authenticated;
grant select on public.profiles, public.game_results, public.mood_checks, public.ai_suggestions to authenticated;
grant update (display_name, avatar, grade) on public.profiles to authenticated;
grant insert on public.game_results, public.mood_checks, public.ai_suggestions to authenticated;
grant select, insert, update, delete on public.profiles, public.game_results, public.mood_checks, public.ai_suggestions to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- The helper functions are for the policies of signed-in users only.
revoke execute on function public.my_role(), public.is_admin(), public.is_parent_of(uuid), public.handle_new_user() from public, anon, authenticated;
grant execute on function public.my_role(), public.is_admin(), public.is_parent_of(uuid) to authenticated, service_role;
