import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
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

/** Compares a typed code with FAMILY_CODE, which makes the site's first account the owner's, without leaking its length or prefix. */
export function familyCodeOk(typed: string) {
  const code = process.env.FAMILY_CODE;
  // On your own computer the code is optional. On a public site no code means no sign-up.
  if (!code) return process.env.NODE_ENV !== "production";
  return code.length >= 12 && same(typed.trim(), code);
}

// ---- families: every family has its own invite code ----

const MOST_PARENTS = 4;

/** Twelve digits: easy to read out on the phone and to type on any keyboard, too many to guess. */
export const newCode = () => Array.from({ length: 12 }, () => randomInt(10)).join("");

export async function newFamily(): Promise<{ id: string; trusted: boolean } | null> {
  const { data } = await createServiceClient().from("families").insert({ code: newCode() }).select("id").single();
  return data && { id: data.id, trusted: false };
}

/** The family a typed invite code belongs to. A family that already has four parents takes no more. */
export async function familyByCode(typed: string): Promise<{ id: string; trusted: boolean } | null> {
  const code = typed.replace(/[\s-]/g, "");
  if (!/^\d{12}$/.test(code)) return null;
  const db = createServiceClient();
  const { data: family } = await db.from("families").select("id").eq("code", code).maybeSingle();
  if (!family) return null;
  const { data: parents } = await db.from("profiles").select("trusted").eq("family_id", family.id).in("role", ["parent", "admin"]);
  if (!parents?.length || parents.length >= MOST_PARENTS) return null;
  return { id: family.id, trusted: parents.some((p) => p.trusted) };
}

export async function familyCode(familyId: string) {
  const { data } = await createServiceClient().from("families").select("code").eq("id", familyId).maybeSingle();
  return data?.code as string | undefined;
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
  const { data } = await createServiceClient().from("profiles").select("id, role, family_id").eq("id", id).in("role", ["parent", "admin"]).maybeSingle();
  return data;
}

export const deviceTrusted = async () => Boolean(await deviceParent());

/** The sign-in email of a child who may enter on this device, or null. Same rule as deviceKids, in one round trip. */
export async function deviceKidEmail(childId: string) {
  const admin = createServiceClient();
  const [parent, { data: child }, { data: account }] = await Promise.all([
    deviceParent(),
    admin.from("profiles").select("family_id, trusted").eq("id", childId).eq("role", "child").maybeSingle(),
    admin.auth.admin.getUserById(childId),
  ]);
  if (!parent || !child || (parent.role === "admin" ? !child.trusted : child.family_id !== parent.family_id)) return null;
  return account.user?.email ?? null;
}

/** Children who may enter on this device, or null when no parent has signed in here. */
export async function deviceKids() {
  const parent = await deviceParent();
  if (!parent) return null;
  let q = createServiceClient().from("profiles").select("id, display_name, avatar, grade").eq("role", "child");
  // The owner's devices show the owner's family, never children of other families.
  q = parent.role === "admin" ? q.eq("trusted", true) : q.eq("family_id", parent.family_id);
  const { data } = await q.order("created_at");
  return data ?? [];
}
