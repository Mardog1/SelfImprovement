"use server";

import { after } from "next/server";
import { aiReady } from "@/lib/ai";
import { lessonById, SUBJECTS } from "@/lib/curriculum";
import { cleanAnswers, summarize } from "@/lib/mood";
import { analyzeMood } from "@/lib/mood-analysis";
import { maySignIn, maySignUp, signedIn } from "@/lib/brake";
import { deviceKidEmail, familyByCode, familyCodeOk, forgetDevice, newCode, newFamily, trustDevice } from "@/lib/family";
import { createHmac, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { AVATARS } from "@/lib/avatars";
import { revalidatePath } from "next/cache";
import { supabaseReady, supabaseSecretKey } from "@/lib/supabase/env";
import { createClient, createServiceClient, getMe } from "@/lib/supabase/server";

const OPEN_PER_HOUR = 40;
const MOST_CHILDREN = 8;

const TOO_MANY = "Хэт олон удаа оролдлоо. Хагас цагийн дараа дахин оролдоно уу.";
const NOT_READY = "Сайтын тохиргоо дутуу байна.";

/** Only paths inside this site may be opened after sign-in. */
const safeNext = (v: unknown) => (typeof v === "string" && /^\/[a-z][\w/-]*$/i.test(v) ? v : null);

const homeFor = (role: string | undefined) => (role === "admin" ? "/admin" : role === "child" ? "/kid" : "/parent");

export async function signIn(_: unknown, form: FormData) {
  if (!supabaseReady()) return { error: NOT_READY };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!(await maySignIn(email))) return { error: TOO_MANY };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: String(form.get("password") ?? "") });
  if (error) return { error: error.status === 429 ? TOO_MANY : "Имэйл эсвэл нууц үг буруу байна." };
  await signedIn(email);
  const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  if (!p) {
    // An account this site did not make.
    await supabase.auth.signOut();
    return { error: "Имэйл эсвэл нууц үг буруу байна." };
  }
  if (p.role !== "child") await trustDevice(data.user.id);
  redirect(safeNext(form.get("next")) ?? homeFor(p.role));
}

/** Registers a parent. With a family's invite code they join that family, otherwise they start a new one. */
export async function signUp(_: unknown, form: FormData) {
  if (!supabaseReady()) return { error: NOT_READY };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.endsWith("@kids.local")) return { error: "Имэйл хаягаа шалгана уу." };
  if (password.length < 8) return { error: "Нууц үг 8-аас дээш тэмдэгттэй байх ёстой." };
  if (password !== String(form.get("password2") ?? "")) return { error: "Хоёр нууц үг таарахгүй байна. Дахин бичнэ үү." };
  if (!(await maySignUp())) return { error: "Хэт олон удаа оролдлоо. Нэг цагийн дараа дахин оролдоно уу." };

  // Accounts are made here, on the server, so public sign-up stays switched off in Supabase.
  const admin = createServiceClient();
  const typed = String(form.get("code") ?? "").trim();
  const family = typed ? await familyByCode(typed) : null;
  let isOwner = false;
  if (!family) {
    // The site's first account: FAMILY_CODE makes it the owner's. A stranger who is first stays a parent,
    // and once there is an owner that code opens nothing.
    const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const { count: admins, error } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if (error) return { error: "Мэдээллийн сан бэлэн биш байна." };
    isOwner = admins === 0 && familyCodeOk(typed) && (!owner || owner === email);
    if (typed && !isOwner) return { error: "Гэр бүлийн код буруу эсвэл солигдсон байна. Кодоо дахин аваарай." };
    if (!isOwner) {
      // A brake on robots: far more than real families would make in an hour.
      const { count: fresh, error: freshErr } = await admin.from("families").select("id", { count: "exact", head: true })
        .gte("created_at", new Date(Date.now() - 36e5).toISOString());
      if (freshErr || (fresh ?? 0) >= OPEN_PER_HOUR) return { error: "Одоо олон хүн бүртгүүлж байна. Нэг цагийн дараа дахин оролдоно уу." };
    }
  }

  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) return { error: error?.code === "email_exists" ? "Энэ имэйл бүртгэлтэй байна. Нэвтэрнэ үү." : "Бүртгэж чадсангүй. Имэйл, нууц үгээ шалгана уу." };
  // Without a profile an account can open nothing, so this row is what lets a parent in.
  const home = family ?? (await newFamily());
  const { error: profileErr } = home
    ? await admin.from("profiles").upsert({
        id: data.user.id, role: isOwner ? "admin" : "parent", family_id: home.id, trusted: isOwner || home.trusted, display_name: email.split("@")[0].slice(0, 60),
      })
    : { error: true };
  if (profileErr) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "Бүртгэж чадсангүй. Дахин оролдоно уу." };
  }
  const { error: inErr } = await (await createClient()).auth.signInWithPassword({ email, password });
  if (inErr) return { error: "Бүртгэл үүслээ. Одоо нэвтэрнэ үү." };
  await trustDevice(data.user.id);
  redirect(homeFor(isOwner ? "admin" : "parent"));
}

/** A parent replaces the invite code, for example after sending it to the wrong person. */
export async function changeFamilyCode() {
  const { profile } = await getMe();
  if (!profile || (profile.role !== "parent" && profile.role !== "admin")) return;
  await createServiceClient().from("families").update({ code: newCode() }).eq("id", profile.family_id);
  revalidatePath("/parent");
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
export async function createChild(_: unknown, form: FormData): Promise<{ ok?: string; childId?: string; error?: string }> {
  const { user, profile } = await getMe();
  if (!user || !profile || (profile.role !== "parent" && profile.role !== "admin")) return { error: "Эрх хүрэхгүй байна." };

  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const grade = Number(form.get("grade"));
  const avatar = String(form.get("avatar") ?? "");
  if (!/^\p{L}[\p{L}\p{M} .'-]{1,29}$/u.test(name)) return { error: "Хүүхдийн нэрийг үсгээр, 2–30 тэмдэгтээр бичнэ үү." };
  if (grade !== 1 && grade !== 2) return { error: "Хүүхдийн ангийг сонгоно уу." };
  if (!AVATARS.includes(avatar)) return { error: "Хүүхдийн зургийг сонгоно уу." };

  const admin = createServiceClient();
  // The family always comes from the signed-in parent, never from the form.
  const { data: kids, error: kidsErr } = await admin.from("profiles").select("display_name").eq("family_id", profile.family_id).eq("role", "child");
  if (kidsErr) return { error: "Хүүхэд нэмж чадсангүй. Дахин оролдоно уу." };
  if (kids.length >= MOST_CHILDREN) return { error: `Нэг айлд ${MOST_CHILDREN} хүртэл хүүхэд нэмнэ.` };
  if (kids.some((k) => k.display_name.toLowerCase() === name.toLowerCase())) return { error: `${name} нэртэй хүүхэд аль хэдийн нэмэгдсэн байна. Өөр хүүхэд бол нэрийг нь ялгаатай бичнэ үү.` };
  const username = `kid_${randomBytes(6).toString("hex")}`;
  const { data, error } = await admin.auth.admin.createUser({
    email: `${username}@kids.local`,
    password: randomBytes(24).toString("hex"),
    email_confirm: true,
  });
  if (error || !data.user) return { error: "Хүүхэд нэмж чадсангүй. Дахин оролдоно уу." };
  await admin.auth.admin.updateUserById(data.user.id, { password: kidPassword(data.user.id) });

  const { error: upErr } = await admin
    .from("profiles")
    .upsert({ id: data.user.id, role: "child", parent_id: user.id, username, grade, avatar, display_name: name, family_id: profile.family_id, trusted: profile.trusted });
  if (upErr) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "Хүүхэд нэмж чадсангүй. Дахин оролдоно уу." };
  }
  const before = guestResults(form.get("guest"), data.user.id);
  if (before.length) {
    const { error: carryErr } = await admin.from("game_results").insert(before);
    if (carryErr) {
      // Start over whole, so the stars are not left behind.
      await admin.auth.admin.deleteUser(data.user.id);
      return { error: "Оддыг шилжүүлж чадсангүй. Дахин оролдоно уу." };
    }
  }
  revalidatePath("/parent");
  return { childId: data.user.id, ok: `${name} нэмэгдлээ! «Тоглох» дээр дараад нэрээ сонгоод орно.` };
}

/** Which subject and grade a lesson or quiz id really belongs to; null for an id the site does not have. */
function lessonAt(id: string) {
  const lesson = lessonById(id);
  if (lesson) return { subject: lesson.subject as string, grade: lesson.grade as number, kind: "lesson" };
  const quiz = /^([12])-(\w+)-quiz$/.exec(id);
  return quiz && Object.hasOwn(SUBJECTS, quiz[2]) ? { subject: quiz[2], grade: Number(quiz[1]), kind: "quiz" } : null;
}

/** Best scores a child earned as a guest on this device, checked against the real lessons. */
function guestResults(raw: unknown, childId: string) {
  let best: unknown;
  try { best = JSON.parse(String(raw || "{}")); } catch { return []; }
  if (!best || typeof best !== "object") return [];
  return Object.entries(best).flatMap(([id, ratio]) => {
    if (typeof ratio !== "number" || !(ratio >= 0 && ratio <= 1)) return [];
    const at = lessonAt(id);
    if (!at) return [];
    return [{ child_id: childId, lesson_id: id, ...at, score: Math.round(ratio * 100), total: 100 }];
  });
}

export async function saveResult(r: {
  lessonId: string; subject: string; grade: number; kind: "lesson" | "quiz";
  score: number; total: number; durationSec: number; mistakes: string[];
}) {
  const { supabase, user } = await getMe();
  if (!user) return;
  // Anyone signed in can send anything here, so only sensible values are kept.
  const at = lessonAt(String(r?.lessonId));
  if (!at || !Number.isInteger(r.score) || !Number.isInteger(r.total) || r.score < 0 || r.total < 1 || r.total > 1000 || r.score > r.total) return;
  const mistakes = (Array.isArray(r.mistakes) ? r.mistakes : []).filter((m) => typeof m === "string").slice(0, 20).map((m) => m.slice(0, 300));
  const { error } = await supabase.from("game_results").insert({
    child_id: user.id, lesson_id: r.lessonId, ...at, score: r.score, total: r.total,
    duration_sec: Math.min(86400, Math.max(0, Math.round(Number(r.durationSec)) || 0)), mistakes,
  });
  if (error) console.error("saveResult:", error.message);
}

export async function saveMood(raw: unknown) {
  const { supabase, user, profile } = await getMe();
  if (!user || !profile?.trusted) return;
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
