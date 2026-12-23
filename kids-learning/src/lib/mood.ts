// "Миний сэтгэл": a playful well-being check-in for 6–7 year olds.
//
// Format follows what research with this age group supports:
// - two characters say opposite things and the child picks "who is like me", then "a lot / a little"
//   (Berkeley Puppet Interview; Interactive Child Distress Screener),
// - one short spoken sentence with a picture per item (KIDSCREEN-VIDEO).
// The items are our own, so this is a conversation starter for parents, NOT a validated or clinical test.

export type Dimension = "body" | "joy" | "calm" | "friends" | "family" | "school";

export const DIMENSIONS: Record<Dimension, { name: string; icon: string; talk: string }> = {
  body: { name: "Бие, нойр", icon: "😴", talk: "Орой хэдэн цагт унтдаг, шөнө сэрдэг эсэхийг хамт ярилцаарай. Унтахын өмнөх нэг цагт дэлгэцгүй байгаад үзээрэй." },
  joy: { name: "Баяр, гуниг", icon: "😊", talk: "«Өнөөдөр юу чамайг инээлгэсэн бэ? Юу гунигтай байсан бэ?» гэж асуугаад, засах гэж яаралгүй сонсоорой." },
  calm: { name: "Тайван байдал", icon: "🌙", talk: "Юунаас айдгийг нь зурж үзүүлээч гэж хүсээрэй. «Айх нь зүгээр ээ, би хажууд чинь байна» гэж хэлээрэй." },
  friends: { name: "Найзууд", icon: "🤝", talk: "Завсарлагаанаар хэнтэй, юу тоглодгийг нь асуугаарай. Нэг найзыг нь гэртээ урьж тоглуулж болно." },
  family: { name: "Гэр бүл", icon: "🏠", talk: "Өдөрт 10 минут зөвхөн хоёулхнаа, хүүхдийн сонгосон тоглоомыг тоглоорой." },
  school: { name: "Сургууль", icon: "🎒", talk: "Аль хичээл хэцүү, аль нь сонирхолтойг нь асуугаарай. Багштай нь товч ярилцаарай." },
};

export type MoodItem = { id: string; dim: Dimension; good: string; hard: string; goodPic: string; hardPic: string };

/** Not scored: teaches the child how to answer. */
export const PRACTICE: MoodItem = { id: "practice", dim: "joy", good: "Би зайрмагт дуртай.", hard: "Би зайрмагт дургүй.", goodPic: "🍦", hardPic: "🥦" };

export const MOOD_ITEMS: MoodItem[] = [
  { id: "sleep", dim: "body", good: "Би шөнө сайхан унтдаг.", hard: "Би шөнө олон сэрдэг.", goodPic: "😴", hardPic: "🥱" },
  { id: "laugh", dim: "joy", good: "Би их инээдэг.", hard: "Би их уйлдаг.", goodPic: "😄", hardPic: "😢" },
  { id: "play", dim: "friends", good: "Би найзтайгаа тоглодог.", hard: "Би ганцаараа тоглодог.", goodPic: "👫", hardPic: "🧍" },
  { id: "fear", dim: "calm", good: "Би бараг айдаггүй.", hard: "Би их айдаг.", goodPic: "😎", hardPic: "😨" },
  { id: "likeschool", dim: "school", good: "Би сургуульдаа дуртай.", hard: "Би сургуульдаа дургүй.", goodPic: "🏫", hardPic: "😕" },
  { id: "home", dim: "family", good: "Би гэртээ баяртай байдаг.", hard: "Би гэртээ гунигтай байдаг.", goodPic: "🏠", hardPic: "😞" },
  { id: "happy", dim: "joy", good: "Би баяртай байдаг.", hard: "Би гунигтай байдаг.", goodPic: "😊", hardPic: "😔" },
  { id: "energy", dim: "body", good: "Би өглөө сэргэг байдаг.", hard: "Би өглөө ядарсан байдаг.", goodPic: "🌞", hardPic: "😪" },
  { id: "kind", dim: "friends", good: "Хүүхдүүд надад сайн.", hard: "Хүүхдүүд намайг шоолдог.", goodPic: "🤗", hardPic: "😣" },
  { id: "angry", dim: "calm", good: "Би тайван байдаг.", hard: "Би их уурладаг.", goodPic: "😌", hardPic: "😠" },
  { id: "tell", dim: "family", good: "Би аав ээждээ бүхнээ ярьдаг.", hard: "Би аав ээждээ ярьдаггүй.", goodPic: "💬", hardPic: "🤐" },
  { id: "can", dim: "school", good: "Би хичээлээ хийж чаддаг.", hard: "Хичээл надад хэцүү.", goodPic: "💪", hardPic: "😖" },
];

/** good+a lot = 3, good+a little = 2, hard+a little = 1, hard+a lot = 0 */
export type MoodAnswer = { v: 0 | 1 | 2 | 3; side: "left" | "right"; ms: number };
export type MoodAnswers = Record<string, MoodAnswer>;
export type MoodSummary = Partial<Record<Dimension, number>>; // 0–100 per area

/** Keeps only well-formed answers (they come from the browser). */
export function cleanAnswers(raw: unknown): MoodAnswers {
  const out: MoodAnswers = {};
  const src = (raw ?? {}) as Record<string, Partial<MoodAnswer>>;
  for (const { id } of MOOD_ITEMS) {
    const a = src[id];
    if (!a || ![0, 1, 2, 3].includes(a.v as number)) continue;
    out[id] = { v: a.v as MoodAnswer["v"], side: a.side === "right" ? "right" : "left", ms: Math.max(0, Math.min(600000, Math.round(Number(a.ms) || 0))) };
  }
  return out;
}

export function summarize(answers: MoodAnswers): MoodSummary {
  const out: MoodSummary = {};
  for (const d of Object.keys(DIMENSIONS) as Dimension[]) {
    const vs = MOOD_ITEMS.filter((m) => m.dim === d && answers[m.id]).map((m) => answers[m.id].v);
    if (vs.length) out[d] = Math.round((vs.reduce<number>((s, v) => s + v, 0) / (vs.length * 3)) * 100);
  }
  return out;
}

/** Signs that the child tapped through without listening. */
export function looksRushed(answers: MoodAnswers) {
  const list = Object.values(answers);
  if (list.length < MOOD_ITEMS.length) return true;
  const quick = list.filter((a) => a.ms < 1800).length;
  const left = list.filter((a) => a.side === "left").length;
  return quick >= list.length / 2 || left === 0 || left === list.length;
}

export function level(v: number) {
  if (v >= 67) return { key: "good" as const, label: "Сайн", color: "#3ecf8e" };
  if (v >= 34) return { key: "watch" as const, label: "Ажиглах", color: "#ffae1a" };
  return { key: "talk" as const, label: "Ярилцах", color: "#ff6b8b" };
}

/** Several hard areas at once: suggest talking to a professional. */
export const needsSupport = (s: MoodSummary) => Object.values(s).filter((v) => level(v).key === "talk").length >= 3;

/** The answers in plain words, for the AI analysis and for parents. */
export const answerLines = (answers: MoodAnswers) =>
  MOOD_ITEMS.filter((m) => answers[m.id]).map((m) => {
    const { v } = answers[m.id];
    return `${v >= 2 ? m.good : m.hard} (${v === 3 || v === 0 ? "их" : "бага зэрэг"})`;
  });
