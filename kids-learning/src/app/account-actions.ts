"use server";

import { createHash, randomBytes } from "node:crypto";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { mayEmail, maySignIn, signedIn } from "@/lib/brake";
import { forgetDevice } from "@/lib/family";
import { mailReady, sendMail } from "@/lib/mail";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { createClient, createServiceClient, getMe } from "@/lib/supabase/server";

// Forgotten passwords, and families deleting what the site keeps about them.

type State = { ok?: string; error?: string } | null;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const TOKEN = /^[\w-]{43}$/;
const LINK_HOURS = 24;
const EMAIL_LINK_HOURS = 1;
// Written out, never taken from the request: a forged address must not end up in someone's email.
const SITE = process.env.SITE_URL || "https://it-learning-eta.vercel.app";
const TOO_MANY = "Хэт олон удаа оролдлоо. Хагас цагийн дараа дахин оролдоно уу.";
const FAILED = "Устгаж чадсангүй. Дахин оролдоно уу.";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** A new link for this parent, in place of any older one; null if it could not be stored. */
async function newLink(parentId: string, hours: number) {
  const token = randomBytes(32).toString("base64url");
  const { error } = await createServiceClient().from("reset_links").upsert({ user_id: parentId, token_hash: hash(token), expires_at: new Date(Date.now() + hours * 36e5).toISOString() });
  return error ? null : `/reset?t=${token}`;
}

/** The owner makes a link for a parent who forgot their password, and sends it to them. A newer link replaces an older one. */
export async function makeResetLink(parentId: string): Promise<{ path: string } | { error: string }> {
  const { profile } = await getMe();
  if (profile?.role !== "admin" || typeof parentId !== "string" || !UUID.test(parentId)) return { error: "Эрх хүрэхгүй байна." };
  const db = createServiceClient();
  const { data: parent } = await db.from("profiles").select("id").eq("id", parentId).eq("role", "parent").maybeSingle();
  if (!parent) return { error: "Эцэг эх олдсонгүй." };
  const path = await newLink(parentId, LINK_HOURS);
  return path ? { path } : { error: "Линк үүсгэж чадсангүй. Дахин оролдоно уу." };
}

/** Emails a link to a parent. The answer is the same whether or not the address is registered. */
export async function emailResetLink(_: State, form: FormData): Promise<State> {
  if (!mailReady()) return { error: "Одоогоор имэйл илгээх боломжгүй байна." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Имэйл хаягаа шалгана уу." };
  if (!(await mayEmail(email))) return { error: "Хэт олон удаа оролдлоо. Нэг цагийн дараа дахин оролдоно уу." };
  // After the answer, so that its speed does not tell either.
  after(async () => {
    try {
      const { data: parentId, error } = await createServiceClient().rpc("parent_by_email", { address: email });
      if (error) throw new Error(error.message);
      const path = parentId && (await newLink(parentId, EMAIL_LINK_HOURS));
      if (path) await sendMail(email, "Шинэ нууц үг тавих линк", `Сайн байна уу?\n\nШинэ нууц үг тавихын тулд энэ линкийг нээнэ үү. Нэг цаг, нэг удаа ажиллана:\n${SITE}${path}\n\nТа хүсээгүй бол энэ имэйлийг тоох хэрэггүй. Нууц үг тань хэвээр байна.\n\nТоглоод сурцгаая`);
    } catch (e) {
      console.error("reset email:", e instanceof Error ? e.message : e);
    }
  });
  return { ok: "Энэ имэйл бүртгэлтэй бол линк удахгүй очно. Ирэхгүй бол спам хавтсаа шалгаарай." };
}

/** A parent opens the link and chooses a new password. */
export async function resetPassword(token: string, _: State, form: FormData): Promise<State> {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "Нууц үг 8-аас дээш тэмдэгттэй байх ёстой." };
  if (password !== String(form.get("password2") ?? "")) return { error: "Хоёр нууц үг таарахгүй байна. Дахин бичнэ үү." };
  const old = { error: "Линкний хугацаа дууссан эсвэл ашиглагдсан байна. Шинэ линк аваарай." };
  if (typeof token !== "string" || !TOKEN.test(token)) return old;
  const db = createServiceClient();
  // Taking the row away first means two people cannot use the same link.
  const { data: link } = await db.from("reset_links").delete().eq("token_hash", hash(token)).gt("expires_at", new Date().toISOString()).select().maybeSingle();
  if (!link) return old;
  const { error } = await db.auth.admin.updateUserById(link.user_id, { password });
  if (error) {
    await db.from("reset_links").upsert(link); // the link still works for another try
    return { error: "Нууц үг солигдсонгүй. Өөр нууц үг бичээд дахин оролдоно уу." };
  }
  redirect("/login?reset=1");
}

/** A parent deletes a child with every result. Only a child of their own family, the owner included. */
export async function deleteChild(childId: string, _: State, form: FormData): Promise<State> {
  const { profile } = await getMe();
  if (!profile || (profile.role !== "parent" && profile.role !== "admin") || typeof childId !== "string" || !UUID.test(childId)) return { error: "Эрх хүрэхгүй байна." };
  const db = createServiceClient();
  const { data: child } = await db.from("profiles").select("id, display_name").eq("id", childId).eq("role", "child").eq("family_id", profile.family_id).maybeSingle();
  if (!child) return { error: "Хүүхэд олдсонгүй." };
  if (String(form.get("name") ?? "").trim().toLowerCase() !== child.display_name.trim().toLowerCase()) return { error: "Нэр таарахгүй байна." };
  // The profile, results, mood checks and suggestions go with the account.
  const { error } = await db.auth.admin.deleteUser(child.id);
  if (error) return { error: FAILED };
  revalidatePath("/parent", "layout");
  redirect("/parent");
}

/** A parent deletes their account. The family's last parent takes the children and all results with them. */
export async function deleteAccount(_: State, form: FormData): Promise<State> {
  const { profile } = await getMe();
  // Without an owner the site would be open for someone else to claim.
  if (profile?.role !== "parent") return { error: "Энэ бүртгэлийг эндээс устгах боломжгүй." };
  const db = createServiceClient();
  const { data: account } = await db.auth.admin.getUserById(profile.id);
  const email = account.user?.email;
  if (!email) return { error: FAILED };
  if (!(await maySignIn(email))) return { error: TOO_MANY };
  const check = createPlainClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: wrong } = await check.auth.signInWithPassword({ email, password: String(form.get("password") ?? "") });
  if (wrong) return { error: wrong.status === 429 ? TOO_MANY : "Нууц үг буруу байна." };
  await signedIn(email);

  const { data: family, error: readErr } = await db.from("profiles").select("id, role").eq("family_id", profile.family_id).neq("id", profile.id);
  if (readErr) return { error: FAILED };
  const other = family.find((p) => p.role !== "child");
  if (other) {
    // Deleting a parent deletes what hangs on them, so the children move to the parent who stays.
    const { error: kidsErr } = await db.from("profiles").update({ parent_id: other.id }).eq("parent_id", profile.id);
    const { error: adviceErr } = await db.from("ai_suggestions").update({ parent_id: other.id }).eq("parent_id", profile.id);
    if (kidsErr || adviceErr) return { error: FAILED };
  } else {
    for (const child of family) {
      const { error } = await db.auth.admin.deleteUser(child.id);
      if (error) return { error: FAILED };
    }
  }
  const { error } = await db.auth.admin.deleteUser(profile.id);
  if (error) return { error: FAILED };
  if (!other) await db.from("families").delete().eq("id", profile.family_id);
  await (await createClient()).auth.signOut({ scope: "local" });
  await forgetDevice();
  redirect("/");
}
