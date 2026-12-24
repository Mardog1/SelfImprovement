"use server";

import { after } from "next/server";
import { aiReady } from "@/lib/ai";
import { cleanAnswers, summarize } from "@/lib/mood";
import { analyzeMood } from "@/lib/mood-analysis";
import { deviceKidEmail, familyCodeOk, forgetDevice, trustDevice } from "@/lib/family";
import { createHmac, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { AVATARS } from "@/lib/avatars";
import { revalidatePath } from "next/cache";
import { supabaseReady, supabaseSecretKey } from "@/lib/supabase/env";
import { createClient, createServiceClient, getMe } from "@/lib/supabase/server";

const NOT_READY = "Сайтын тохиргоо дутуу байна.";

/** Only paths inside this site may be opened after sign-in. */
const safeNext = (v: unknown) => (typeof v === "string" && /^\/[a-z][\w/-]*$/i.test(v) ? v : null);

const homeFor = (role: string | undefined) => (role === "admin" ? "/admin" : role === "child" ? "/kid" : "/parent");

export async function signIn(_: unknown, form: FormData) {
  if (!supabaseReady()) return { error: NOT_READY };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email")),
    password: String(form.get("password")),
  });
  if (error) return { error: "Имэйл эсвэл нууц үг буруу байна." };
  const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  if (!p) {
    // An account this site did not make.
    await supabase.auth.signOut();
    return { error: "Имэйл эсвэл нууц үг буруу байна." };
  }
  if (p.role !== "child") await trustDevice(data.user.id);
  redirect(safeNext(form.get("next")) ?? homeFor(p.role));
}

export async function signUp(_: unknown, form: FormData) {
  if (!supabaseReady()) return { error: NOT_READY };
  if (!familyCodeOk(String(form.get("code") ?? ""))) return { error: "Гэр бүлийн код буруу байна." };
  const email = String(form.get("email")).trim().toLowerCase();
  const password = String(form.get("password"));
  if (password.length < 8) return { error: "Нууц үг 8-аас дээш тэмдэгттэй байх ёстой." };
  // Accounts are made here, on the server, so public sign-up stays switched off in Supabase.
  const admin = createServiceClient();
  // The owner: ADMIN_EMAIL if set, otherwise whoever registers first with the family code.
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const { count: admins, error: countErr } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
  if (countErr) return { error: "Мэдээллийн сан бэлэн биш байна." };
  const isOwner = owner ? owner === email : admins === 0;
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
  });
  if (error || !data.user) return { error: error?.code === "email_exists" ? "Энэ имэйл бүртгэлтэй байна. Нэвтэрнэ үү." : "Бүртгэж чадсангүй. Имэйл, нууц үгээ шалгана уу." };
  // Without a profile an account can open nothing, so this row is what lets a parent in.
  const { error: profileErr } = await admin.from("profiles").upsert({
    id: data.user.id, role: isOwner ? "admin" : "parent", display_name: String(form.get("name") || "").trim().slice(0, 60) || email.split("@")[0],
  });
  if (profileErr) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "Бүртгэж чадсангүй. Дахин оролдоно уу." };
  }
  const { error: inErr } = await (await createClient()).auth.signInWithPassword({ email, password });
  if (inErr) return { error: "Бүртгэл үүслээ. Одоо нэвтэрнэ үү." };
  await trustDevice(data.user.id);
  redirect(homeFor(isOwner ? "admin" : "parent"));
}

/** Password for a child account, derived on the server so nobody has to remember one. */
function kidPassword(childId: string) {
  return "kid-" + createHmac("sha256", supabaseSecretKey()).update(childId).digest("hex").slice(0, 32);
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** A child taps their picture and goes straight in, but only on a device where their parent has signed in. */
export async function kidEnter(childId: string) {
  if (typeof childId !== "string" || !UUID.test(childId)) redirect("/kid-login");
  const t0 = Date.now();
  const email = await deviceKidEmail(childId);
  if (!email) redirect("/kid-login");
  const supabase = await createClient();
  const password = kidPassword(childId);
  const t1 = Date.now();
  let { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Accounts made before this change (or with an old password): reset to the derived one.
    await createServiceClient().auth.admin.updateUserById(childId, { password });
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  }
  console.log(`kidEnter: check ${t1 - t0} ms, sign-in ${Date.now() - t1} ms`);
  if (!error) redirect("/kid");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** The door in a child's page: straight to the pictures, so the next child can tap theirs. */
export async function kidLeave() {
  const supabase = await createClient();
  // Only this device: the same child may be playing on another one.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/kid-login");
}

/** A parent changes the picture a child taps. Row level security limits it to their own children. */
export async function setChildAvatar(childId: string, avatar: string) {
  if (typeof childId !== "string" || !UUID.test(childId) || !AVATARS.includes(avatar)) return;
  const { supabase, profile } = await getMe();
  if (!profile || (profile.role !== "parent" && profile.role !== "admin")) return;
  await supabase.from("profiles").update({ avatar }).eq("id", childId).eq("role", "child");
  revalidatePath("/parent", "layout");
}

/** A parent moves a child to another grade. Row level security limits it to their own children. */
export async function setChildGrade(childId: string, _: unknown, form: FormData): Promise<{ ok?: string; error?: string }> {
  const grade = Number(form.get("grade"));
  if (typeof childId !== "string" || !UUID.test(childId) || (grade !== 1 && grade !== 2)) return { error: "Анги солигдсонгүй. Дахин оролдоно уу." };
  const { supabase, profile } = await getMe();
  if (!profile || (profile.role !== "parent" && profile.role !== "admin")) return { error: "Эрх хүрэхгүй байна." };
  const { data, error } = await supabase.from("profiles").update({ grade }).eq("id", childId).eq("role", "child").select("id");
  if (error || !data.length) return { error: "Анги солигдсонгүй. Дахин оролдоно уу." };
  revalidatePath("/parent", "layout");
  return { ok: `Одоо ${grade}-р ангид боллоо.` };
}

/** A signed-in parent allows or stops children entering on this device. */
export async function setDeviceTrust(on: boolean) {
  const { user, profile } = await getMe();
  if (!user || !profile || (profile.role !== "parent" && profile.role !== "admin")) return;
  if (on) await trustDevice(user.id);
  else await forgetDevice();
  revalidatePath("/parent");
}

/** Parent creates a child profile: name, grade and picture only. */
export async function createChild(_: unknown, form: FormData) {
  const { user, profile } = await getMe();
  if (!user || !profile || (profile.role !== "parent" && profile.role !== "admin")) return { error: "Эрх хүрэхгүй байна." };

  const name = String(form.get("name")).trim();
  const grade = Number(form.get("grade")) === 2 ? 2 : 1;
  const avatar = String(form.get("avatar") || "🐻");
  if (!name) return { error: "Хүүхдийн нэрийг оруулна уу." };

  const admin = createServiceClient();
  const username = `kid_${randomBytes(6).toString("hex")}`;
  const { data, error } = await admin.auth.admin.createUser({
    email: `${username}@kids.local`,
    password: randomBytes(24).toString("hex"),
    email_confirm: true,
  });
  if (error || !data.user) return { error: error?.message ?? "Алдаа гарлаа" };
  await admin.auth.admin.updateUserById(data.user.id, { password: kidPassword(data.user.id) });

  const { error: upErr } = await admin
    .from("profiles")
    .upsert({ id: data.user.id, role: "child", parent_id: user.id, username, grade, avatar, display_name: name });
  if (upErr) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: upErr.message };
  }
  revalidatePath("/parent");
  return { ok: `${name} нэмэгдлээ! «Тоглох» дээр дараад нэрээ сонгоод орно.` };
}

export async function saveResult(r: {
  lessonId: string; subject: string; grade: number; kind: "lesson" | "quiz";
  score: number; total: number; durationSec: number; mistakes: string[];
}) {
  const { supabase, user } = await getMe();
  if (!user) return;
  await supabase.from("game_results").insert({
    child_id: user.id, lesson_id: r.lessonId, subject: r.subject, grade: r.grade, kind: r.kind,
    score: r.score, total: r.total, duration_sec: r.durationSec, mistakes: r.mistakes.slice(0, 20),
  });
}

export async function saveMood(raw: unknown) {
  const { supabase, user } = await getMe();
  if (!user) return;
  // Scores are worked out here, not trusted from the browser.
  const answers = cleanAnswers(raw);
  if (!Object.keys(answers).length) return;
  // The child cannot read mood_checks back, so the id comes from the service client.
  const { error } = await supabase.from("mood_checks").insert({ child_id: user.id, answers, summary: summarize(answers) });
  if (error) return;
  after(async () => {
    if (!aiReady()) return;
    const { data } = await createServiceClient().from("mood_checks").select("id").eq("child_id", user.id).order("id", { ascending: false }).limit(1).single();
    if (data) await analyzeMood(data.id, user.id);
  });
}
