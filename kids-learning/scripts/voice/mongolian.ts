// Writes what a person would say: numbers and letter names in Mongolian words.
// Only the clip-making script needs this; on the site the same text keeps its digits.

const ONES = ["тэг", "нэг", "хоёр", "гурав", "дөрөв", "тав", "зургаа", "долоо", "найм", "ес"];
const ONES_N = ["тэг", "нэг", "хоёр", "гурван", "дөрвөн", "таван", "зургаан", "долоон", "найман", "есөн"];
const TENS = ["", "арав", "хорь", "гуч", "дөч", "тавь", "жар", "дал", "ная", "ер"];
const TENS_N = ["", "арван", "хорин", "гучин", "дөчин", "тавин", "жаран", "далан", "наян", "ерэн"];

/** 0–199. `before` = the form used in front of a noun: 3 → гурав, but гурван алим. */
export function number(n: number, before = false): string {
  if (!Number.isInteger(n) || n < 0 || n > 199) throw new Error(`No words for ${n}`);
  if (n >= 100) return n === 100 ? (before ? "зуун" : "зуу") : `зуун ${number(n - 100, before)}`;
  const t = Math.floor(n / 10), u = n % 10;
  if (!t) return (before ? ONES_N : ONES)[u];
  return u ? `${TENS_N[t]} ${(before ? ONES_N : ONES)[u]}` : (before ? TENS_N : TENS)[t];
}

// Words that count things, so the number in front takes its other form.
const NOUN = /^\s(?:ширхэг|алим|бөмбөг|шувуу|аяга|цаг|төгрөг|аравт(?!аар)|нэгж|секунд|хөл|тоот)/;
// The last word of a number with its ending: 42-оос → дөчин хоёроос, 42-ыг → дөчин хоёрыг.
const FROM: Record<string, string> = {
  тэг: "тэгээс", нэг: "нэгээс", хоёр: "хоёроос", гурав: "гурваас", дөрөв: "дөрвөөс", тав: "таваас", зургаа: "зургаагаас", долоо: "долоогоос", найм: "наймаас", ес: "есөөс",
  арав: "арваас", хорь: "хориос", гуч: "гучаас", дөч: "дөчөөс", тавь: "тавиас", жар: "жараас", дал: "далаас", ная: "наяас", ер: "ерээс", зуу: "зуугаас",
};
const OBJECT: Record<string, string> = {
  тэг: "тэгийг", нэг: "нэгийг", хоёр: "хоёрыг", гурав: "гурвыг", дөрөв: "дөрвийг", тав: "тавыг", зургаа: "зургааг", долоо: "долоог", найм: "наймыг", ес: "есийг",
  арав: "арвыг", хорь: "хорийг", гуч: "гучийг", дөч: "дөчийг", тавь: "тавийг", жар: "жарыг", дал: "далыг", ная: "наяыг", ер: "ерийг", зуу: "зууг",
};
const ENDED: Record<string, string> = {
  "5-ын": "тавын", "1-ээр": "нэгээр", "2-оор": "хоёроор", "3-аар": "гурваар", "4-өөр": "дөрвөөр", "5-аар": "таваар", "9-ийн": "есийн",
};
function ended(w: string) {
  if (ENDED[w]) return ENDED[w];
  const [n, end] = w.split("-"), words = number(+n).split(" "), last = words.pop()!;
  const said = /^(?:аас|ээс|оос|өөс)$/.test(end) ? FROM[last] : /^(?:ыг|ийг|г)$/.test(end) ? OBJECT[last] : undefined;
  if (!said) throw new Error(`No words for ${w}`);
  return [...words, said].join(" ");
}
// The way the owner says them in the recordings.
const LETTERS: Record<string, string> = {
  Б: "бэ", В: "вэ", Г: "гэ", Д: "дэ", Ж: "жэ", З: "зэ", Й: "хагас и", К: "ка", Л: "эл", М: "эм", Н: "эн", П: "пэ", Р: "эр", С: "эс", Т: "тэ",
  Ф: "эф", Х: "хэ", Ц: "цэ", Ч: "чэ", Ш: "эш", Щ: "шчэ", Ъ: "хатуугийн тэмдэг", Ь: "зөөлний тэмдэг",
};
// Written one way, said another (as the owner says them in the recordings). The site's text keeps its spelling.
const SAID: [RegExp, string][] = [[/(?<![А-Яа-яЁёӨөҮү])([Гг])араг/g, "$1ариг"]];
const FIXED: Record<string, string> = {
  // Saying the sign's name would give the answer away.
  "Ь ямар тэмдэг вэ?": "Энэ ямар тэмдэг вэ?",
  "Ъ ямар тэмдэг вэ?": "Энэ ямар тэмдэг вэ?",
  "Ъ, Ь тэмдэг. Ь — зөөлний тэмдэг: морь, хонь.": "Хатуу, зөөлний тэмдэг. Морь, хонь гэдэг үгэнд зөөлний тэмдэг бий.",
  "Аль нь өндөр (нарийн) дуу вэ?": "Аль нь өндөр, нарийн дуу вэ?",
  "Аль нь нам (бүдүүн) дуу вэ?": "Аль нь нам, бүдүүн дуу вэ?",
  "Дөрөвт + дөрөвт + хагас ноот. Нийт хэдэн тоолол вэ?": "Дөрөвт, дөрөвт, хагас ноот. Нийт хэдэн тоолол вэ?",
};

export function spokenWords(text: string): string {
  if (FIXED[text]) return FIXED[text];
  let out = text
    .replace(/(\d+)–(\d+)/g, (_, a, b) => `${number(+a)}ээс ${number(+b)}`)
    .replace(/\d+-[а-яөү]+/g, ended)
    .replace(/\d+/g, (d, at: number, all: string) => number(+d, NOUN.test(all.slice(at + d.length))))
    .replace(/(?<![А-Яа-яЁёӨөҮү])[бвгджзйклмнпрстфхцчшщъь](?![А-Яа-яЁёӨөҮү])/gi, (c, at: number, all: string) =>
      // "л" and "ч" in a sentence are words of their own (бараг л, юу ч), unless the letter is what it is about.
      /[лч]/.test(c) && !/үсэг нь $/.test(all.slice(0, at)) ? c : LETTERS[c.toUpperCase()])
    .replace(/\s*[—–]\s*/g, ", ").replace(/[()]/g, ", ").replace(/\s*\/\s*/g, ", ")
    .replace(/\.{2,}/g, ".").replace(/НЭГ-хоёр-гурав/, "нэг, хоёр, гурав")
    .replace(/\s+([,.!?])/g, "$1").replace(/,\s*(?=[,.!?])/g, "").replace(/\s+/g, " ").trim();
  for (const [written, said] of SAID) out = out.replace(written, said);
  if (/[^А-Яа-яЁёӨөҮү ,.:!?-]/.test(out)) throw new Error(`Cannot be read aloud: ${out}`);
  // Syllables written in capitals (МА) are read as words; every sentence starts with a capital.
  return out.replace(/[А-ЯЁӨҮ]{2,}/g, (w) => w.toLowerCase()).replace(/(^|[.!?] )([а-яёөү])/g, (_, a, b) => a + b.toUpperCase());
}
