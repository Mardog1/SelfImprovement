import Link from "next/link";
import { LESSONS, SUBJECTS, lessonsFor, starsFor, todaysGames, type SubjectId } from "@/lib/curriculum";
import type { KidBase } from "@/lib/kid-base";
import LinkBusy from "./LinkBusy";
import Mascot from "./Mascot";
import { Pic } from "./Rich";

type Props = {
  base: KidBase;
  grade: 1 | 2;
  /** Best score per lesson. */
  best: Map<string, number>;
  /** The games keep each player's stars on the device under this name. */
  player: string;
  /** The mood check needs a parent who sees the answers, so guests have none. */
  mood?: boolean;
};

/** Everything a child can play, on the child's home page and on the guests' one. */
export default function HomeSections({ base, grade, best, player, mood = false }: Props) {
  const stars = LESSONS.reduce((s, l) => s + starsFor(best.get(l.id)), 0);
  const today = todaysGames(grade, best);
  const wonder = SUBJECTS.gaihal;
  // How far the child has got in maths: the number game opens at the method for that lesson.
  const mathsWeek = Math.max(0, ...lessonsFor(grade, "mat").filter((l) => best.has(l.id)).map((l) => l.week));

  // Each game is a page of its own in public/games; /kid/play shows it full screen.
  const games = [
    { name: "Робот инженер", icon: "🤖", href: `${base}/play/robot-injener?p=${player}`, look: "from-[#7fd6f7] to-[#2f9fe0] shadow-[0_7px_0_#1c74ad]" },
    { name: "Хурдан тоо", icon: "🐎", href: `${base}/play/hurdan-too?p=${player}&g=${grade}&w=${mathsWeek}`, look: "from-[#ffb072] to-[#fb7526] shadow-[0_7px_0_#c4530d]" },
    { name: "Ухаант найзууд", icon: "🧩", href: `${base}/play/uhaant-naizuud?p=${player}`, look: "from-[#a18bff] to-[#6a48f2] shadow-[0_7px_0_#4a2cc4]" },
    { name: "Шатар ба даам", icon: "♟️", href: `${base}/play/shatar-daam?p=${player}`, look: "from-[#ff9a86] to-[#ec4f6f] shadow-[0_7px_0_#b5304e]" },
  ];

  return (
    <>
      {today.length > 0 && (
        <section className="rounded-[32px] bg-white/90 p-4 shadow-xl sm:p-6">
          <div className="flex items-end gap-2">
            <Mascot mood="happy" size={64} className="shrink-0" />
            <h1 className="mb-2 rounded-3xl rounded-bl-sm bg-[#fff1d6] px-4 py-2.5 text-xl font-extrabold sm:text-2xl">Өнөөдөр тоглоё!</h1>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-3 sm:gap-5">
            {today.map((l, i) => {
              const s = SUBJECTS[l.subject];
              return (
                <Link key={l.id} href={`${base}/lesson/${l.id}`} className={`group flex flex-col items-center gap-1.5 rounded-3xl px-1.5 py-3 text-center text-white transition active:translate-y-1 sm:p-5 ${i === 0 ? "pulse-ring" : ""}`}
                  style={{ background: `linear-gradient(160deg, ${s.from}, ${s.to})`, boxShadow: i ? `0 6px 0 ${s.edge}` : undefined }}><LinkBusy />
                  <Pic e={l.icon ?? s.icon} size={60} className="transition group-hover:scale-110" />
                  <span className="line-clamp-3 w-full text-sm font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-lg">{l.title}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <nav aria-label="Тоглоомууд" className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        {games.map((g) => (
          <Link key={g.name} href={g.href} className={`group flex flex-col items-center gap-1 rounded-[28px] bg-gradient-to-br p-3 text-center text-white transition active:translate-y-1 sm:p-5 ${g.look}`}><LinkBusy />
            <Pic e={g.icon} size={76} className="transition group-hover:scale-110" />
            <span className="text-lg font-extrabold leading-tight sm:text-xl">{g.name}</span>
          </Link>
        ))}
      </nav>

      {/* Lessons made of what children like, wide and on their own so they are easy to find without reading. */}
      <Link href={`${base}/gaihal`} className="group flex items-center gap-2 rounded-[28px] p-3 text-white transition active:translate-y-1 sm:gap-4 sm:p-5"
        style={{ background: `linear-gradient(120deg, ${wonder.from}, ${wonder.to})`, boxShadow: `inset 0 3px 0 rgb(255 255 255 / .35), 0 7px 0 ${wonder.edge}` }}><LinkBusy />
        <Pic e={wonder.icon} size={76} className="shrink-0 transition duration-300 group-hover:-rotate-6 group-hover:scale-110" />
        <span className="min-w-0 flex-1 text-xl font-extrabold leading-tight sm:text-3xl">{wonder.name}</span>
        <span className="flex shrink-0 gap-1">{["🚀", "🦈"].map((e) => <Pic key={e} e={e} size={48} />)}</span>
      </Link>

      <nav aria-label="Хичээлүүд" className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        {(Object.keys(SUBJECTS) as SubjectId[]).map((id) => {
          const ls = lessonsFor(grade, id);
          if (!ls.length || id === "gaihal") return null;
          const s = SUBJECTS[id];
          const done = ls.filter((l) => (best.get(l.id) ?? 0) >= 0.6).length;
          return (
            <Link key={id} href={`${base}/${id}`} className="group flex flex-col justify-center gap-2 rounded-[26px] p-3 text-white transition active:translate-y-1 sm:p-4"
              style={{ background: `linear-gradient(165deg, ${s.from}, ${s.to})`, boxShadow: `inset 0 3px 0 rgb(255 255 255 / .35), 0 7px 0 ${s.edge}` }}><LinkBusy />
              <span className="flex items-center gap-2">
                <Pic e={s.icon} size={56} className="shrink-0 transition duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                <span className="min-w-0 text-base font-extrabold leading-tight sm:text-lg">{s.name}</span>
              </span>
              <span className="h-2.5 w-full overflow-hidden rounded-full bg-black/15"><span className="block h-full rounded-full bg-white" style={{ width: `${(done / ls.length) * 100}%` }} /></span>
            </Link>
          );
        })}
      </nav>

      <nav aria-label="Миний" className={`grid gap-4 sm:gap-5 ${mood ? "grid-cols-2" : ""}`}>
        <Link href={`${base}/land`} className="group relative flex flex-col items-center gap-1 rounded-[28px] bg-gradient-to-br from-[#a5ebcb] to-[#5fcf94] p-3 text-center shadow-[0_7px_0_#35a86c] transition active:translate-y-1"><LinkBusy />
          <Pic e="🛖" size={76} className="transition group-hover:scale-110" />
          <span className="text-lg font-extrabold sm:text-xl">Миний нутаг</span>
          <span className="display absolute right-2 top-2 flex items-center gap-1 rounded-full bg-white px-2 py-1 text-base font-extrabold"><Pic e="⭐" size={20} />{stars}</span>
        </Link>
        {mood && (
          <Link href="/kid/mood" className="group flex flex-col items-center gap-1 rounded-[28px] bg-gradient-to-br from-[#ffd0e4] to-[#ff9cc4] p-3 text-center shadow-[0_7px_0_#dc6c9b] transition active:translate-y-1"><LinkBusy />
            <Pic e="💖" size={76} className="transition group-hover:scale-110" />
            <span className="text-lg font-extrabold sm:text-xl">Миний сэтгэл</span>
          </Link>
        )}
      </nav>
    </>
  );
}
