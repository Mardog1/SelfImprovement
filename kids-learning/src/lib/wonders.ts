// "Гайхалтай ертөнц": lessons outside the textbooks, built on what children of 6–7 like.
// Many of these children cannot read yet and there are no voice clips for these lessons,
// so the tasks have to be clear from the pictures. No characters or brands of others.

import { DINO, DINO_NAMES } from "./dinos";
import {
  type BuildQ, type DigQ, type OrderQ, type PathQ, type Question, type SortQ,
  choice, drumQ, fromBank, jumpQ, many, moveQ, numChoice, pianoQ, pick, repeat, rnd, shuffle, sortQ, subQ,
} from "./games";

type Grade = 1 | 2;
export type Wonder = { id: string; icon: string; title: string; goal: string; intro: string; make: (g: Grade) => Question[] };

// ---------- Generators ----------

export function digQ(animals: string[]): DigQ {
  const options = shuffle(animals).slice(0, 3);
  return { kind: "dig", prompt: "Элсийг арчаад хэн болохыг ол", options, answer: rnd(0, options.length - 1) };
}

/** Two digs that share no animal. */
function digTwice(animals: string[]) {
  const all = shuffle(animals);
  return [digQ(all.slice(0, 3)), digQ(all.slice(3, 6))];
}

const PICTURES: Record<"small" | "big" | "halves", string[][]> = {
  small: [
    [".r.", "rrr", "www", "wbw"], // house
    ["g.g", "ggg", "gkg", "ggg"], // frog
    [".y.", "yry", ".y.", ".g."], // flower
    ["bbb", "kbk", "bbb", "b.b"], // robot
    [".w.", "www", "wbw", "r.r"], // rocket
  ],
  big: [
    ["..r..", ".rrr.", "wwwww", "wbwbw", "wwnww"], // house
    ["o...o", "ooooo", "okoko", "oowoo", ".ooo."], // cat
    ["..g..", ".ggg.", "ggrgg", "..n..", "..n.."], // tree
    ["..w..", ".wbw.", ".www.", "rwwwr", "..y.."], // rocket
    ["g.g.g", "ggggg", "gkgkg", "ggggg", "g...g"], // little monster
  ],
  halves: [
    ["r..r", "rrrr", "rrrr", ".rr."], // heart
    ["p..p", "pppp", "pyyp", "p..p"], // butterfly
    [".gg.", "gkkg", "gggg", "g..g"], // frog
    [".rr.", "rwwr", "wwww", ".ww."], // mushroom
  ],
};
/** The left half of these six-wide pictures is given. */
const WIDE_HALVES = [
  ["p....p", "pp..pp", "ppyypp", "ppyypp", "p.yy.p"], // butterfly
  [".r..r.", "rrrrrr", "rrrrrr", ".rrrr.", "..rr.."], // heart
  ["..bb..", ".bbbb.", "bkbbkb", "bbbbbb", "b.bb.b"], // robot
  ["y....y", "yyyyyy", "ykyyky", "yyrryy", ".yyyy."], // fox
];
const copyQs = (g: Grade, n: number) => shuffle(PICTURES[g === 1 ? "small" : "big"]).slice(0, n).map((goal): BuildQ => ({ kind: "build", prompt: "Яг ийм зүйл барь", goal, mirror: false }));
const mirrorQs = (g: Grade, n: number) => shuffle(g === 1 ? PICTURES.halves : WIDE_HALVES).slice(0, n).map((goal): BuildQ => ({ kind: "build", prompt: "Нөгөө талыг нь адилхан барь", goal, mirror: true }));

/** The four ways to walk on a square board of `size` × `size` cells. */
export type Step = "up" | "down" | "left" | "right";
export function stepFrom(cell: number, step: Step, size: number): number | null {
  const x = cell % size + (step === "right" ? 1 : step === "left" ? -1 : 0);
  const y = Math.floor(cell / size) + (step === "down" ? 1 : step === "up" ? -1 : 0);
  return x < 0 || y < 0 || x >= size || y >= size ? null : y * size + x;
}

/** How many steps each cell is from `start`; cells that cannot be reached are missing. */
function distances(start: number, walls: number[], size: number) {
  const far = new Map([[start, 0]]);
  for (const cell of far.keys()) for (const s of ["up", "down", "left", "right"] as const) {
    const to = stepFrom(cell, s, size);
    if (to !== null && !walls.includes(to) && !far.has(to)) far.set(to, far.get(cell)! + 1);
  }
  return far;
}

/** A random board whose shortest way takes `min` to `max` steps and has to turn somewhere. */
export function pathQ(size: number, min: number, max: number, [who, home, wall]: [string, string, string], prompt: string): PathQ {
  for (;;) {
    const [start, ...rest] = shuffle(Array.from({ length: size * size }, (_, i) => i));
    const walls = rest.slice(0, size === 4 ? 4 : 8);
    const goals = [...distances(start, walls, size)].filter(([c, d]) => d >= min && d <= max && c % size !== start % size && Math.floor(c / size) !== Math.floor(start / size));
    if (goals.length) return { kind: "path", prompt, size, start, goal: pick(goals)[0], walls, who, home, wall };
  }
}
const wayQ = (g: Grade, pics: [string, string, string], prompt: string) => (g === 1 ? pathQ(4, 3, 4, pics, prompt) : pathQ(5, 5, 7, pics, prompt));

/** What comes next in the row? */
function patternQ(g: Grade, things: string[]) {
  const [a, b, c] = shuffle(things);
  const unit = pick(g === 1 ? [[a, b], [a, a, b], [a, b, b]] : [[a, b, c], [a, b, b, c], [a, a, b, c]]);
  const cut = unit.length * 2 + rnd(0, unit.length - 1) - (g === 1 ? 0 : unit.length > 3 ? 1 : 0);
  const row = Array.from({ length: cut + 1 }, (_, i) => unit[i % unit.length]);
  return choice("Дараа нь аль нь ирэх вэ?", row[cut], [a, b, c].filter((x) => x !== row[cut]), `${row.slice(0, cut).join("")}❓`);
}

const orderQ = (prompt: string, items: string[]): OrderQ => ({ kind: "order", prompt, items });
const picSort = (prompt: string, a: [string, string, string[]], b: [string, string, string[]]): SortQ => sortQ(prompt, a, b);
const times = (groups: number, each: number, prompt: string, thing: string) => numChoice(prompt, groups * each, repeat(thing, groups), each, 1);

// ---------- Themes ----------

const { tarbo, veloci, proto, therizino, deino, saikhania } = DINO;
const ALL_DINOS = Object.values(DINO);

const BLOCK_PICS = ["🟥", "🟦", "🟨", "🟩"];

export const WONDERS: Wonder[] = [
  {
    id: "dino", icon: "🦖", title: "Говийн динозавр",
    goal: "Монголоос олдсон динозавруудыг таних, өвсөн ба махан идэштнийг ялгах",
    intro: "Манай говиос динозаврын яс олддог. Хамтдаа малтъя!",
    make: (g) => [
      ...digTwice(ALL_DINOS),
      sortQ("Юу иддэг вэ? Ялгаарай", ["Мах", "🍖", [tarbo, veloci]], ["Ургамал", "🌿", [proto, therizino, saikhania]], 2),
      ...fromBank([
        () => choice("Хамгийн урт хумстай нь аль вэ?", therizino, [tarbo, proto], undefined, "Гарыг нь сайн хараарай."),
        () => choice("Хуягтай динозавр аль вэ?", saikhania, [veloci, therizino], undefined, "Нуруун дээр нь өргөс бий."),
        () => choice("Бөхтэй динозавр аль вэ?", deino, [tarbo, saikhania], undefined, "Нуруу нь товойсон байдаг."),
        () => choice("Динозавр юунаас гардаг вэ?", "🥚 Өндөгнөөс", ["🌸 Цэцгээс", "☁️ Үүлнээс"]),
      ], g === 1 ? 2 : 3),
      ...(g === 1
        ? [orderQ("Жижгээс том руу дараалуул", ["🥚", proto, tarbo]), eggsQ()]
        : [
          choice("Тарбозавр аль нь вэ?", tarbo, [veloci, deino], undefined, "Том толгойтой, бяцхан гартай."),
          numChoice("Тарбозавр 10 метр, Протоцератопс 2 метр урт. Хэдэн метрээр урт вэ?", 8, `${tarbo}   ${proto}`),
          choice("Энэ хэн бэ?", DINO_NAMES[proto], [DINO_NAMES[veloci], DINO_NAMES[saikhania]], proto),
        ]),
    ],
  },
  {
    id: "blocks", icon: "🧱", title: "Блокоор барья",
    goal: "Загвар харж барих, тэгш хэм, хээний дарааллыг олох",
    intro: "Өнгөө сонгоод блокоо тавиарай.",
    make: (g) => {
      const [first, second, last] = copyQs(g, 3), [half, otherHalf] = mirrorQs(g, 2);
      const [next, nextToo] = many(2, () => patternQ(g, BLOCK_PICS));
      return [first, next, second, half, nextToo, stackQ(...(g === 1 ? [rnd(2, 3), rnd(2, 3)] as const : [rnd(3, 5), rnd(3, 5)] as const)), ...(g === 2 ? [otherHalf] : []), last];
    },
  },
  {
    id: "space", icon: "🚀", title: "Сансрын аялал",
    goal: "Нар, Сар, гарагуудыг таних, ухарч тоолох",
    intro: "Пуужиндаа сууцгаа! Од руу нисье.",
    make: (g) => [
      orderQ("Пуужин хөөргөе! Ихээс бага руу тоол", g === 1 ? ["5", "4", "3", "2", "1"] : ["50", "40", "30", "20", "10"]),
      wayQ(g, ["🚀", "🌕", "☄️"], "Пуужинг Сар луу хүргэ"),
      picSort("Сансарт, далайд байдаг зүйлийг ялга", ["Сансар", "🚀", ["🪐", "🌕", "☄️", "🌟"]], ["Далай", "🌊", ["🐙", "🐟", "🐳", "🦀"]]),
      ...fromBank([
        () => choice("Бид аль гараг дээр амьдардаг вэ?", "🌍 Дэлхий", ["🪐 Санчир", "🔴 Ангараг"]),
        () => choice("Том цагирагтай гараг аль вэ?", "🪐 Санчир", ["🌍 Дэлхий", "🔴 Ангараг"]),
        () => choice("Улаан гараг аль вэ?", "🔴 Ангараг", ["🌍 Дэлхий", "🪐 Санчир"]),
        () => choice("Аль нь хамгийн халуун бэ?", "☀️ Нар", ["🌕 Сар", "🌍 Дэлхий"]),
        () => choice("Сансарт хэн нисдэг вэ?", "🧑‍🚀 Сансрын нисгэгч", ["🧑‍🍳 Тогооч", "🧑‍🌾 Тариаланч"]),
      ], 3),
      ...(g === 1 ? [wayQ(g, ["🛸", "🪐", "☄️"], "Нисдэг тавгийг гараг руу хүргэ")] : [
        orderQ("Нарнаас эхлээд холдох дарааллаар тавь", ["☀️ Нар", "🌍 Дэлхий", "🔴 Ангараг", "🪐 Санчир"]),
        choice("Сансарт ниссэн анхны монгол хүн хэн бэ?", "Гүррагчаа", ["Чингис хаан", "Сүхбаатар"], "🧑‍🚀🚀"),
        numChoice("Нарыг тойрдог 8 гараг бий. Бид 1 дээр нь амьдардаг. Өөр хэдэн гараг байна вэ?", 7, "🪐"),
      ]),
    ],
  },
  {
    id: "robot", icon: "🤖", title: "Робот, замаа ол!",
    goal: "Алхмаа урьдчилан төлөвлөх: програмчлалын анхны алхам",
    intro: "Сумаа дараалуулж тавиад роботоо явуулаарай.",
    make: (g) => [
      ...many(2, () => wayQ(g, ["🤖", "🔋", "🧱"], "Роботыг цэнэг рүү нь хүргэ")),
      patternQ(g, ["🤖", "🔋", "💡"]),
      wayQ(g, ["🐶", "🦴", "🌵"], "Гөлгийг яс руу нь хүргэ"),
      orderQ("Юу нь түрүүлж болох вэ? Дараалуул", pick([["🥚", "🐣", "🐔"], ["🌱", "🌿", "🌻"], ["🐛", "🦋"], ["🌧️", "🌈"]].filter((x) => g === 1 || x.length > 2))),
      wayQ(g, ["🏎️", "🏁", "🚧"], "Машиныг бариа руу хүргэ"),
      ...(g === 2 ? [pathQ(5, 7, 8, ["🤖", "🔋", "🧱"], "Роботыг цэнэг рүү нь хүргэ")] : []),
    ],
  },
  {
    id: "sea", icon: "🦈", title: "Далайн гүнд",
    goal: "Далайн амьтдыг таних, хөлийг нь тоолох",
    intro: "Усан доогуур шумбаж, хэн амьдардгийг харцгаая!",
    make: (g) => [
      digQ(["🐙", "🦀", "🐢", "🐠", "🐬", "🦈"]),
      { kind: "feed", prompt: `Акулд ${g === 1 ? 6 : 13} загас өг`, eater: "🦈", item: "🐟", target: g === 1 ? 6 : 13 },
      picSort("Далайд, хуурай газарт амьдардгийг ялга", ["Далай", "🌊", ["🐙", "🐳", "🦈", "🐬", "🐠"]], ["Газар", "🌳", ["🐫", "🐎", "🐘", "🦊", "🐑"]]),
      wayQ(g, ["🐢", "🌊", "🪨"], "Яст мэлхийг ус руу хүргэ"),
      ...fromBank([
        () => ({ ...numChoice("Наймаалж хэдэн хөлтэй вэ?", 8, "🐙", 3, 1), hint: "Нэр нь хэлээд өгч байна: наймаалж!" }),
        () => choice("Дэлхийн хамгийн том амьтан аль вэ?", "🐳 Халим", ["🐘 Заан", "🦈 Акул"]),
        () => choice("Аль нь загас биш вэ?", "🐬 Дельфин", ["🦈 Акул", "🐠 Загас"], undefined, "Дельфин усан дээр гарч амьсгалдаг."),
        () => choice("Хавч аль нь вэ?", "🦀", ["🐙", "🐠"]),
        () => choice("Хуягтай амьтан аль вэ?", "🐢 Яст мэлхий", ["🐬 Дельфин", "🐙 Наймаалж"]),
      ], 3),
      ...(g === 2 ? [times(rnd(2, 5), 8, "Наймаалж бүр 8 хөлтэй. Нийт хэдэн хөл байна вэ?", "🐙")] : []),
    ],
  },
  {
    id: "animals", icon: "🐆", title: "Амьтдын дээд амжилт",
    goal: "Хамгийн том, өндөр, хурдан амьтныг таних, харьцуулах",
    intro: "Хэн хамгийн хурдан бэ? Хэн хамгийн өндөр вэ?",
    make: (g) => [
      ...fromBank([
        () => choice("Хамгийн өндөр амьтан аль вэ?", "🦒 Анааш", ["🐘 Заан", "🐎 Морь"]),
        () => choice("Хамгийн хурдан гүйдэг амьтан аль вэ?", "🐆 Гепард", ["🐢 Яст мэлхий", "🐘 Заан"]),
        () => choice("Хуурай газрын хамгийн том амьтан аль вэ?", "🐘 Заан", ["🐻 Баавгай", "🐎 Морь"]),
        () => choice("Нисдэггүй шувуу аль вэ?", "🐧 Оцон шувуу", ["🦅 Бүргэд", "🦉 Шар шувуу"]),
        () => choice("Бөхтэй амьтан аль вэ?", "🐫 Тэмээ", ["🐎 Морь", "🐑 Хонь"]),
        () => choice("Хэн хамгийн удаан бэ?", "🐌 Эмгэн хумс", ["🐇 Туулай", "🦊 Үнэг"]),
      ], 4),
      orderQ("Жижгээс том руу дараалуул", g === 1 ? ["🐜", "🐭", "🐑", "🐘"] : ["🐜", "🐭", "🐑", "🐎", "🐘"]),
      picSort("Монголд, Африкт амьдардгийг ялга", ["Монгол", "🛖", ["🐫", "🐺", "🦌", "🐑"]], ["Африк", "🌍", ["🦒", "🦁", "🦓", "🦛"]]),
      digQ(["🐘", "🦒", "🐫", "🐇", "🐧", "🐎"]),
      ...(g === 2 ? [
        numChoice("Анааш 5 метр, Бат 1 метр өндөр. Анааш хэдэн метрээр өндөр вэ?", 4, "🦒   🧒"),
        times(rnd(3, 6), 4, "Нийт хэдэн хөл байна вэ?", "🐘"),
      ] : [subQ(9)]),
    ],
  },
  {
    id: "slime", icon: "🧪", title: "Слайм лаборатори",
    goal: "Өнгө холих, хатуу ба шингэнийг ялгах, хэмжиж хийх",
    intro: "Холиод, хутгаад, юу болохыг харцгаая!",
    make: (g) => [
      { kind: "mix", target: "ногоон", prompt: "Ногоон слайм хий" },
      { kind: "feed", prompt: `Аяганд ${g === 1 ? 5 : 12} дусал ус хий`, eater: "🥣", item: "💧", target: g === 1 ? 5 : 12 },
      picSort("Хатуу, шингэнийг ялга", ["Хатуу", "🪨", ["🧊", "🔑", "🥄", "🧱"]], ["Шингэн", "💧", ["🥛", "🍯", "☕", "🍵"]]),
      { kind: "mix", target: pick(["улбар шар", "нил ягаан"]), prompt: "Ийм өнгөтэй слайм хий" },
      ...fromBank([
        () => choice("Мөс хайлбал юу болох вэ?", "💧 Ус", ["🔥 Гал", "🪨 Чулуу"], "🧊☀️"),
        () => choice("Ус хөлдвөл юу болох вэ?", "🧊 Мөс", ["🔥 Гал", "🥛 Сүү"], "💧❄️"),
        () => choice("Слаймаар тоглосны дараа юу хийх вэ?", "🧼 Гараа угаана", ["👄 Амандаа хийнэ", "🛏️ Орондоо тавина"]),
      ], 2),
      patternQ(g, ["🟢", "🟣", "🟠"]),
      ...(g === 2 ? [
        orderQ("Слайм хийх дарааллыг тавь", ["Цавуугаа аяганд хийнэ", "Будаг нэмнэ", "Сайн хутгана", "Тоглоод гараа угаана"]),
        numChoice("1 слаймд 3 халбага цавуу орно. 4 слаймд хэдэн халбага цавуу орох вэ?", 12, "🥄🥄🥄", 3, 1),
      ] : []),
    ],
  },
  {
    id: "heroes", icon: "🦸", title: "Жинхэнэ баатрууд",
    goal: "Яаралтай тусламжийн 101, 102, 103 дугаарыг мэдэх, аюулгүй байх",
    intro: "Баатрууд хүнд тусалдаг. Чи ч бас баатар!",
    make: (g) => [
      choice("Гал гарлаа! Хэн ирэх вэ?", "🚒 101", ["🚑 103", "🚓 102"], "🔥🏠🔥"),
      choice("Хүн өвдлөө! Хэн ирэх вэ?", "🚑 103", ["🚒 101", "🚓 102"], "🤒"),
      { kind: "match", prompt: "Дугаарыг нь ол", pairs: [["🚒", "101"], ["🚓", "102"], ["🚑", "103"]] },
      wayQ(g, ["🚒", "🔥", "🚧"], "Гал сөнөөгчийг гал руу хүргэ"),
      ...fromBank([
        () => choice("Ямар гэрэл асахад зам гарах вэ?", "🟢 Ногоон", ["🔴 Улаан", "🟡 Шар"], "🚦"),
        () => choice("Дугуй унахдаа юу өмсөх вэ?", "⛑️ Хамгаалах малгай", ["🎩 Өндөр малгай", "👑 Титэм"], "🚲"),
        () => choice("Найз чинь уйлж байна. Чи яах вэ?", "🤗 Тэврээд асууна", ["😂 Шоолно", "🚶 Яваад өгнө"], "😢"),
        () => choice("Ямар зүйлээр тоглож болохгүй вэ?", "🔥 Гал", ["⚽ Бөмбөг", "🧩 Эвлүүлдэг тоглоом"]),
        () => choice("Нялх амьтан айжээ. Баатар яах вэ?", "🤲 Зөөлөн тусална", ["📢 Чанга орилно", "🪨 Чулуу шиднэ"], "🐱"),
      ], g === 1 ? 3 : 4),
      wayQ(g, ["🚑", "🏥", "🚧"], "Түргэнийг эмнэлэг рүү хүргэ"),
    ],
  },
  {
    id: "football", icon: "⚽", title: "Хөлбөмбөгийн тэмцээн",
    goal: "Гоол тоолох, оноо харьцуулах, хөдлөх",
    intro: "Бөмбөгөө өшиглөөд гоолоо тоолоорой!",
    make: (g) => [
      { kind: "feed", prompt: `${g === 1 ? 4 : 11} гоол оруул`, eater: "🥅", item: "⚽", target: g === 1 ? 4 : 11 },
      ...many(2, () => scoreQ(g)),
      moveQ("Бөмбөг өшиглөх хөдөлгөөн хий", "⚽", 8),
      wayQ(g, ["⚽", "🥅", "🚧"], "Бөмбөгийг хаалганд оруул"),
      goalsQ(g), jumpQ(g === 1 ? 10 : 20, "+"),
      ...(g === 2 ? [
        numChoice("Хожвол 3 оноо авдаг. 4 удаа хожсон баг хэдэн оноотой вэ?", 12, "🏆🏆🏆🏆", 3, 1),
        choice("Нэг багийн хэдэн тоглогч талбайд гардаг вэ?", "11", ["5", "20"], "⚽"),
      ] : [patternQ(g, ["⚽", "🏀", "🎾"])]),
    ],
  },
  {
    id: "dance", icon: "💃", title: "Бүжиг, хөгжим",
    goal: "Хэмнэл сонсож давтах, хөдөлгөөн цээжлэх, хөгжмийн зэмсэг таних",
    intro: "Хэмнэлээ сонсоод хамт бүжиглэцгээе!",
    make: (g) => [
      drumQ(g === 1 ? [1, 0, 1] : [1, 0, 0, 1, 0]),
      moveQ("Хэмнэлээр эргэлдэж бүжиглэ", "💃", 8),
      patternQ(g, ["💃", "👏", "🦶"]),
      pianoQ(g === 1 ? [0, 2, 4] : [0, 2, 4, 2, 0]),
      picSort("Хөгжмийн зэмсгийг ялга", ["Хөгжим", "🎵", ["🎸", "🥁", "🎹", "🎻", "🎺"]], ["Биш", "🧺", ["🍎", "⚽", "👟", "🚗", "📕"]]),
      moveQ("Алгаа ташиж үсэр", "👏", 8),
      stepsQ(g), drumQ(g === 1 ? [1, 1, 0] : [1, 1, 0, 1, 0, 0]),
    ],
  },
];

function eggsQ() {
  const n = rnd(4, 9);
  return numChoice("Хэдэн өндөг байна вэ?", n, repeat("🥚", n), 2, 1);
}

/** A wall of blocks: how many in all? */
function stackQ(rows: number, cols: number) {
  return numChoice("Ханад хэдэн блок байна вэ?", rows * cols, Array.from({ length: rows }, () => repeat("🟧", cols)).join("\n"), 3, 1);
}

function scoreQ(g: Grade) {
  const a = rnd(0, g === 1 ? 5 : 9);
  let b = rnd(0, g === 1 ? 5 : 9);
  if (b === a) b = a + 1;
  return choice("Аль баг хожсон бэ?", a > b ? "🔵 Цэнхэр" : "🔴 Улаан", [a > b ? "🔴 Улаан" : "🔵 Цэнхэр"], `🔵 ${a} : ${b} 🔴`, "Олон гоол оруулсан баг хождог.");
}

function goalsQ(g: Grade) {
  const a = rnd(2, g === 1 ? 5 : 9), b = rnd(1, g === 1 ? 4 : 9);
  return numChoice("Нийт хэдэн гоол орсон бэ?", a + b, `${repeat("⚽", a)}\n${repeat("⚽", b)}`, 2, 1);
}

/** Remember the dance moves. */
function stepsQ(g: Grade): Question {
  const moves = shuffle(["👏", "🦶", "💃", "🙌", "🤸", "👋", "💪", "🕺"]);
  const n = g === 1 ? 3 : 5, show = moves.slice(0, n), right = pick(show);
  const options = shuffle([right, ...moves.slice(n, n + 2)]);
  return { kind: "memory", prompt: "Сайн хараад санаарай! Аль хөдөлгөөн байсан бэ?", show, options, answer: options.indexOf(right) };
}
