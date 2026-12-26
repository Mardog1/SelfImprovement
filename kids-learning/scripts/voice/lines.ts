// Lists every sentence the grade 1 lessons and the four games say, for the owner's voice.
//   npm run voice:lines          writes voice-lines.json (not committed)
// Run it again after changing lessons: only new sentences then need new clips.
import { readFileSync, writeFileSync } from "node:fs";
import { LESSONS, SUBJECTS, lessonsFor, type SubjectId } from "../../src/lib/curriculum";
import { CHEERS, RESULTS, RETRY } from "../../src/lib/cheers";
import { LAND } from "../../src/lib/land";
import { from, object } from "../../src/lib/numbers";
import { toSpeech } from "../../src/lib/speech";
import { clipKey, clipsFor, sentences } from "../../src/lib/voice";
import { spokenWords } from "./mongolian";

type Mood = "яриа" | "асуулт" | "баяртай" | "тайлбар";
const lines = new Map<string, { text: string; say: string; mood: Mood }>();
const has = (k: string) => lines.has(k);
const moodOf = (t: string): Mood => (/\?$/.test(t) ? "асуулт" : /!$/.test(t) && t.length < 40 ? "баяртай" : "тайлбар");

function add(text: string, mood = moodOf(text)) {
  const key = clipKey(text), old = lines.get(key);
  if (old && old.text !== text) throw new Error(`Two texts share a clip name: ${old.text} / ${text}`);
  if (!old) lines.set(key, { text, say: spokenWords(text), mood });
}
/** Adds a sentence as it is written on the site. */
const line = (text: string, mood?: Mood) => { const t = toSpeech(text); if (t) add(t, mood); };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---- parts that long number questions are joined from ----
for (const n of range(0, 100)) {
  add(`${n},`, "асуулт");
  add(`${n}. Ямар тэмдэг тавих вэ?`, "асуулт");
  add(`${n} дээр нэмэх нь`, "асуулт");
  add(`${from(n)},`, "асуулт");
  add(`${object(n)} хасвал хэд вэ?`, "асуулт");
  add(`${n} хэд вэ?`, "асуулт");
}
for (const n of range(0, 20)) {
  add(`${n} дээр хэдийг нэмбэл`, "асуулт");
  add(`${from(n)} хэдийг хасвал`, "асуулт");
  add(`${n} болох вэ?`, "асуулт");
}
for (const n of range(0, 9)) { add(`${n} аравт,`, "асуулт"); add(`${n} нэгж.`, "асуулт"); }
add("Нуугдсан тоо хэд вэ?");
add("Ямар тоо вэ?");
// Small sums sound best in one breath.
for (const a of range(0, 20)) for (const b of range(0, 20)) {
  if (a + b <= 20) add(`${a} дээр нэмэх нь ${b} хэд вэ?`);
  if (a >= b) add(`${from(a)} ${object(b)} хасвал хэд вэ?`);
}

// ---- lessons ----
const grade1 = LESSONS.filter((l) => l.grade === 1);
const numbered = /\d/;
for (const l of grade1) {
  line(`${l.title}. ${l.intro}`, "тайлбар");
  // The questions are random: draw until a long run brings nothing new.
  for (let quiet = 0; quiet < 1500; quiet++) for (const q of l.make()) {
    for (const t of [q.prompt, "hint" in q ? q.hint : undefined]) {
      if (!t) continue;
      const s = toSpeech(t);
      if (!s || clipsFor(s, has)) continue;
      // A story with numbers in two sentences is joined from its sentences.
      const parts = numbered.test(s) && (s.match(/\d+/g)?.length ?? 0) > 1 ? sentences(s) : [s];
      for (const p of parts) if (!clipsFor(p, has)) add(p);
      quiet = 0;
    }
  }
}
for (const s of Object.keys(SUBJECTS) as SubjectId[]) if (lessonsFor(1, s).length) line(`${SUBJECTS[s].name}: сорил. Сурсан бүхнээ шалгацгаая!`, "тайлбар");

// ---- praise and help while playing ----
for (const t of [...CHEERS, ...RESULTS]) line(t, "баяртай");
for (const t of RETRY) line(t, "яриа");
for (const t of [
  "Арай цөөн байна. Дахиад өг.", "Арай олон байна. Буцааж ав.", "Шар навчнаас баруун тийш үсэр.", "Шар навчнаас зүүн тийш үсэр.",
  "Үсгийн бүх зураасыг дүүргээрэй.", "Саарал зураасаа дагаарай.", "Мөнгө дутуу байна.", "Мөнгө илүү байна. Буцааж ав.",
  "Хагас үед урт зүү 6 дээр байдаг.", "Богино улаан зүү цагийг заадаг.", "Дахин сонсоорой.",
]) line(t, "яриа");
for (const c of "абвгдеёжзийклмноөпрстуүфхцчшыьэюя") line(`Дараагийн үсэг нь «${c}».`, "яриа");
for (const l of LAND) line(l.name, "яриа");
line("Сайн уу! Хамтдаа тоглоё.", "баяртай");

// ---- the four games: their sentences are read from the game files themselves ----
const game = (name: string) => readFileSync(`public/games/${name}.html`, "utf8");
const quoted = (code: string) => [...code.matchAll(/'([^'\n]*)'/g)].map((m) => m[1]).filter((t) => /[а-яөү]/i.test(t));
const between = (code: string, re: RegExp) => { const m = code.match(re); if (!m) throw new Error(`Not found in a game: ${re}`); return m[1]; };

for (const t of quoted(between(game("robot-injener"), /const SAY=\{(.*?)\};/))) line(t);
const minds = game("uhaant-naizuud");
for (const m of minds.matchAll(/ask:'([^']+)'/g)) line(m[1]);
for (const t of quoted(between(minds, /S\.ask=(.*?);/))) line(t);
const chess = game("shatar-daam");
for (const m of chess.matchAll(/(?:say|ask):'([^']+)'/g)) line(m[1]);
line(between(chess, /const GET='([^']+)'/));
for (const t of ["Тэнцлээ!", "Цагаан яллаа!", "Хар яллаа!", "Чи яллаа!", ...["Туулай", "Үнэг", "Баавгай"].map((n) => `${n} яллаа. Дахиад тоглох уу?`),
  "Болгоомжтой! Мад болох гээд байна.", "Болгоомжтой! Харын хүү түрүүлэх нь.", "Илүү сайн нүүдэл байна. Хайгаад үз!"]) line(t, "яриа");
for (const m of between(chess, /const NAMES=(\{.*?\});/).matchAll(/'([а-яөү]+)'/g)) line(`Болгоомжтой! ${m[1][0].toUpperCase()}${m[1].slice(1)} чинь идэгдэнэ.`, "яриа");
const sums = game("hurdan-too");
const ways = between(sums, /const WAYS=\[([\s\S]*?)\{id:'near',g:2/) + between(sums, /function splitSteps(.*?)\n/);
for (const m of ways.matchAll(/(?:,|\()'([^'\n]*[а-яөү][^'\n]*[.?])'\)/g)) add(m[1]);
for (const n of range(11, 16)) line(`Одоо ${n} хүртэл нэм.`);
for (const t of ["Одоо өөрөө бод.", "Аргаа сурлаа! Одоо уралдъя.", "Сайн бодлоо!", "Шинэ рекорд!", "Яарах хэрэггүй. Зөв бодвол морь хурдан давхина.", "Рекордтойгоо тэнцлээ!", "Сайхан давхилаа!"]) line(t);

// ---- proof: a long random play-through where everything must have a clip ----
let checked = 0;
for (const l of grade1) for (let i = 0; i < 400; i++) for (const q of l.make()) {
  for (const t of [q.prompt, "hint" in q ? q.hint : undefined]) if (t) {
    checked++;
    if (!clipsFor(toSpeech(t), has)) throw new Error(`${l.id} has no clip for: ${toSpeech(t)}`);
  }
}
writeFileSync("voice-lines.json", JSON.stringify(Object.fromEntries(lines), null, 1));
console.log(`${lines.size} clips, ${checked} questions checked`);
