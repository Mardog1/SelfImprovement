// The Vercel–Supabase connection fills in the newer names (publishable / secret key),
// `supabase start` prints the older ones (anon / service role). Either works.
// NEXT_PUBLIC_ values are fixed at build time, so they must be written out in full here.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLIC_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
/** Server only: undefined in the browser. */
export const supabaseSecretKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";

/** False when the site has no database settings yet: then nobody is signed in and nothing opens. */
export const supabaseReady = () => Boolean(SUPABASE_URL && SUPABASE_PUBLIC_KEY && supabaseSecretKey());
