"use client";

import Link from "next/link";
import { AnalysisCard, useAnalyze } from "@/components/AnalysisCard";
import { SkillTree } from "@/components/SkillTree";
import { PLACEMENT } from "@/lib/questions";
import { SKILLS, skillById } from "@/lib/skills";
import {
  dayKey,
  LAB_XP,
  lessonXp,
  levelFromXp,
  MASTERY_PCT,
  nextUnit,
  nodeStates,
  scoreBySkill,
  startingSkill,
  streak,
  xpFrom,
} from "@/lib/progress";
import { clear, PLACEMENT_KEY, useLabs, useLessons, usePlacement } from "@/lib/store";

export default function Home() {
  const result = usePlacement();
  const lessons = useLessons();
  const labs = useLabs();
  const analysis = useAnalyze();
  const scores = result ? scoreBySkill(result.answers) : null;
  const states = nodeStates(scores, lessons);
  const start = result ? startingSkill(states) : null;
  const next = nextUnit(states, lessons);
  const doneToday = Object.values(lessons).some((d) => d.date === dayKey());
  const xp = (result ? xpFrom(result.answers) : 0) + lessonXp(lessons) + Object.keys(labs).length * LAB_XP;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3 text-white">
        <h1 className="text-xl font-extrabold">IT ур чадварын мод</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-lg bg-board px-2 py-1 font-extrabold text-ink">Түвшин {levelFromXp(xp).level}</span>
          <span>{xp} XP</span>
          <span>🔥 {streak(lessons)} өдөр</span>
        </div>
      </header>

      {!result ? (
        <section className="panel flex flex-col gap-3">
          <h2 className="text-2xl font-extrabold">Эхлээд түвшингээ тогтооё</h2>
          <p>
            {SKILLS.length} сэдвээс {PLACEMENT.length} асуулт, ойролцоогоор 30 минут. Асуултууд нь CompTIA, AWS, CNCF, Python
            Institute-ийн гэрчилгээний шалгалтын хэлбэрээр шинээр зохиогдсон. Мэдэхгүй асуултаа &quot;Мэдэхгүй&quot; гэж
            алгасаж болно, тэгвэл үр дүн илүү үнэн гарна.
          </p>
          <div>
            <Link href="/placement" className="btn">
              Түвшин тогтоох тест эхлэх →
            </Link>
          </div>
        </section>
      ) : (
        <section className="panel flex flex-col gap-3">
          <p className="text-sm font-bold text-[#5b5a55]">
            {doneToday ? "Өнөөдрийн хичээл дууссан ✓ Хүсвэл дараагийнхыг үзэж болно" : "Өнөөдрийн 1 цаг"}
          </p>
          {next ? (
            <>
              <h2 className="text-2xl font-extrabold">{next.title}</h2>
              <p>
                {skillById(next.skill).name} · {next.goal}
              </p>
            </>
          ) : (
            <h2 className="text-xl font-extrabold">Бүх сэдвийг эзэмшлээ!</h2>
          )}
          <div className="flex flex-wrap gap-3">
            {next && (
              <Link href={`/lesson/${next.id}`} className="btn">
                Хичээл эхлэх →
              </Link>
            )}
            <Link href="/path" className="btn-light">
              Бүх хичээл
            </Link>
            <Link href="/labs" className="btn-light">
              Lab
            </Link>
            <button
              className="px-2 text-sm underline"
              onClick={() => clear(PLACEMENT_KEY)}
            >
              Түвшин тогтоох тестийг дахин өгөх
            </button>
          </div>
        </section>
      )}

      {result && <AnalysisCard analyze={analysis} />}

      <SkillTree states={states} scores={scores} start={start?.id ?? null} />
      <p className="text-center text-sm text-[#5b5a55]">
        Түвшин тогтоох тестээс {MASTERY_PCT}%-аас дээш авах эсвэл бүх хичээлийг нь давбал сэдэв эзэмшигдэж, дараагийнх нь нээгдэнэ.
      </p>
    </main>
  );
}
