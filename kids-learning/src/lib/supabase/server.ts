import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL, supabaseReady, supabaseSecretKey } from "./env";

export { supabaseReady };

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY,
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
  return createAdminClient(SUPABASE_URL, supabaseSecretKey(), {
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
  family_id: string;
  /** The owner's family: may use the owner's voice, AI and the mood check. */
  trusted: boolean;
  created_at: string;
};

/** Current user and profile, or null when signed out. The layout and the page share one lookup per request. */
export const getMe = cache(async () => {
  const supabase = await createClient();
  const { data: token } = await supabase.auth.getClaims();
  if (!token) return { supabase, user: null, profile: null };
  const user = { id: token.claims.sub };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  return { supabase, user, profile };
});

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
