"use server";

import { after } from "next/server";
import { aiReady } from "@/lib/ai";
import { cleanAnswers, summarize } from "@/lib/mood";
import { analyzeMood } from "@/lib/mood-analysis";
import { createHmac, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient, createServiceClient, getMe } from "@/lib/supabase/server";

const homeFor = (role: string | undefined) => (role === "admin" ? "/admin" : role === "child" ? "/kid" : "/parent");

export async function signIn(_: unknown, form: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email")),
    password: String(form.get("password")),
  });
  if (error) return { error: "Имэйл эсвэл нууц үг буруу байна." };
  const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  redirect(homeFor(p?.role));
}

export async function signUp(_: unknown, form: FormData) {
  const supabase = await createClient();
  const password = String(form.get("password"));
  if (password.length < 8) return { error: "Нууц үг 8-аас дээш тэмдэгттэй байх ёстой." };
  const { data, error } = await supabase.auth.signUp({
    email: String(form.get("email")),
    password,
    options: { data: { display_name: String(form.get("name") || "") } },
  });
  if (error) return { error: error.message };
  if (!data.session) return { ok: "Имэйлээ шалгаж бүртгэлээ баталгаажуулна уу." };
  redirect("/parent");
}

/** Password for a child account, derived on the server so nobody has to remember one. */
function kidPassword(childId: string) {
  return "kid-" + createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update(childId).digest("hex").slice(0, 32);
}

/** Children shown on the "who is playing?" screen. */
export async function listKids() {
  const { data } = await createServiceClient()
    .from("profiles").select("id, display_name, avatar, grade").eq("role", "child").order("created_at");
  return data ?? [];
}

/** A child taps their picture and goes straight in (no name or PIN). */
export async function kidEnter(childId: string) {
  const admin = createServiceClient();
  const { data: kid } = await admin.from("profiles").select("id").eq("id", childId).eq("role", "child").single();
  if (!kid) return;
  const { data: au } = await admin.auth.admin.getUserById(childId);
  const email = au.user?.email;
  if (!email) return;
  const supabase = await createClient();
  const password = kidPassword(childId);
  let { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Accounts made before this change (or with an old password): reset to the derived one.
    await admin.auth.admin.updateUserById(childId, { password });
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  }
  if (!error) redirect("/kid");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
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
    user_metadata: { display_name: name },
  });
  if (error || !data.user) return { error: error?.message ?? "Алдаа гарлаа" };
  await admin.auth.admin.updateUserById(data.user.id, { password: kidPassword(data.user.id) });

  const { error: upErr } = await admin
    .from("profiles")
    .update({ role: "child", parent_id: user.id, username, grade, avatar, display_name: name })
    .eq("id", data.user.id);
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
