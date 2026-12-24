import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import Link from "next/link";
import { getMe } from "@/lib/supabase/server";
import { SUBJECTS, LESSONS, bestScores, lessonsFor, starsFor, todaysGames, type SubjectId } from "@/lib/curriculum";
import AutoReadToggle from "@/components/AutoReadToggle";
import EnterButton from "@/components/EnterButton";
import FreshHome from "@/components/FreshHome";
import KidSwitch, { KidNow } from "@/components/KidSwitch";
import LinkBusy from "@/components/LinkBusy";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import { kidLeave } from "../actions";

// The browser may show this page again for an hour without asking; FreshHome then updates it at once.
export const unstable_dynamicStaleTime = 3600;

export default async function KidHome() {
  const { supabase, profile } = await getMe();
  const grade = (profile!.grade ?? 1) as 1 | 2;
  const { data: results } = await supabase.from("game_results").select("lesson_id, score, total").eq("child_id", profile!.id).limit(5000);
  const best = bestScores(results);
  const stars = LESSONS.reduce((s, l) => s + starsFor(best.get(l.id)), 0);
  const today = todaysGames(grade, best);
  // How far the child has got in maths: the number game opens at the method for that lesson.
  const mathsWeek = Math.max(0, ...lessonsFor(grade, "mat").filter((l) => best.has(l.id)).map((l) => l.week));

  const me = profile!;
  // Each game is a page of its own in public/games; /kid/play shows it full screen.
  const games = [
    { name: "Робот инженер", icon: "🤖", href: `/kid/play/robot-injener?p=${me.id}`, look: "from-[#7fd6f7] to-[#2f9fe0] shadow-[0_7px_0_#1c74ad]" },
    { name: "Хурдан тоо", icon: "🐎", href: `/kid/play/hurdan-too?p=${me.id}&g=${grade}&w=${mathsWeek}`, look: "from-[#ffb072] to-[#fb7526] shadow-[0_7px_0_#c4530d]" },
    { name: "Ухаант найзууд", icon: "🧩", href: `/kid/play/uhaant-naizuud?p=${me.id}`, look: "from-[#a18bff] to-[#6a48f2] shadow-[0_7px_0_#4a2cc4]" },
    { name: "Шатар ба даам", icon: "♟️", href: `/kid/play/shatar-daam?p=${me.id}`, look: "from-[#ff9a86] to-[#ec4f6f] shadow-[0_7px_0_#b5304e]" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <FreshHome render={randomUUID()} />
      <header className="flex items-center gap-3">
        <Suspense fallback={<div className="max-w-60 flex-1"><KidNow kid={me} /></div>}><KidSwitch current={me} /></Suspense>
        <div className="ml-auto flex shrink-0 gap-3">
          <AutoReadToggle />
          <form action={kidLeave}><EnterButton label="Гарах" className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow"><Pic e="🚪" size={30} /></EnterButton></form>
        </div>
      </header>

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
                <Link key={l.id} href={`/kid/lesson/${l.id}`} className={`group flex flex-col items-center gap-1.5 rounded-3xl px-1.5 py-3 text-center text-white transition active:translate-y-1 sm:p-5 ${i === 0 ? "pulse-ring" : ""}`}
                  style={{ background: `linear-gradient(160deg, ${s.from}, ${s.to})`, boxShadow: i ? `0 6px 0 ${s.edge}` : undefined }}><LinkBusy />
                  <Pic e={s.icon} size={60} className="transition group-hover:scale-110" />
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

      <nav aria-label="Хичээлүүд" className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        {(Object.keys(SUBJECTS) as SubjectId[]).map((id) => {
          const ls = lessonsFor(grade, id);
          if (!ls.length) return null;
          const s = SUBJECTS[id];
          const done = ls.filter((l) => (best.get(l.id) ?? 0) >= 0.6).length;
          return (
            <Link key={id} href={`/kid/${id}`} className="group flex flex-col justify-center gap-2 rounded-[26px] p-3 text-white transition active:translate-y-1 sm:p-4"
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

      <nav aria-label="Миний" className="grid grid-cols-2 gap-4 sm:gap-5">
        <Link href="/kid/land" className="group relative flex flex-col items-center gap-1 rounded-[28px] bg-gradient-to-br from-[#a5ebcb] to-[#5fcf94] p-3 text-center shadow-[0_7px_0_#35a86c] transition active:translate-y-1"><LinkBusy />
          <Pic e="🛖" size={76} className="transition group-hover:scale-110" />
          <span className="text-lg font-extrabold sm:text-xl">Миний нутаг</span>
          <span className="display absolute right-2 top-2 flex items-center gap-1 rounded-full bg-white px-2 py-1 text-base font-extrabold"><Pic e="⭐" size={20} />{stars}</span>
        </Link>
        <Link href="/kid/mood" className="group flex flex-col items-center gap-1 rounded-[28px] bg-gradient-to-br from-[#ffd0e4] to-[#ff9cc4] p-3 text-center shadow-[0_7px_0_#dc6c9b] transition active:translate-y-1"><LinkBusy />
          <Pic e="💖" size={76} className="transition group-hover:scale-110" />
          <span className="text-lg font-extrabold sm:text-xl">Миний сэтгэл</span>
        </Link>
      </nav>
    </div>
  );
}
