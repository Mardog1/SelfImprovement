import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { supabaseSecretKey } from "@/lib/supabase/env";
import { createServiceClient } from "@/lib/supabase/server";

// Counts tries in the database (public.tries), because each request may run on a different server.
// Many Mongolian families share one address on a mobile network, so the limits per address are generous.

/** Only a keyed hash is stored, never the email or the address itself. */
const keyOf = (kind: string, value: string) => `${kind}:${createHmac("sha256", supabaseSecretKey()).update(`try:${kind}:${value}`).digest("hex").slice(0, 32)}`;

/** The visitor's address. Vercel sets this header itself, so a visitor cannot make one up. */
const address = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/** False when there were too many tries. If the count itself fails, families are let through. */
async function take(key: string, most: number, minutes: number) {
  const { data, error } = await createServiceClient().rpc("take_try", { k: key, most, minutes });
  if (error) console.error("brake:", error.message);
  return data !== false;
}

export const maySignIn = async (email: string) =>
  (await take(keyOf("in-address", await address()), 20, 10)) && (await take(keyOf("in-email", email), 15, 30));

/** After a right password the email's count starts over. The address keeps its count. */
export const signedIn = async (email: string) => {
  await createServiceClient().from("tries").delete().eq("key", keyOf("in-email", email));
};

/** Reset emails: few per person, and a cap for the day well under what Gmail lets one account send (500). */
export const mayEmail = async (email: string) =>
  (await take(keyOf("mail-address", await address()), 5, 60)) && (await take(keyOf("mail-email", email), 3, 60)) && (await take("mail-day", 200, 1440));

export const maySignUp = async () => take(keyOf("up-address", await address()), 15, 60);
