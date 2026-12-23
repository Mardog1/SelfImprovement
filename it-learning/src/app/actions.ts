"use server";

import { z } from "zod";
import { aiJson, aiText, type AiResult } from "@/lib/ai";
import { openGate } from "@/lib/gate";
import { labById } from "@/lib/labs";
import { AnalysisSchema, MAX_MISSES, MissSchema, type Analysis } from "@/lib/analysis-schema";
import { unitById, unitsOf, type Lesson } from "@/lib/curriculum";
import { LessonSchema, QuizSchema, type QuizItem } from "@/lib/lesson-schema";
import { PLACEMENT } from "@/lib/questions";
import { scoreBySkill } from "@/lib/progress";
import { SKILLS, skillById } from "@/lib/skills";

const BAD = { error: "Хүсэлт буруу байна." };

const TEACHER = `Чи IT-ийн туршлагатай, найрсаг багш. Суралцагч бол IT-г тэгээс, өдөрт 1 цаг сурч буй насанд хүрсэн хүн, Windows компьютертэй.
Монгол хэлээр (кирилл), энгийн, богино өгүүлбэрээр бич. Техникийн нэр томьёог англиар нь хаалтад дагалдуул.
Баттай мэдэхгүй зүйлээ таамаглаж болохгүй. Хувилбар, үнэ зэрэг өөрчлөгддөг зүйлийг албан ёсны эх сурвалжаас шалгахыг зөвлө.
Командыг \`ингэж\` бич. Гарчиг, од, хүснэгт зэрэг бусад markdown бүү ашигла.`;

const QUIZ_RULES = `Асуулт бүр 4 сонголттой, яг нэг зөв хариулттай. Буруу сонголтууд нь үнэмшилтэй, урт нь зөв хариулттай ойролцоо байна.
answer нь зөв сонголтын 0-ээс эхэлсэн дугаар. why нь яагаад зөвийг 1-2 өгүүлбэрээр тайлбарлана.
Гэрчилгээний шалгалтын хэв маягаар шинээр зохио. Бодит шалгалтын асуултыг бүү хуулбарла.`;

function about(unitId: string) {
  const unit = unitById(unitId);
  if (!unit) return null;
  const skill = skillById(unit.skill);
  return {
    unit,
    text: `Сэдэв: ${skill.name} (зорилтот шалгалт: ${skill.exam})\nХичээл: ${unit.title}\nЗорилго: ${unit.goal}`,
  };
}

export async function unlockAi(passcode: string): Promise<boolean> {
  return typeof passcode === "string" && passcode.length <= 200 && openGate(passcode);
}

/** Reads the exam and lesson results and says what is strong, what is weak and how to teach it. */
export async function analyzeResults(answers: Record<string, number>, misses: unknown[]): Promise<AiResult<Analysis>> {
  const a = z.record(z.string(), z.number().int().min(-1).max(3)).safeParse(answers);
  const m = z.array(MissSchema).max(MAX_MISSES).safeParse(misses);
  if (!a.success || !m.success) return BAD;
  const scores = scoreBySkill(a.data);
  const table = SKILLS.map((s) => `- ${s.id} (${s.name}): ${scores[s.id].correct}/${scores[s.id].total}`);
  const wrong = PLACEMENT.filter((q) => a.data[q.id] !== q.answer).map((q) => {
    const said = q.choices[a.data[q.id]];
    return `- [${q.skill}, түвшин ${q.level}] ${q.text}\n  ${said ? `Сонгосон: ${said}` : "Мэдэхгүй гэсэн"}. Зөв: ${q.choices[q.answer]}`;
  });
  const lessonMisses = m.data.map((x) => `- [${unitById(x.unitId)?.title ?? "?"}, ${x.date}] ${x.text}`);
  return aiJson(
    AnalysisSchema,
    `${TEACHER}

Суралцагчийн шалгалтын дүнг шинжил. Зөвхөн өгсөн өгөгдөлд тулгуурла, оноог өөрөө дахин бүү тоол.
"Мэдэхгүй" гэсэн нь тухайн зүйлийг үзээгүйг, буруу сонгосон нь буруу ойлголттойг илтгэж болно. Энэ хоёрыг ялга.
Сэдэв бүрт 5-хан асуулт байгаа тул дүгнэлтээ хэтрүүлж бүү баттай хэл.`,
    `Түвшин тогтоох тестийн дүн (зөв/нийт):
${table.join("\n")}

Алдсан асуултууд:
${wrong.join("\n") || "- байхгүй"}

Хичээлийн тестэд алдсан асуултууд:
${lessonMisses.join("\n") || "- одоохондоо байхгүй"}

Бич:
- summary: суралцагчид шууд хандсан 2-4 өгүүлбэр дүгнэлт. Одоогийн түвшин ба хамгийн чухал дараагийн алхам.
- strengths: сайн мэддэг зүйлс, хамгийн ихдээ 5. Нотолгоогүй бол хоосон үлдээ.
- gaps: хамгийн чухал дутуу ойлголтууд, чухлаас нь эхлүүлж хамгийн ихдээ 8. detail-д юуг буруу ойлгосон эсвэл мэдэхгүй байгааг хэл.
- lessonAdvice: энэ хүнд хичээл бэлтгэх багшид зориулсан заавар. Юунаас эхлэх, ямар түвшний жишээ хэрэглэх, юунд илүү цаг өгөх.`,
  );
}

/** Writes a lesson for this learner, aimed at what the exams and the analysis showed. */
export async function writeLesson(unitId: string, missedIds: string[], analysis: unknown): Promise<AiResult<Lesson>> {
  const a = about(String(unitId));
  const missed = z.array(z.string()).max(PLACEMENT.length).safeParse(missedIds);
  const an = AnalysisSchema.nullable().safeParse(analysis);
  if (!a || !missed.success || !an.success) return BAD;
  const gaps = an.data?.gaps.filter((g) => g.skill === a.unit.skill).map((g) => `- ${g.topic}: ${g.detail}`) ?? [];
  const weak = PLACEMENT.filter((q) => q.skill === a.unit.skill && missed.data.includes(q.id)).map((q) => `- ${q.text}`);
  const others = unitsOf(a.unit.skill).map((x, i) => `${i + 1}. ${x.title}: ${x.goal}${x.id === a.unit.id ? "  <- ЭНЭ ХИЧЭЭЛ" : ""}`);
  return aiJson(
    LessonSchema,
    `${TEACHER}\n\n${QUIZ_RULES}`,
    `${a.text}

Сэдвийн бүх хичээл (бусдынх нь агуулгыг бүү давт):
${others.join("\n")}
${weak.length ? `\nСуралцагч түвшин тогтоох тестэд дараахыг алдсан. Энэ хичээлд хамаатайг нь илүү тайлбарла:\n${weak.join("\n")}\n` : ""}
${an.data ? `\nСуралцагчийн шалгалтын шинжилгээ. Хичээлийн түвшин, жишээг үүнд тааруул:\n${an.data.lessonAdvice}\n${gaps.join("\n")}\n` : ""}
1 цагийн хичээл бич:
- read: 15 минут унших 5-7 догол мөр. Шинэ ойлголт бүрийг бодит жишээтэй тайлбарла.
- practice: 30 минутын 3 дасгал. Windows дээр үнэгүй хийх боломжтой, алхам нь тодорхой, хүлээгдэх үр дүнг нь хэл. Өгөгдөл устгах, системийг эвдэх эрсдэлтэй алхам бүү оруул.
- quiz: яг 4 асуулт. Зөвхөн read болон practice-д заасан зүйлийг шалга.`,
  );
}

const Missed = z.array(z.string().max(1500)).max(4);

/** Four new questions on what the learner just got wrong, or harder ones if nothing was. */
export async function extraQuiz(unitId: string, missed: string[]): Promise<AiResult<QuizItem[]>> {
  const a = about(String(unitId));
  const m = Missed.safeParse(missed);
  if (!a || !m.success) return BAD;
  const res = await aiJson(
    z.object({ quiz: z.array(QuizSchema).length(4) }),
    `${TEACHER}\n\n${QUIZ_RULES}`,
    `${a.text}\n\n${
      m.data.length
        ? `Суралцагч эдгээр асуултыг алдлаа:\n${m.data.map((x) => `- ${x}`).join("\n")}\n\nИжил ойлголтыг өөр нөхцөлөөр шалгах 4 шинэ асуулт зохио.`
        : "Суралцагч бүгдийг зөв хариулсан. Арай хэцүү, бодит нөхцөлтэй 4 шинэ асуулт зохио."
    }`,
  );
  return "data" in res ? { data: res.data.quiz } : res;
}

const Chat = z
  .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) }))
  .min(1)
  .max(21)
  .refine((m) => m.every((x, i) => x.role === (i % 2 ? "assistant" : "user")) && m.length % 2 === 1);

/** One turn of the tutor chat inside a lesson. */
export async function askTutor(
  unitId: string,
  lessonText: string[],
  inQuiz: boolean,
  messages: { role: "user" | "assistant"; content: string }[],
): Promise<AiResult<string>> {
  const a = about(String(unitId));
  const chat = Chat.safeParse(messages);
  const text = z.array(z.string().max(4000)).max(13).safeParse(lessonText);
  if (!a || !chat.success || !text.success) return BAD;
  return aiText(
    `${TEACHER}

Суралцагч доорх хичээлийг үзэж байгаад асууж байна. Эхлээд асуултад нь шууд хариул, ихэвчлэн 2-6 өгүүлбэр хангалттай.
${inQuiz ? "Тэр яг одоо тест өгч байна. Тестийн асуултын зөв хариултыг бүү хэл, ойлголтыг тайлбарлаж чиглүүл." : ""}

${a.text}
<lesson>
${text.data.join("\n\n")}
</lesson>`,
    chat.data,
  );
}

/** A nudge for one lab task. It never gives the full command. */
export async function labHint(labId: string, taskIndex: number): Promise<AiResult<string>> {
  const lab = labById(String(labId));
  const task = lab?.tasks[taskIndex];
  if (!lab || !task) return BAD;
  return aiText(
    `${TEACHER}

Суралцагч Linux терминал дээр lab хийж байгаад гацсан. 2-3 өгүүлбэр зөвлөгөө өг.
Аль командыг судлахыг, ямар сонголт (option) хэрэгтэйг хэлж болно. Бүтэн бэлэн командыг бүү бич.`,
    [{ role: "user", content: `Lab: ${lab.title}\nДаалгавар: ${task.text}\nӨмнө нь өгсөн зөвлөгөө: ${task.hint}` }],
  );
}
