import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { supabaseReady, supabaseSecretKey } from "@/lib/supabase/env";
import { createServiceClient } from "@/lib/supabase/server";

// Children have no password: they tap their picture. That is only safe on a device
// where a parent has signed in, so a parent's sign-in leaves a signed cookie there.
// Without it the site shows no names and lets no child in.

const NAME = "family";
const YEAR = 60 * 60 * 24 * 365;

const sign = (id: string) => createHmac("sha256", supabaseSecretKey()).update(`family-device:${id}`).digest("hex");
const same = (a: string, b: string) => {
  const x = createHmac("sha256", "cmp").update(a).digest(), y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
};

/** Compares a typed family code with FAMILY_CODE without leaking its length or prefix. */
export function familyCodeOk(typed: string) {
  const code = process.env.FAMILY_CODE;
  // On your own computer the code is optional. On a public site no code means no sign-up.
  if (!code) return process.env.NODE_ENV !== "production";
  return code.length >= 12 && same(typed.trim(), code);
}

export async function trustDevice(parentId: string) {
  (await cookies()).set(NAME, `${parentId}.${sign(parentId)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: YEAR,
  });
}

export async function forgetDevice() {
  (await cookies()).delete(NAME);
}

/** The parent whose device this is, or null. */
async function deviceParent() {
  if (!supabaseReady()) return null;
  const [id, mac] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  if (!id || !mac || !same(mac, sign(id))) return null;
  const { data } = await createServiceClient().from("profiles").select("id, role").eq("id", id).in("role", ["parent", "admin"]).maybeSingle();
  return data;
}

export const deviceTrusted = async () => Boolean(await deviceParent());

/** The sign-in email of a child who may enter on this device, or null. Same rule as deviceKids, in one round trip. */
export async function deviceKidEmail(childId: string) {
  const admin = createServiceClient();
  const [parent, { data: child }, { data: account }] = await Promise.all([
    deviceParent(),
    admin.from("profiles").select("parent_id").eq("id", childId).eq("role", "child").maybeSingle(),
    admin.auth.admin.getUserById(childId),
  ]);
  if (!parent || !child || (parent.role !== "admin" && child.parent_id !== parent.id)) return null;
  return account.user?.email ?? null;
}

/** Children who may enter on this device, or null when no parent has signed in here. */
export async function deviceKids() {
  const parent = await deviceParent();
  if (!parent) return null;
  let q = createServiceClient().from("profiles").select("id, display_name, avatar, grade").eq("role", "child");
  if (parent.role !== "admin") q = q.eq("parent_id", parent.id);
  const { data } = await q.order("created_at");
  return data ?? [];
}
