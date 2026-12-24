import Link from "next/link";
import { notFound } from "next/navigation";
import { getMe } from "@/lib/supabase/server";
import { SUBJECTS, bestScores, lessonsFor, starsFor, type SubjectId } from "@/lib/curriculum";
import HomeButton from "@/components/HomeButton";
import LinkBusy from "@/components/LinkBusy";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import ScrollHere from "@/components/ScrollHere";
import Scene from "@/components/Scene";

const COLS = [50, 76, 58, 26, 42]; // horizontal place (%) of the stops along the winding road
const GAP = 156;

export default async function SubjectPage({ params }: PageProps<"/kid/[subject]">) {
  const { subject } = await params;
  if (!Object.hasOwn(SUBJECTS, subject)) notFound();
  const id = subject as SubjectId;
  const s = SUBJECTS[id];
  const { supabase, profile } = await getMe();
  const grade = (profile!.grade ?? 1) as 1 | 2;
  const lessons = lessonsFor(grade, id);
  const { data } = await supabase.from("game_results").select("lesson_id, score, total").eq("child_id", profile!.id).eq("subject", id).limit(5000);
  const best = bestScores(data);
  const nextIdx = lessons.findIndex((l) => (best.get(l.id) ?? 0) < 0.6);
  const x = (i: number) => COLS[i % COLS.length];
  const y = (i: number) => 70 + i * GAP;
  const road = Array.from({ length: lessons.length + 1 }, (_, i) => (i === 0 ? `M${x(0)} ${y(0)}` : `C${x(i - 1)} ${y(i - 1) + GAP * 0.55} ${x(i)} ${y(i) - GAP * 0.55} ${x(i)} ${y(i)}`)).join(" ");
  const height = y(lessons.length) + 130;

  return (
    <div className="mx-auto max-w-2xl">
      <Scene tone={s.tone} gers={false} />
      <div className="sticky top-3 z-20 flex items-center gap-4 rounded-[28px] px-4 py-2.5 text-white" style={{ background: `linear-gradient(120deg, ${s.from}, ${s.to})`, boxShadow: `0 7px 0 ${s.edge}` }}>
        <HomeButton />
        <h1 className="flex-1 text-xl font-extrabold sm:text-3xl">{s.name}</h1>
        <Pic e={s.icon} size={64} />
      </div>

      <div className="relative mt-6" style={{ height }}>
        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d={road} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="34" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={road} fill="none" stroke={s.to} strokeOpacity=".45" strokeWidth="6" strokeDasharray="2 18" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {lessons.map((l, i) => {
          const st = starsFor(best.get(l.id));
          const now = i === nextIdx;
          return (
            <Link key={l.id} href={`/kid/lesson/${l.id}`} className="group absolute flex w-44 -translate-x-1/2 -translate-y-10 flex-col items-center text-center" style={{ left: `${x(i)}%`, top: y(i) }}><LinkBusy />
              {now && i > 1 && <ScrollHere />}
              {now && <span className="absolute -top-2 bob" style={{ [x(i) > 50 ? "right" : "left"]: 134 }}><Mascot size={74} /></span>}
              <span className={`display flex h-20 w-20 items-center justify-center rounded-full border-[5px] border-white text-3xl font-extrabold origin-bottom transition group-hover:scale-110 ${now ? "pulse-ring" : ""}`}
                style={st || now ? { background: `linear-gradient(160deg, ${s.from}, ${s.to})`, color: "#fff", boxShadow: now ? undefined : `0 6px 0 ${s.edge}` } : { background: "#eceaf6", color: "#8a88ab", boxShadow: "0 6px 0 #c9c5de" }}>{i + 1}</span>
              {/* relative: the stars and the name stay in front of the circle when it grows */}
              {st > 0 && <span className="relative -mt-3 flex rounded-full bg-white px-2 py-0.5 shadow">{[0, 1, 2].map((k) => <Pic key={k} e="⭐" size={20} className={k < st ? "" : "opacity-20 grayscale"} />)}</span>}
              <span className="relative mt-1.5 rounded-xl bg-white/95 px-3 py-1 text-sm font-extrabold leading-tight shadow-sm">{l.title}</span>
            </Link>
          );
        })}
        <Link href={`/kid/quiz/${id}`} className="group absolute flex -translate-x-1/2 -translate-y-12 flex-col items-center" style={{ left: `${x(lessons.length)}%`, top: y(lessons.length) }}><LinkBusy />
          <span className="flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-white bg-gradient-to-b from-[#ffe08a] to-[#ffae1a] shadow-[0_7px_0_#db8a00] origin-bottom transition group-hover:scale-110"><Pic e="🏆" size={76} /></span>
          <span className="relative mt-2 rounded-xl bg-white/95 px-4 py-1 font-extrabold shadow-sm">Сорил</span>
        </Link>
      </div>
    </div>
  );
}
