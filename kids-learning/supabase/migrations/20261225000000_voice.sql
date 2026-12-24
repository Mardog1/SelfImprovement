-- The owner's voice clips. Private: with no policy on this bucket only the site's server can
-- read or write it, and the server gives clips to signed-in families only (src/app/api/voice).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice', 'voice', false, 2097152, array['audio/mpeg', 'application/json'])
on conflict (id) do update set public = false;
