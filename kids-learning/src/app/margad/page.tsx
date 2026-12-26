"use client";

import Link from "next/link";
import { AnalysisCard, useAnalyze } from "@/it/components/AnalysisCard";
import { SkillTree } from "@/it/components/SkillTree";
import { courseById } from "@/it/lib/curriculum";
import { PLACEMENT } from "@/it/lib/questions";
import { SKILLS, skillById } from "@/it/lib/skills";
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
} from "@/it/lib/progress";
import { clear, PLACEMENT_KEY, useLabs, useLessons, usePlacement } from "@/it/lib/store";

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
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-it-ink px-5 py-3 text-white">
        <h1 className="text-xl font-extrabold">IT ур чадварын мод</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-lg bg-it-board px-2 py-1 font-extrabold text-it-ink">Түвшин {levelFromXp(xp).level}</span>
          <span>{xp} XP</span>
          <span>🔥 {streak(lessons)} өдөр</span>
        </div>
      </header>

      {!result ? (
        <section className="it-panel flex flex-col gap-3">
          <h2 className="text-2xl font-extrabold">Эхлээд түвшингээ тогтооё</h2>
          <p>
            {SKILLS.length} сэдвээс {PLACEMENT.length} асуулт, ойролцоогоор 30 минут. Асуултууд нь CompTIA, AWS, CNCF, Python
            Institute-ийн гэрчилгээний шалгалтын хэлбэрээр шинээр зохиогдсон. Мэдэхгүй асуултаа &quot;Мэдэхгүй&quot; гэж
            алгасаж болно, тэгвэл үр дүн илүү үнэн гарна.
          </p>
          <div>
            <Link href="/margad/placement" className="it-btn">
              Түвшин тогтоох тест эхлэх →
            </Link>
          </div>
        </section>
      ) : (
        <section className="it-panel flex flex-col gap-3">
          <p className="text-sm font-bold text-[#5b5a55]">
            {doneToday ? "Өнөөдрийн хичээл дууссан ✓ Хүсвэл дараагийнхыг үзэж болно" : "Өнөөдрийн 1 цаг"}
          </p>
          {next ? (
            <>
              <h2 className="text-2xl font-extrabold">{next.title}</h2>
              <p>
                {skillById(next.skill).name} · {courseById(next.course).title} · {next.goal}
              </p>
            </>
          ) : (
            <h2 className="text-xl font-extrabold">Бүх хичээлийг дуусгалаа!</h2>
          )}
          <div className="flex flex-wrap gap-3">
            {next && (
              <Link href={`/margad/lesson/${next.id}`} className="it-btn">
                Хичээл эхлэх →
              </Link>
            )}
            <Link href="/margad/path" className="it-btn-light">
              Бүх хичээл
            </Link>
            <Link href="/margad/labs" className="it-btn-light">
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
        Түвшин тогтоох тестээс {MASTERY_PCT}%-аас дээш авах эсвэл суурь курсийг нь давбал сэдэв эзэмшигдэж, дараагийнх нь нээгдэнэ.
      </p>
    </main>
  );
}
