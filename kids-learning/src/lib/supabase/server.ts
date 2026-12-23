import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** False when the site has no database settings yet: then nobody is signed in and nothing opens. */
export const supabaseReady = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component: the proxy refreshes the session instead.
          }
        },
      },
    },
  );
}

/** Service-role client. Server only: used to create child accounts. */
export function createServiceClient() {
  return createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type Role = "admin" | "parent" | "child";
export type Profile = {
  id: string;
  role: Role;
  display_name: string;
  parent_id: string | null;
  username: string | null;
  grade: 1 | 2 | null;
  avatar: string;
  created_at: string;
};

/** Current user and profile, or null when signed out. */
export async function getMe() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  return { supabase, user, profile };
}

/**
 * For the owner-only part of the site (/margad). Call it in the layout and again in
 * every server action and route handler there: a layout check does not protect those.
 */
export async function requireAdmin(): Promise<Profile> {
  const { profile } = await getMe();
  if (!profile) redirect("/login?next=/margad");
  if (profile.role !== "admin") redirect(profile.role === "child" ? "/kid" : "/parent");
  return profile;
}
