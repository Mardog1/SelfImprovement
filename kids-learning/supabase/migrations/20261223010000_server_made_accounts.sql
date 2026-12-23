-- Only the site's server makes profiles, after it checks the family code. Someone who signs up
-- by calling Supabase directly gets no profile, and without a profile nothing opens:
-- no role, no children, no pages. (There is no insert policy on profiles.)
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
