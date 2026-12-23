import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import { askClaude } from "./ai";
import { answerLines, cleanAnswers, DIMENSIONS, looksRushed, needsSupport, type Dimension, type MoodSummary } from "./mood";

const SYSTEM = `Та бага насны хүүхдийн хөгжлийн зөвлөх. 6–8 настай хүүхдийн сэтгэл санааны тоглоомон асуулгын хариуг эцэг эхэд нь тайлбарлана.
Асуулгын тухай: хоёр амьтан эсрэг зүйл хэлэхэд хүүхэд өөртэйгөө адилыг сонгож, «их» эсвэл «бага зэрэг» гэж хариулсан. Нийт 12 асуулт, 6 сэдэв. Батлагдсан тест биш.
Дүрэм:
- Онош бүү тавь, эмгэгийн нэр бүү хэрэглэ. «Магадгүй», «байж болно» гэж болгоомжтой хэл.
- Энэ насны хүүхэд тухайн өдрийн сэтгэл хөдлөлөөр хариулдаг, айдас ба нойрны асуултыг буруу ойлгох нь элбэг. Ганц хариултаас том дүгнэлт бүү гарга; давтагдсан эсвэл хэд хэдэн сэдэвт гарсан дохиог онцол.
- Өмнөх удаагийн дүн байвал өөрчлөлтийг хэл.
- «Яаран дарсан байж болзошгүй» гэсэн тэмдэглэл байвал эхэнд нь хэлж, дахин тайван тоглуулахыг санал болго.
- Хүүхдийг, эцэг эхийг бүү буруутга. Энгийн, дулаан монгол хэлээр бич.
- Хэд хэдэн сэдэв хүнд байвал сургуулийн сэтгэл зүйч, эсвэл Хүүхдийн тусламжийн утас 108-д хандахыг зөөлөн санал болго.
Бүтэц (Markdown, 250 үгээс хэтрэхгүй):
### Ерөнхий зураг
### Сайн байгаа зүйл
### Анхаарч ажиглах зүйл
### Хүүхдээсээ ингэж асуугаарай (3 богино асуулт)
### Энэ долоо хоногт хамт хийх зүйл (2–3)`;

/** Analyses one check-in and stores the text where only the parent and admin can read it. */
export async function analyzeMood(moodId: number, childId: string): Promise<{ ok: true } | { error: string }> {
  const db = createServiceClient();
  const [{ data: rows }, { data: child }] = await Promise.all([
    db.from("mood_checks").select("id, answers, summary, created_at").eq("child_id", childId).lte("id", moodId).order("id", { ascending: false }).limit(4),
    db.from("profiles").select("grade").eq("id", childId).single(),
  ]);
  const now = rows?.[0];
  if (!now || now.id !== moodId) return { error: "Тест олдсонгүй." };
  const answers = cleanAnswers(now.answers);
  const line = (s: MoodSummary) => (Object.keys(DIMENSIONS) as Dimension[]).filter((d) => s[d] !== undefined).map((d) => `${DIMENSIONS[d].name} ${s[d]}`).join(", ");
  // No name, birthday or id is sent.
  const res = await askClaude(SYSTEM, [
    `Анги: ${child?.grade ?? "?"}`,
    looksRushed(answers) ? "Тэмдэглэл: яаран дарсан байж болзошгүй." : "Тэмдэглэл: тайван хариулсан.",
    needsSupport(now.summary as MoodSummary) ? "Тэмдэглэл: 3 ба түүнээс олон сэдэв хүнд гарсан." : "",
    "Хүүхдийн сонгосон хариулт:",
    ...answerLines(answers).map((l) => `- ${l}`),
    `Сэдвээр (0–100, их байх тусам сайн): ${line(now.summary as MoodSummary)}`,
    ...(rows ?? []).slice(1).map((r) => `Өмнөх (${String(r.created_at).slice(0, 10)}): ${line(r.summary as MoodSummary)}`),
  ].filter(Boolean).join("\n"));
  if ("error" in res) return res;
  const { error } = await db.from("mood_checks").update({ analysis: res.text }).eq("id", moodId);
  return error ? { error: "Хадгалж чадсангүй." } : { ok: true };
}
