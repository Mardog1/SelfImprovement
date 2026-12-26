"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/supabase/server";
import { LESSONS, SUBJECTS, type SubjectId } from "@/lib/curriculum";
import { DIMENSIONS, type Dimension } from "@/lib/mood";
import { aiReady, askClaude } from "@/lib/ai";
import { analyzeMood } from "@/lib/mood-analysis";

const SYSTEM = `Та бага насны хүүхдийн хөгжил, сурган хүмүүжүүлэх ухааны зөвлөх.
Эцэг эхэд 1–2-р ангийн хүүхдийнх нь тоглоомон сургалтын дүн болон сэтгэл санааны тоглоомон асуулгын дүнг үндэслэн,
гэртээ хийж болох практик, эерэг, тодорхой зөвлөмжийг монгол хэлээр бичнэ.
Дүрэм:
- Сэтгэл санааны асуулга нь эмнэлгийн оношилгоо биш. Онош тавихгүй. Санаа зовоох дохио давтагдвал сургуулийн сэтгэл зүйч эсвэл эмчтэй зөвлөхийг зөөлөн санал болго.
- Хүүхдийг шүүмжилсэн үг бүү хэрэглэ; хүчтэй талыг нь эхэлж дурд.
- Бүтэц: 1) Товч дүгнэлт (2–3 өгүүлбэр) 2) Сайн байгаа зүйл 3) Анхаарах хичээл, сэдэв 4) Энэ 7 хоногт гэртээ хийх 3–5 богино үйл ажиллагаа (өдөрт 10–15 мин) 5) Сэтгэл санааны талаар (өгөгдөл байвал).
- Markdown гарчиг, жагсаалт ашигла. 350 үгээс хэтрүүлэхгүй.`;

export async function generateSuggestion(childId: string) {
  if (!aiReady()) return { error: "AI түлхүүр (ANTHROPIC_API_KEY) тохируулаагүй байна." };
  const { supabase, user, profile } = await getMe();
  if (!user) return { error: "Нэвтэрнэ үү." };
  if (!profile?.trusted) return { error: "AI зөвлөмж энэ бүртгэлд нээлттэй биш." };

  // RLS limits these reads to the parent's own children.
  const { data: child } = await supabase.from("profiles").select("id, grade").eq("id", childId).eq("family_id", profile.family_id).single();
  if (!child) return { error: "Хүүхэд олдсонгүй." };
  const [{ data: results }, { data: moods }] = await Promise.all([
    supabase.from("game_results").select("lesson_id, subject, kind, score, total, mistakes, created_at").eq("child_id", childId).order("created_at", { ascending: false }).limit(60),
    supabase.from("mood_checks").select("summary, created_at").eq("child_id", childId).order("created_at", { ascending: false }).limit(3),
  ]);
  if (!results?.length && !moods?.length) return { error: "Хүүхэд хараахан тоглоогүй байна. Хэдэн тоглоом тоглосны дараа дахин оролдоно уу." };

  // Only aggregated, non-identifying data is sent (no names).
  const bySubject: Record<string, { played: number; pct: number[] }> = {};
  const byLesson: Record<string, number[]> = {};
  const mistakes: string[] = [];
  for (const r of results ?? []) {
    const name = SUBJECTS[r.subject as SubjectId]?.name ?? r.subject;
    (bySubject[name] ??= { played: 0, pct: [] }).played++;
    bySubject[name].pct.push(r.score / r.total);
    const title = LESSONS.find((l) => l.id === r.lesson_id)?.title ?? (r.kind === "quiz" ? `${name} шалгалт` : r.lesson_id);
    (byLesson[title] ??= []).push(r.score / r.total);
    mistakes.push(...((r.mistakes as string[]) ?? []));
  }
  const avg = (xs: number[]) => Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 100);
  const lines = [
    `Анги: ${child.grade}`,
    "Хичээлээр (тоглосон тоо, дундаж оноо %):",
    ...Object.entries(bySubject).map(([s, v]) => `- ${s}: ${v.played} удаа, ${avg(v.pct)}%`),
    "Сэдвээр (дундаж %):",
    ...Object.entries(byLesson).map(([t, v]) => `- ${t}: ${avg(v)}% (${v.length} удаа)`),
    `Сүүлд алдсан асуултын жишээ: ${[...new Set(mistakes)].slice(0, 10).join(" | ") || "байхгүй"}`,
    "Сэтгэл санааны асуулга (0–100, их байх тусам сайн):",
    ...(moods ?? []).map((m) => `- ${new Date(m.created_at).toISOString().slice(0, 10)}: ` +
      Object.entries(m.summary as Record<Dimension, number>).filter(([d]) => d in DIMENSIONS).map(([d, v]) => `${DIMENSIONS[d as Dimension].name} ${v}`).join(", ")),
  ];

  const res = await askClaude(SYSTEM, lines.join("\n"));
  if ("error" in res) return res;

  await supabase.from("ai_suggestions").insert({ child_id: childId, parent_id: user.id, content: res.text });
  revalidatePath(`/parent/child/${childId}`);
  return { ok: true };
}

/** The parent asks for the analysis by hand (when it wasn't made right after the test). */
export async function generateMoodAnalysis(moodId: number) {
  const { supabase, user, profile } = await getMe();
  if (!user) return { error: "Нэвтэрнэ үү." };
  if (!profile?.trusted) return { error: "AI зөвлөмж энэ бүртгэлд нээлттэй биш." };
  // RLS: only the child's parent or the admin can see this row.
  const { data: mood } = await supabase.from("mood_checks").select("id, child_id").eq("id", moodId).single();
  if (!mood) return { error: "Тест олдсонгүй." };
  const res = await analyzeMood(mood.id, mood.child_id);
  if ("ok" in res) revalidatePath(`/parent/child/${mood.child_id}`);
  return res;
}
