// Question types and generators shared by every lesson game and quiz.

export type ChoiceQ = {
  kind: "choice";
  prompt: string;
  visual?: string;
  options: string[];
  answer: number;
  hint?: string;
  /** "bubbles" shows the options as floating balloons to pop. */
  skin?: "bubbles";
};
export type OrderQ = {
  kind: "order";
  prompt: string;
  /** Items in the correct order; the game shuffles them. */
  items: string[];
};
export type MatchQ = {
  kind: "match";
  prompt: string;
  pairs: [string, string][];
};
export type MemoryQ = {
  kind: "memory";
  prompt: string;
  /** Shown for a few seconds, then hidden. */
  show: string[];
  options: string[];
  answer: number;
};
/** Give the bear exactly `target` things. */
export type FeedQ = { kind: "feed"; prompt: string; item: string; target: number; eater: string; visual?: string; hint?: string };
/** Frog on a number line: starts at `from`, must land on `to`. */
export type JumpQ = { kind: "jump"; prompt: string; from: number; to: number; min: number; max: number };
/** Build a word from letter tiles. */
export type SpellQ = { kind: "spell"; prompt: string; word: string; emoji: string; tiles: string[] };
/** Trace a letter or digit with a finger. */
export type TraceQ = { kind: "trace"; prompt: string; glyph: string };
/** Flip cards and find the pairs. */
export type PairsQ = { kind: "pairs"; prompt: string; pairs: [string, string][] };
/** Put every item in the right basket. */
export type SortQ = { kind: "sort"; prompt: string; baskets: { label: string; icon: string }[]; items: { label: string; basket: number }[] };
/** Pay the exact price with notes. */
export type PayQ = { kind: "pay"; prompt: string; item: string; price: number; notes: number[] };
/** Turn the clock hands to the asked time. */
export type ClockQ = { kind: "clock"; prompt: string; hour: number; half: boolean };
/** Listen, then repeat: a drum rhythm (0 = small, 1 = big) or notes (0–7 = до…до). */
export type EchoQ = { kind: "echo"; prompt: string; instrument: "drum" | "piano"; seq: number[] };
/** Mix two paints to get the asked colour. */
export type MixQ = { kind: "mix"; prompt: string; target: string };
/** Movement break with a counter. Not scored. */
export type MoveQ = { kind: "move"; prompt: string; icon: string; count: number };

/** Brush the sand away and tell who is hidden in it. The options are the pictures to choose from. */
export type DigQ = { kind: "dig"; prompt: string; options: string[]; answer: number };
/** Copy a picture made of blocks. One letter per block (see BLOCKS), "." is empty. With `mirror` the right half is missing. */
export type BuildQ = { kind: "build"; prompt: string; goal: string[]; mirror: boolean };
/** Plan a way with arrows, then watch the traveller follow it. Cells are numbered row by row. */
export type PathQ = { kind: "path"; prompt: string; size: number; start: number; goal: number; walls: number[]; who: string; home: string; wall: string };

export type Question =
  | ChoiceQ | OrderQ | MatchQ | MemoryQ | FeedQ | JumpQ | SpellQ | TraceQ | PairsQ | SortQ | PayQ | ClockQ | EchoQ | MixQ | MoveQ
  | DigQ | BuildQ | PathQ;

/** Movement breaks are fun, not a test, so they don't count towards the score. */
export const isScored = (q: Question) => q.kind !== "move";

/** Number + case ending with the right vowel: 3 → "3-аар". */
const BY = ["", "нэгээр", "хоёроор", "гурваар", "дөрвөөр", "таваар", "зургаагаар", "долоогоор", "наймаар", "есөөр", "арваар"];
export const byNum = (n: number) => `${n}-${BY[n].slice(-3)}`;

export const rnd = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** Builds a choice question whose options are the answer plus nearby wrong numbers. */
export function numChoice(
  prompt: string,
  answer: number,
  visual?: string,
  spread = 3,
  min = 0,
): ChoiceQ {
  const set = new Set<number>([answer]);
  let guard = 0;
  while (set.size < 4 && guard++ < 50) {
    const v = answer + rnd(-spread, spread);
    if (v >= min) set.add(v);
  }
  while (set.size < 4) set.add(answer + set.size * 2);
  const options = shuffle([...set]).map(String);
  return { kind: "choice", prompt, visual, options, answer: options.indexOf(String(answer)) };
}

/** Builds a choice question from fixed text options; the first option is correct. */
export function choice(prompt: string, correct: string, wrong: string[], visual?: string, hint?: string): ChoiceQ {
  const options = shuffle([correct, ...wrong]);
  return { kind: "choice", prompt, visual, options, answer: options.indexOf(correct), hint };
}

const OBJECTS = ["🍎", "⭐", "🐑", "🎈", "🐟", "🌸", "🚗", "🍬", "🐤", "⚽"];

export function repeat(e: string, n: number) {
  return Array.from({ length: n }, () => e).join("");
}

// ---------- Math generators ----------

export function countQ(min: number, max: number): ChoiceQ {
  const n = rnd(min, max);
  const e = pick(OBJECTS);
  return numChoice("Хэд байна вэ? Тоолоорой!", n, repeat(e, n), 2);
}

export function addQ(max: number, visual = true): ChoiceQ {
  const a = rnd(0, max - 1);
  const b = rnd(1, Math.max(1, max - a));
  const e = pick(OBJECTS);
  return numChoice(
    `${a} + ${b} = ?`,
    a + b,
    visual && a + b <= 12 ? `${repeat(e, a)} ➕ ${repeat(e, b)}` : undefined,
  );
}

export function subQ(max: number, visual = true): ChoiceQ {
  const a = rnd(2, max);
  const b = rnd(1, a);
  const e = pick(OBJECTS);
  return numChoice(
    `${a} − ${b} = ?`,
    a - b,
    visual && a <= 12 ? `${repeat(e, a - b)}${repeat("❌", b)}` : undefined,
  );
}

export function zeroQ(): ChoiceQ {
  const a = rnd(1, 9);
  const v = rnd(0, 3);
  if (v === 0) return numChoice(`${a} + 0 = ?`, a);
  if (v === 1) return numChoice(`0 + ${a} = ?`, a);
  if (v === 2) return numChoice(`${a} − 0 = ?`, a);
  return numChoice(`${a} − ${a} = ?`, 0);
}

export function commuteQ(): ChoiceQ {
  const a = rnd(1, 8);
  const b = rnd(1, 9 - a + 1);
  return numChoice(`${a} + ${b} = ${b} + ?`, a, "🔄 Байраа солиход нийлбэр өөрчлөгдөхгүй!");
}

export function seqQ(): ChoiceQ {
  const a = rnd(2, 6);
  const b = rnd(1, 4);
  const c = rnd(1, a + b);
  return numChoice(`${a} + ${b} − ${c} = ?`, a + b - c);
}

export function carryQ(): ChoiceQ {
  const a = rnd(6, 9);
  const b = rnd(11 - a, 9);
  return numChoice(`${a} + ${b} = ?`, a + b, undefined, 3, 10);
}

export function evenOddQ(max: number): ChoiceQ {
  const n = rnd(1, max);
  return choice(`${n} тэгш үү, сондгой юу?`, n % 2 === 0 ? "Тэгш" : "Сондгой", [n % 2 === 0 ? "Сондгой" : "Тэгш"], n <= 10 ? repeat("🧦", n) : undefined, "Хос хосоороо үлдэгдэлгүй хуваагдвал тэгш");
}

export function compareQ(max: number): ChoiceQ {
  const a = rnd(0, max);
  const b = Math.random() < 0.2 ? a : rnd(0, max);
  const sign = a > b ? ">" : a < b ? "<" : "=";
  return choice(`${a} ⬜ ${b}  — ямар тэмдэг тавих вэ?`, sign, ["<", ">", "="].filter((s) => s !== sign));
}

export function orderNumsQ(max: number): OrderQ {
  const set = new Set<number>();
  while (set.size < 4) set.add(rnd(0, max));
  return { kind: "order", prompt: "Тоонуудыг багаас нь их рүү дараалуул", items: [...set].sort((x, y) => x - y).map(String) };
}

export function tensQ(): ChoiceQ {
  const a = rnd(1, 6) * 10;
  const b = rnd(1, 9 - a / 10) * 10;
  return Math.random() < 0.5 ? numChoice(`${a} + ${b} = ?`, a + b, undefined, 2, 0) : numChoice(`${a + b} − ${b} = ?`, a, undefined, 2, 0);
}

export function within100Q(): ChoiceQ {
  const a = rnd(10, 60);
  const b = rnd(1, 30);
  return Math.random() < 0.5 ? numChoice(`${a} + ${b} = ?`, a + b, undefined, 5) : numChoice(`${a + b} − ${b} = ?`, a, undefined, 5);
}

export function mulQ(k: number, divide = true): ChoiceQ {
  const b = rnd(1, 10);
  if (!divide || Math.random() < 0.5) {
    return numChoice(`${b} × ${k} = ?`, k * b, k * b <= 20 ? Array.from({ length: b }, () => repeat("🔵", k)).join(" ") : undefined, k);
  }
  return numChoice(`${k * b} ÷ ${k} = ?`, b, undefined, 3, 1);
}

export function moneyQ(): ChoiceQ {
  const notes = [1, 5, 10, 20, 50, 100];
  const n = rnd(2, 3);
  const chosen = Array.from({ length: n }, () => pick(notes.slice(0, 5)));
  const sum = chosen.reduce((s, x) => s + x, 0);
  return numChoice("Нийт хэдэн төгрөг вэ?", sum, chosen.map((x) => `💵${x}₮`).join("  "), 10, 1);
}

const CLOCKS = ["🕐", "🕑", "🕒", "🕓", "🕔", "🕕", "🕖", "🕗", "🕘", "🕙", "🕚", "🕛"];
export function clockQ(): ChoiceQ {
  const h = rnd(1, 12);
  return numChoice("Цаг хэд болж байна вэ?", h, CLOCKS[h - 1], 3, 1);
}

// ---------- Number sense, following the order of the grade 1–2 textbooks ----------

/** Splitting a number into two parts: 7 is 3 and ? */
export function bondQ(min = 2, max = 10): ChoiceQ {
  const n = rnd(min, max), a = rnd(0, n);
  return { ...numChoice(`${n} бол ${a} ба хэд вэ?`, n - a, `${repeat("🔴", a)}${repeat("⬜", n - a)}`, 3), hint: "Цагаан нүднүүдийг тоолоорой." };
}

/** The missing neighbour in a run of three numbers. */
export function neighborQ(max: number): ChoiceQ {
  const a = rnd(0, max - 2), hole = rnd(0, 2);
  const row = [a, a + 1, a + 2];
  return numChoice("Аль тоо дутуу байна вэ?", row[hole], row.map((n, i) => (i === hole ? "❓" : n)).join("   "), 3);
}

const ORDINALS = ["нэгдүгээрт", "хоёрдугаарт", "гуравдугаарт", "дөрөвдүгээрт", "тавдугаарт"];
export function ordinalQ(): ChoiceQ {
  const row = shuffle(["🐶 Нохой", "🐱 Муур", "🐰 Туулай", "🐷 Гахай", "🦌 Буга", "🐻 Баавгай"]).slice(0, 5);
  const i = rnd(0, 4);
  return choice(`Зүүн талаасаа ${ORDINALS[i]} хэн байна вэ?`, row[i], shuffle(row.filter((_, k) => k !== i)).slice(0, 3), row.map((x) => x.split(" ")[0]).join(" "));
}

/** 6 + ? = 9, or ? − 4 = 5 */
export function missingQ(max: number): ChoiceQ {
  const sum = rnd(3, max), a = rnd(1, sum - 1);
  return Math.random() < 0.5
    ? numChoice(`${a} + ❓ = ${sum}. Нуугдсан тоо хэд вэ?`, sum - a)
    : numChoice(`${sum} − ❓ = ${a}. Нуугдсан тоо хэд вэ?`, sum - a);
}

/** How many more / fewer. */
export function diffQ(): ChoiceQ {
  const a = rnd(3, 8), b = rnd(1, a - 1);
  return numChoice("Алим гадилаас хэдээр олон бэ?", a - b, `${repeat("🍎", a)}\n${repeat("🍌", b)}`, 2);
}

export function placeQ(max: 100 | 1000): ChoiceQ {
  if (max === 100) {
    const n = rnd(11, 99);
    return Math.random() < 0.5
      ? choice(`${n} хэдэн аравттай вэ?`, String(Math.floor(n / 10)), wrongDigits(Math.floor(n / 10)))
      : numChoice(`${Math.floor(n / 10)} аравт, ${n % 10} нэгж. Ямар тоо вэ?`, n, undefined, 9, 1);
  }
  const h = rnd(1, 9), t = rnd(1, 9), u = rnd(0, 9), n = h * 100 + t * 10 + u;
  if (Math.random() < 0.5) return choice(`${n} хэдэн зууттай вэ?`, String(h), wrongDigits(h));
  const wrong = [h * 100 + u * 10 + t, t * 100 + h * 10 + u, h * 10 + t, n + 100, n + 10].filter((x) => x !== n);
  return choice(`${h} зуут, ${t} аравт, ${u} нэгж. Ямар тоо вэ?`, String(n), [...new Set(wrong)].slice(0, 3).map(String));
}
const wrongDigits = (d: number) => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d)).slice(0, 3).map(String);

/** Adding and taking away round hundreds and tens within 1000. */
export function within1000Q(): ChoiceQ {
  const step = pick([10, 100]);
  const a = rnd(2, step === 100 ? 6 : 60) * step, b = rnd(1, step === 100 ? 3 : 30) * step;
  const [p, v] = Math.random() < 0.5 ? [`${a} + ${b} = ?`, a + b] : [`${a + b} − ${b} = ?`, a];
  return choice(p, String(v), shuffle([v + step, v - step, v + 2 * step]).map(String));
}

/** Equal groups: the idea behind multiplying. */
export function groupsQ(): ChoiceQ {
  const g = rnd(2, 5), k = rnd(2, 5), e = pick(OBJECTS);
  const visual = Array.from({ length: g }, () => repeat(e, k)).join("\n");
  if (Math.random() < 0.5) {
    return choice("Аль үйлдэл энэ зурагт тохирох вэ?", `${g} × ${k}`, [`${g} + ${k}`, `${g + 1} × ${k}`, `${g} × ${k + 1}`], visual, `Мөр ${g} байна. Мөр бүрд ${k} байна.`);
  }
  return numChoice(`${g} мөр байна. Мөр бүрд ${k} байна. Нийт хэд вэ?`, g * k, visual, 4, 1);
}

/** Sharing equally: the idea behind dividing. */
export function shareQ(): ChoiceQ {
  const kids = rnd(2, 5), each = rnd(1, 5);
  return numChoice(`${kids * each} чихрийг ${kids} хүүхдэд тэнцүү хуваав. Нэг хүүхдэд хэд ногдох вэ?`, each, `${repeat("🍬", kids * each)}\n${repeat("🧒", kids)}`, 3, 1);
}

export function remainderQ(): ChoiceQ {
  const k = rnd(2, 5), q = rnd(2, 5), rest = rnd(1, k - 1), n = k * q + rest;
  return Math.random() < 0.5
    ? numChoice(`${n} чихрийг ${k} хүүхдэд тэнцүү хуваав. Хэдэн чихэр үлдэх вэ?`, rest, repeat("🍬", n), 2)
    : choice(`${n} ÷ ${k} = ?`, `${q}, үлдэгдэл ${rest}`, [`${q + 1}, үлдэгдэл ${rest}`, `${q}, үлдэгдэл ${rest + 1}`, `${q - 1}, үлдэгдэл ${rest}`], repeat("🍬", n));
}

export function doubleQ(): ChoiceQ {
  const n = pick([rnd(11, 14), rnd(2, 4) * 10, rnd(21, 24), rnd(15, 19)]);
  return numChoice(`${n} гэсэн тоог 2 дахин ихэсгэвэл хэд болох вэ?`, n * 2, undefined, 6, 1);
}

/** Pencil measured in paper clips. */
export function clipsQ(): ChoiceQ {
  const n = rnd(3, 8);
  return numChoice("Энэ зураас хэдэн хавчаартай тэнцүү урт вэ?", n, `${repeat("▬", n)}\n${repeat("📎", n)}`, 2, 1);
}

export function lengthQ(): ChoiceQ {
  const a = rnd(2, 9);
  let b = rnd(2, 9);
  if (b === a) b = a + 1;
  const longer = a > b ? "🟥 Улаан" : "🟦 Цэнхэр";
  return choice("Аль нь урт вэ?", longer, [a > b ? "🟦 Цэнхэр" : "🟥 Улаан"], `🟥${repeat("▬", a)}\n🟦${repeat("▬", b)}`);
}

export function perimeterQ(): ChoiceQ {
  if (Math.random() < 0.5) {
    const s = rnd(2, 9);
    return numChoice(`Квадратын нэг тал ${s} см. Хүрээний урт нь хэдэн см вэ?`, s * 4, "🟩", 4, 1);
  }
  const a = rnd(2, 9);
  let b = rnd(2, 9);
  if (b === a) b = a + 1;
  return numChoice(`Тэгш өнцөгтийн талууд ${a} см, ${b} см. Хүрээний урт нь хэдэн см вэ?`, 2 * (a + b), "▭", 4, 1);
}

export function shapeQ(grade: 1 | 2 = 2): ChoiceQ {
  const shapes: [string, string][] = grade === 1
    ? [["🔴", "Дугуй"], ["🟦", "Дөрвөлжин"], ["🔺", "Гурвалжин"], ["⭐", "Од"]]
    : [["🔴", "Дугуй"], ["🟦", "Квадрат"], ["🔺", "Гурвалжин"], ["▭", "Тэгш өнцөгт"]];
  const [v, name] = pick(shapes);
  return choice("Энэ ямар дүрс вэ?", name, shapes.map((x) => x[1]).filter((n) => n !== name), v);
}

export function wordProblemQ(grade: 1 | 2): ChoiceQ {
  const templates = [
    () => { const a = rnd(2, 6), b = rnd(1, 4); return numChoice(`Сараа ${a} алимтай. Ээж нь ${b} алим нэмж өглөө. Сараа хэдэн алимтай болсон бэ?`, a + b, `${repeat("🍎", a)} ➕ ${repeat("🍎", b)}`); },
    () => { const a = rnd(4, 9), b = rnd(1, a - 1); return numChoice(`Модон дээр ${a} шувуу байлаа. ${b} нь нисээд явчихлаа. Хэд үлдсэн бэ?`, a - b, repeat("🐦", a)); },
    () => { const a = rnd(3, 8), b = rnd(1, 5); return numChoice(`Бат ${a} бөмбөгтэй, Болд түүнээс ${byNum(b)} илүү. Болд хэдэн бөмбөгтэй вэ?`, a + b); },
  ];
  if (grade === 2) {
    templates.push(() => { const k = rnd(2, 5), n = rnd(2, 5); return numChoice(`${n} хайрцаг бүрд ${k} харандаа байна. Нийт хэдэн харандаа вэ?`, k * n, Array.from({ length: n }, () => repeat("✏️", k)).join(" "), 4, 1); });
    templates.push(() => { const k = rnd(2, 5), n = rnd(2, 5); return numChoice(`${k * n} чихрийг ${k} хүүхдэд тэнцүү хуваавал нэг нь хэдийг авах вэ?`, n, undefined, 3, 1); });
  }
  return pick(templates)();
}

export function categoryCountQ(): ChoiceQ {
  const a = rnd(1, 5), b = rnd(1, 5);
  const items = shuffle([...Array(a).fill("🍎"), ...Array(b).fill("🍌")]).join("");
  return Math.random() < 0.5 ? numChoice("Хэдэн алим байна вэ?", a, items, 2) : numChoice("Хэдэн гадил байна вэ?", b, items, 2);
}

export function positionQ(): ChoiceQ {
  const qs: [string, string, string, string[]][] = [
    ["🐱📦", "Муур хайрцгийн аль талд байна вэ?", "Зүүн талд", ["Баруун талд", "Дээр", "Дотор"]],
    ["📦🐶", "Нохой хайрцгийн аль талд байна вэ?", "Баруун талд", ["Зүүн талд", "Доор", "Дотор"]],
    ["🐦\n🌳", "Шувуу модны хаана байна вэ?", "Дээр", ["Доор", "Зүүн талд", "Дотор"]],
    ["⚽\n🪑", "Бөмбөг сандлын хаана байна вэ?", "Дээр", ["Доор", "Баруун талд", "Ард"]],
  ];
  const [v, p, c, w] = pick(qs);
  return choice(p, c, w, v);
}

// ---------- Hands-on math ----------

const FEEDERS: [string, string][] = [["🐻", "🍎"], ["🐰", "🥕"], ["🐵", "🍌"], ["🐶", "🦴"], ["🐱", "🐟"], ["🐑", "🌿"]];

export function feedCountQ(min: number, max: number): FeedQ {
  const [eater, item] = pick(FEEDERS);
  const n = rnd(Math.max(1, min), max);
  return { kind: "feed", prompt: `${n} ширхэг өгөөрэй`, eater, item, target: n };
}

export function feedAddQ(max: number): FeedQ {
  const [eater, item] = pick(FEEDERS);
  const a = rnd(1, max - 1);
  const b = rnd(1, max - a);
  return { kind: "feed", prompt: `${a} + ${b} ширхэг өгөөрэй`, eater, item, target: a + b, visual: `${repeat(item, a)} ➕ ${repeat(item, b)}` };
}

export function jumpQ(max: number, op: "+" | "-" = pick(["+", "-"])): JumpQ {
  const a = op === "+" ? rnd(0, max - 1) : rnd(1, max);
  const b = rnd(1, Math.min(9, op === "+" ? max - a : a));
  const to = op === "+" ? a + b : a - b;
  const min = Math.max(0, Math.min(Math.min(a, to) - 1, max - 10));
  return { kind: "jump", prompt: `${a} ${op === "+" ? "+" : "−"} ${b} = ?`, from: a, to, min, max: Math.min(max, min + 10) };
}

export function evenSortQ(max: number): SortQ {
  const even = shuffle(Array.from({ length: Math.floor(max / 2) }, (_, i) => (i + 1) * 2)).slice(0, 3);
  const odd = shuffle(Array.from({ length: Math.ceil(max / 2) }, (_, i) => i * 2 + 1)).slice(0, 3);
  return { kind: "sort", prompt: "Тэгш, сондгой тоог ялга", baskets: [{ label: "Тэгш", icon: "🧦" }, { label: "Сондгой", icon: "☝️" }], items: shuffle([...even.map((n) => ({ label: String(n), basket: 0 })), ...odd.map((n) => ({ label: String(n), basket: 1 }))]) };
}

export function payQ(max: number, limit = max * 3): PayQ {
  const goods = ["🍎", "🍬", "🎈", "✏️", "🧸", "🍦", "🥛", "⚽"];
  const notes = [1, 5, 10, 20, 50].filter((n) => n <= max);
  let price = 0;
  do price = Array.from({ length: rnd(2, 4) }, () => pick(notes)).reduce((t, n) => t + n, 0); while (price > limit);
  return { kind: "pay", prompt: `Яг ${price}₮ төлөөрэй`, item: pick(goods), price, notes };
}

export function setClockQ(half = false): ClockQ {
  const hour = rnd(1, 12);
  const h = half && Math.random() < 0.5;
  return { kind: "clock", hour, half: h, prompt: h ? `Цагийг ${hour} цаг хагаст тавиарай` : `Цагийг ${hour} цагт тавиарай` };
}

export const bubbles = (q: ChoiceQ): ChoiceQ => ({ ...q, skin: "bubbles" });

/** Flip cards: 3 × 4 ↔ 12 (no two cards with the same answer). */
export function mulPairsQ(ks: number[], n = 4): PairsQ {
  const pairs: [string, string][] = [];
  while (pairs.length < n) {
    const k = pick(ks), b = rnd(2, 9), v = String(k * b);
    if (!pairs.some((p) => p[1] === v)) pairs.push([`${b} × ${k}`, v]);
  }
  return { kind: "pairs", prompt: "Үйлдэл, хариуны хосыг ол", pairs };
}

export function addPairsQ(max: number, n = 4): PairsQ {
  const pairs: [string, string][] = [];
  while (pairs.length < n) {
    const a = rnd(1, max - 1), b = rnd(1, max - a), v = String(a + b);
    if (!pairs.some((p) => p[1] === v)) pairs.push([`${a} + ${b}`, v]);
  }
  return { kind: "pairs", prompt: "Үйлдэл, хариуны хосыг ол", pairs };
}

export const sortQ = (prompt: string, a: [string, string, string[]], b: [string, string, string[]], n = 3): SortQ => ({
  kind: "sort", prompt,
  baskets: [{ label: a[0], icon: a[1] }, { label: b[0], icon: b[1] }],
  items: shuffle([...shuffle(a[2]).slice(0, n).map((label) => ({ label, basket: 0 })), ...shuffle(b[2]).slice(0, n).map((label) => ({ label, basket: 1 }))]),
});

export const drumQ = (seq: number[]): EchoQ => ({ kind: "echo", instrument: "drum", seq, prompt: "Сонсоод давтаарай" });
export const pianoQ = (seq: number[]): EchoQ => ({ kind: "echo", instrument: "piano", seq, prompt: "Аяыг сонсоод давтаарай" });
export const moveQ = (prompt: string, icon: string, count: number): MoveQ => ({ kind: "move", prompt, icon, count });

// ---------- Mongolian language helpers ----------

export const WORDS: Record<string, [string, string][]> = {
  А: [["алим", "🍎"], ["аав", "👨"], ["аяга", "🍵"], ["анааш", "🦒"]],
  Э: [["ээж", "👩"], ["эмч", "🧑‍⚕️"], ["эмээ", "👵"]],
  И: [["илжиг", "🫏"], ["ишиг", "🐐"]],
  О: [["од", "⭐"], ["оймс", "🧦"], ["онгоц", "✈️"]],
  У: [["ус", "💧"], ["уул", "⛰️"], ["унага", "🐴"]],
  Ө: [["өндөг", "🥚"], ["өвөө", "👴"], ["өд", "🪶"]],
  Ү: [["үхэр", "🐄"], ["үүл", "☁️"], ["үзэг", "🖊️"]],
  М: [["морь", "🐎"], ["мод", "🌳"], ["муур", "🐱"], ["мөөг", "🍄"]],
  Н: [["нар", "☀️"], ["нохой", "🐕"], ["ном", "📖"], ["нүд", "👁️"]],
  Л: [["лаа", "🕯️"], ["лууван", "🥕"], ["луу", "🐉"]],
  С: [["сар", "🌙"], ["сүү", "🥛"], ["сандал", "🪑"], ["савар", "🐾"]],
  Ш: [["шувуу", "🐦"], ["шүд", "🦷"], ["шоо", "🎲"], ["шоргоолж", "🐜"]],
  Х: [["хонь", "🐑"], ["хулгана", "🐭"], ["хаалга", "🚪"], ["хамар", "👃"]],
  Р: [["радио", "📻"], ["робот", "🤖"]],
  В: [["ваар", "🏺"], ["вагон", "🚃"]],
  Д: [["дэвтэр", "📓"], ["дугуй", "🚲"], ["дуу", "🎵"]],
  Г: [["гар", "✋"], ["гутал", "👢"], ["гахай", "🐷"], ["гэр", "🛖"]],
  Т: [["тэмээ", "🐫"], ["тахиа", "🐔"], ["туулай", "🐰"], ["түлхүүр", "🔑"]],
  Б: [["бөмбөг", "⚽"], ["баавгай", "🐻"], ["бороо", "🌧️"], ["бэлэг", "🎁"]],
  З: [["загас", "🐟"], ["заан", "🐘"], ["зөгий", "🐝"]],
  Ц: [["цас", "❄️"], ["цэцэг", "🌸"], ["цүнх", "🎒"], ["цаг", "⏰"]],
  Ж: [["жимс", "🍇"], ["жүрж", "🍊"]],
  Ч: [["чихэр", "🍬"], ["чоно", "🐺"], ["чих", "👂"]],
  Я: [["ямаа", "🐐"], ["ялаа", "🪰"], ["яс", "🦴"]],
  Е: [["ес", "9️⃣"], ["еэвэн", "🥮"]],
  Ё: [["ёотон", "🧊"]],
  Ю: [["юүдэн", "🧥"]],
  П: [["пицца", "🍕"], ["пүүз", "👟"]],
  К: [["кино", "🎬"], ["компьютер", "💻"], ["какао", "☕"]],
  Ф: [["фото", "📷"], ["футбол", "⚽"]],
};

/** Words with a clear picture. Letter lessons only use the ones whose letters were already taught. */
const PICTURE_WORDS: [string, string][] = [
  ["ам", "👄"], ["эм", "💊"], ["ус", "💧"], ["сүү", "🥛"], ["мөс", "🧊"], ["сум", "🏹"], ["оймс", "🧦"],
  ["сар", "🌙"], ["ор", "🛏️"], ["муур", "🐱"], ["үхэр", "🐄"], ["мах", "🍖"], ["хөрөө", "🪚"], ["сэрээ", "🍴"], ["сүх", "🪓"], ["хамар", "👃"], ["самар", "🌰"], ["аав", "👨"], ["өвөө", "👴"], ["ваар", "🏺"], ["хэрэм", "🐿️"],
  ["нар", "☀️"], ["ном", "📖"], ["уул", "⛰️"], ["үүл", "☁️"], ["лаа", "🕯️"], ["луу", "🐉"], ["шоо", "🎲"], ["шувуу", "🐦"], ["алим", "🍎"], ["хулуу", "🎃"], ["лууван", "🥕"], ["шүхэр", "☂️"], ["хун", "🦢"],
  ["од", "⭐"], ["өд", "🪶"], ["мод", "🌳"], ["шүд", "🦷"], ["нүд", "👁️"], ["дуу", "🎵"], ["бар", "🐅"], ["сандал", "🪑"], ["бороо", "🌧️"],
  ["гар", "✋"], ["гэр", "🛖"], ["морь", "🐎"], ["хонь", "🐑"], ["тэмээ", "🐫"], ["гутал", "👢"], ["нохой", "🐕"], ["могой", "🐍"], ["өндөг", "🥚"], ["дугуй", "🚲"], ["тахиа", "🐔"], ["мөөг", "🍄"], ["үнэг", "🦊"], ["буга", "🦌"], ["гахай", "🐷"], ["туулай", "🐰"], ["таваг", "🍽️"],
  ["цас", "❄️"], ["цаг", "⏰"], ["чих", "👂"], ["чоно", "🐺"], ["цэцэг", "🌸"], ["чихэр", "🍬"], ["онгоц", "✈️"], ["навч", "🍃"], ["цүнх", "🎒"], ["эмч", "🧑‍⚕️"],
  ["ээж", "👩"], ["заан", "🐘"], ["загас", "🐟"], ["зөгий", "🐝"], ["жимс", "🍇"], ["жүрж", "🍊"], ["зараа", "🦔"], ["бөгж", "💍"], ["аалз", "🕷️"], ["үзэг", "🖊️"],
  ["ямаа", "🐐"], ["аяга", "🍵"], ["ялаа", "🪰"], ["яс", "🦴"], ["аянга", "⚡"], ["еэвэн", "🥮"],
  ["кино", "🎬"], ["пицца", "🍕"], ["панда", "🐼"], ["фото", "📷"], ["цирк", "🎪"], ["робот", "🤖"],
];
const SPELL_EASY = PICTURE_WORDS.filter(([w]) => w.length <= 3);
const SPELL_HARD = PICTURE_WORDS.filter(([w]) => w.length === 4 || w.length === 5);

/** Order in which the grade 1 Mongolian textbook teaches the letters. */
const TAUGHT = "аэиоуөүйымсрхвлншдбгтьцчзжяеёъюпкфщ";
const taughtBy = (letters: string[]) => TAUGHT.slice(0, Math.max(...letters.map((l) => TAUGHT.indexOf(l.toLowerCase()))) + 1);

export const VOWELS = ["А", "Э", "И", "О", "У", "Ө", "Ү"];

const both = (L: string) => `${L} ${L.toLowerCase()}`;

/** "Which picture starts with letter Л?" or "What letter does this word start with?" */
export function letterQ(letters: string[]): ChoiceQ {
  const L = pick(letters);
  const [word, emoji] = pick(WORDS[L]);
  const known = [...taughtBy(letters).toUpperCase()].filter((k) => WORDS[k] && k !== L);
  const others = shuffle(known);
  if (Math.random() < 0.5) {
    return choice(`«${word}» гэдэг үг ямар үсгээр эхэлдэг вэ?`, both(L), others.slice(0, 3).map(both), emoji);
  }
  const wrong = others.slice(0, 3).map((k) => {
    const [w, e] = pick(WORDS[k]);
    return `${e} ${w}`;
  });
  return choice(`${L} үсгээр эхэлдэг үгийг ол`, `${emoji} ${word}`, wrong, both(L));
}

/** Joining a consonant and a vowel: "муур" starts with му. */
export function syllableQ(letters: string[]): ChoiceQ {
  const low = letters.map((l) => l.toLowerCase());
  const pool = PICTURE_WORDS.filter(([w]) => low.includes(w[0]) && VOWELS.includes(w[1]?.toUpperCase()));
  const [w, e] = pick(pool);
  const wrong = shuffle(VOWELS.map((v) => v.toLowerCase()).filter((v) => v !== w[1])).slice(0, 3).map((v) => w[0] + v);
  return choice(`«${w}» гэдэг үг юугаар эхэлдэг вэ?`, w.slice(0, 2), wrong, e);
}

export const traceQ = (glyph: string): TraceQ => ({ kind: "trace", glyph, prompt: /\d/.test(glyph) ? `${glyph} гэж бичээрэй` : `${glyph} үсгийг бичээрэй` });

const ALPHABET = [..."абвгдеёжзийклмноөпрстуүфхцчшыьэюя"];
const spell = ([word, emoji]: [string, string], extra: number, from: string[] = ALPHABET): SpellQ => {
  const letters = [...word];
  const more = shuffle(from.filter((c) => !letters.includes(c))).slice(0, extra);
  return { kind: "spell", prompt: "Үсгээр үг угсраарай", word, emoji, tiles: shuffle([...letters, ...more]) };
};
export const spellQ = (hard = false): SpellQ => (hard ? spell(pick(SPELL_HARD), 3) : spell(pick(SPELL_EASY), 2));

/** Flip cards: picture ↔ word. */
export function wordPairsQ(letters?: string[], n = 4): PairsQ {
  const pool = shuffle((letters ?? Object.keys(WORDS)).flatMap((L) => WORDS[L]));
  const pairs: [string, string][] = [];
  for (const [w, e] of pool) {
    if (pairs.length === n) break;
    if (!pairs.some((p) => p[0] === e)) pairs.push([e, w]);
  }
  return { kind: "pairs", prompt: "Зураг, үгийн хосыг ол", pairs };
}

/** A whole letter lesson: trace, hear, join, match and build, using only letters taught so far. */
export function letterLesson(letters: string[]): Question[] {
  const known = taughtBy(letters);
  const low = letters.map((l) => l.toLowerCase());
  const readable = PICTURE_WORDS.filter(([w]) => [...w].every((c) => known.includes(c)));
  const fresh = shuffle(readable.filter(([w]) => [...w].some((c) => low.includes(c))));
  const pairWords = [...fresh, ...shuffle(readable.filter((x) => !fresh.includes(x)))].slice(0, 4);
  const extra = [...known].filter((c) => !"йыьъ".includes(c));
  const canJoin = PICTURE_WORDS.some(([w]) => low.includes(w[0]) && VOWELS.includes(w[1]?.toUpperCase()));
  return [
    ...letters.slice(0, 3).map(traceQ),
    ...many(2, () => letterQ(letters)),
    ...(canJoin ? many(2, () => syllableQ(letters)) : []),
    { kind: "pairs", prompt: "Зураг, үгийн хосыг ол", pairs: pairWords.map(([w, e]) => [e, w]) },
    ...fresh.filter(([w]) => w.length <= 5).slice(0, 2).map((x) => spell(x, 2, extra)),
  ];
}

const DIPHTHONGS: [string, string, string][] = [["нохой", "🐕", "ой"], ["могой", "🐍", "ой"], ["гахай", "🐷", "ай"], ["туулай", "🐰", "ай"], ["баавгай", "🐻", "ай"], ["дугуй", "🚲", "уй"], ["мэлхий", "🐸", "ий"], ["эрвээхий", "🦋", "ий"], ["оймс", "🧦", "ой"]];
export function diphthongQ(): ChoiceQ {
  const [w, e, d] = pick(DIPHTHONGS);
  return choice(`«${w}» гэдэг үгэнд аль нь байна вэ?`, d, shuffle(["ай", "ой", "уй", "ий"].filter((x) => x !== d)).slice(0, 3), e);
}

export function vowelQ(): ChoiceQ {
  const v = pick(VOWELS);
  const cons = shuffle(["М", "Н", "Л", "С", "Х", "Б", "Г", "Т", "Д"]).slice(0, 3);
  return { ...choice("Эгшиг үсгийг ол", both(v), cons.map(both), undefined, "Эгшиг үсгийг дуулж болдог."), skin: "bubbles" };
}

export function vowelSortQ(): SortQ {
  const v = shuffle(VOWELS).slice(0, 3);
  const c = shuffle(["М", "Н", "Л", "С", "Х", "Б", "Г", "Т", "Д", "Р"]).slice(0, 3);
  return { kind: "sort", prompt: "Эгшиг, гийгүүлэгчийг ялга", baskets: [{ label: "Эгшиг", icon: "🎵" }, { label: "Гийгүүлэгч", icon: "🧺" }], items: shuffle([...v.map((x) => ({ label: both(x), basket: 0 })), ...c.map((x) => ({ label: both(x), basket: 1 }))]) };
}

const LONG: [string, string][] = [["аав", "👨"], ["ээж", "👩"], ["үүл", "☁️"], ["муур", "🐱"], ["заан", "🐘"], ["сүү", "🥛"], ["шоо", "🎲"], ["уул", "⛰️"]];
const SHORT: [string, string][] = [["нар", "☀️"], ["мод", "🌳"], ["ус", "💧"], ["гар", "✋"], ["цас", "❄️"], ["ном", "📖"], ["од", "⭐"]];

export function longVowelQ(): ChoiceQ {
  const [w, e] = pick(LONG);
  return choice("Урт эгшигтэй үгийг ол", `${e} ${w}`, shuffle(SHORT).slice(0, 3).map(([x, y]) => `${y} ${x}`), undefined, `«${w}» гэж сунгаж хэлээрэй.`);
}

export function longVowelSortQ(): SortQ {
  return { kind: "sort", prompt: "Урт, богино эгшигтэй үгийг ялга", baskets: [{ label: "Урт", icon: "🐍" }, { label: "Богино", icon: "🐛" }], items: shuffle([...shuffle(LONG).slice(0, 3).map(([w, e]) => ({ label: `${e} ${w}`, basket: 0 })), ...shuffle(SHORT).slice(0, 3).map(([w, e]) => ({ label: `${e} ${w}`, basket: 1 }))]) };
}

export function sentenceQ(sentences: string[]): OrderQ {
  const s = pick(sentences);
  return { kind: "order", prompt: "Үгсийг дараалуулж өгүүлбэр болго", items: s.split(" ") };
}

export function alphaOrderQ(): OrderQ {
  const pool = ["Алим", "Бөмбөг", "Гутал", "Дэвтэр", "Загас", "Морь", "Нар", "Од", "Сар", "Тэмээ", "Ус", "Хонь", "Цас", "Чоно", "Шувуу", "Ямаа"];
  const items = shuffle(pool).slice(0, 4);
  return { kind: "order", prompt: "Үгсийг цагаан толгойн дарааллаар байрлуул", items: items.sort((a, b) => a.localeCompare(b, "mn")) };
}

// ---------- Attention / memory ----------

export function memoryQ(n: number): MemoryQ {
  const pool = shuffle(["🍎", "🐶", "🚗", "⭐", "🎈", "🐟", "🌸", "⚽", "🍌", "🐱", "🌙", "🎁"]);
  const show = pool.slice(0, n);
  const target = pick(show);
  const options = shuffle([target, ...pool.slice(n, n + 3)]);
  return { kind: "memory", prompt: "Сайн хараад санаарай! Аль нь байсан бэ?", show, options, answer: options.indexOf(target) };
}

/** Runs a generator n times, avoiding the same question twice where it can. */
export function many<T extends Question>(n: number, gen: () => T): T[] {
  const out: T[] = [];
  const seen = new Set<string>();
  for (let guard = 0; out.length < n && guard < n * 12; guard++) {
    const q = gen();
    const key = q.kind === "choice" ? `${q.prompt}|${q.visual ?? ""}` : JSON.stringify(q);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  while (out.length < n) out.push(gen());
  return out;
}

/** Picks n random questions from a fixed bank (re-shuffling options each time). */
export function fromBank(bank: (() => Question)[], n: number): Question[] {
  return shuffle(bank).slice(0, n).map((f) => f());
}
