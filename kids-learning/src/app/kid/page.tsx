import { Suspense } from "react";
import Link from "next/link";
import { getMe } from "@/lib/supabase/server";
import { SUBJECTS, LESSONS, bestScores, lessonsFor, starsFor, todaysGames, type SubjectId } from "@/lib/curriculum";
import KidSwitch from "@/components/KidSwitch";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";

export default async function KidHome() {
  const { supabase, profile } = await getMe();
  const grade = (profile!.grade ?? 1) as 1 | 2;
  const { data: results } = await supabase.from("game_results").select("lesson_id, score, total").eq("child_id", profile!.id).limit(5000);
  const best = bestScores(results);
  const stars = LESSONS.reduce((s, l) => s + starsFor(best.get(l.id)), 0);
  const today = todaysGames(grade, best);
  // How far the child has got in maths: the number game opens at the method for that lesson.
  const mathsWeek = Math.max(0, ...lessonsFor(grade, "mat").filter((l) => best.has(l.id)).map((l) => l.week));

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Suspense fallback={null}><KidSwitch current={profile!.id} /></Suspense>
      <section className="relative overflow-hidden rounded-[36px] bg-white/90 p-5 shadow-xl sm:p-7">
        <div className="flex items-end gap-3">
          <Mascot mood="happy" size={104} className="shrink-0" />
          <h1 className="mb-3 rounded-3xl rounded-bl-sm bg-[#fff1d6] px-5 py-4 text-xl font-extrabold sm:text-2xl">Өнөөдөр тоглоё!</h1>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {today.map((l, i) => {
            const s = SUBJECTS[l.subject];
            return (
              <Link key={l.id} href={`/kid/lesson/${l.id}`} className={`group flex items-center gap-4 rounded-3xl p-4 text-white transition active:translate-y-1 sm:flex-col sm:text-center ${i === 0 ? "pulse-ring" : ""}`}
                style={{ background: `linear-gradient(160deg, ${s.from}, ${s.to})`, boxShadow: i ? `0 6px 0 ${s.edge}` : undefined }}>
                <Pic e={s.icon} size={72} className="transition group-hover:scale-110" />
                <span className="text-lg font-extrabold leading-tight">{l.title}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Plain links: each game is a page of its own in public/games, with a button back to /kid. */}
      <a href={`/games/robot-injener.html?p=${profile!.id}`} className="group flex items-center gap-4 rounded-[32px] bg-gradient-to-br from-[#7fd6f7] to-[#2f9fe0] p-5 text-white shadow-[0_8px_0_#1c74ad] transition active:translate-y-1">
        <Pic e="🤖" size={96} className="transition group-hover:scale-110" />
        <span className="flex-1 text-2xl font-extrabold sm:text-3xl">Робот инженер</span>
        <Pic e="🚀" size={64} className="bob" />
      </a>
      <a href={`/games/hurdan-too.html?p=${profile!.id}&g=${grade}&w=${mathsWeek}`} className="group flex items-center gap-4 rounded-[32px] bg-gradient-to-br from-[#ffb072] to-[#fb7526] p-5 text-white shadow-[0_8px_0_#c4530d] transition active:translate-y-1">
        <Pic e="🐎" size={96} className="transition group-hover:scale-110" />
        <span className="flex-1 text-2xl font-extrabold sm:text-3xl">Хурдан тоо</span>
        <Pic e="⚡" size={64} className="bob" />
      </a>
      <a href={`/games/uhaant-naizuud.html?p=${profile!.id}`} className="group flex items-center gap-4 rounded-[32px] bg-gradient-to-br from-[#a18bff] to-[#6a48f2] p-5 text-white shadow-[0_8px_0_#4a2cc4] transition active:translate-y-1">
        <Pic e="🧩" size={96} className="transition group-hover:scale-110" />
        <span className="flex-1 text-2xl font-extrabold sm:text-3xl">Ухаант найзууд</span>
        <Pic e="💡" size={64} className="bob" />
      </a>
      <a href={`/games/shatar-daam.html?p=${profile!.id}`} className="group flex items-center gap-4 rounded-[32px] bg-gradient-to-br from-[#ff9a86] to-[#ec4f6f] p-5 text-white shadow-[0_8px_0_#b5304e] transition active:translate-y-1">
        <Pic e="♟️" size={96} className="transition group-hover:scale-110" />
        <span className="flex-1 text-2xl font-extrabold sm:text-3xl">Шатар ба даам</span>
        <Pic e="🏆" size={64} className="bob" />
      </a>

      <section className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {(Object.keys(SUBJECTS) as SubjectId[]).map((id) => {
          const ls = lessonsFor(grade, id);
          if (!ls.length) return null;
          const s = SUBJECTS[id];
          const done = ls.filter((l) => (best.get(l.id) ?? 0) >= 0.6).length;
          return (
            <Link key={id} href={`/kid/${id}`} className="group flex flex-col items-center rounded-[32px] p-4 pb-5 text-center text-white transition active:translate-y-1"
              style={{ background: `linear-gradient(165deg, ${s.from}, ${s.to})`, boxShadow: `inset 0 3px 0 rgb(255 255 255 / .35), 0 8px 0 ${s.edge}` }}>
              <span className="flex h-28 w-28 items-center justify-center rounded-full bg-white/25"><Pic e={s.icon} size={84} className="transition duration-300 group-hover:-rotate-6 group-hover:scale-110" /></span>
              <span className="mt-3 flex min-h-12 items-center text-lg font-extrabold leading-tight sm:text-xl">{s.name}</span>
              <span className="mt-2 h-3 w-full overflow-hidden rounded-full bg-black/15"><span className="block h-full rounded-full bg-white" style={{ width: `${(done / ls.length) * 100}%` }} /></span>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <Link href="/kid/land" className="group flex items-center gap-4 rounded-[32px] bg-gradient-to-br from-[#a5ebcb] to-[#5fcf94] p-5 shadow-[0_8px_0_#35a86c] transition active:translate-y-1">
          <Pic e="🛖" size={84} className="transition group-hover:scale-110" />
          <span className="flex-1 text-xl font-extrabold sm:text-2xl">Миний нутаг</span>
          <span className="display flex items-center gap-1 rounded-full bg-white px-3 py-2 text-lg font-extrabold"><Pic e="⭐" size={26} />{stars}</span>
        </Link>
        <Link href="/kid/mood" className="group flex items-center gap-4 rounded-[32px] bg-gradient-to-br from-[#ffd0e4] to-[#ff9cc4] p-5 shadow-[0_8px_0_#dc6c9b] transition active:translate-y-1">
          <Pic e="💖" size={84} className="transition group-hover:scale-110" />
          <span className="flex-1 text-xl font-extrabold sm:text-2xl">Миний сэтгэл</span>
        </Link>
      </section>
    </div>
  );
}
