"use client";

import Link from "next/link";
import { CourseList } from "@/it/components/CourseList";
import { COURSES, UNITS } from "@/it/lib/curriculum";
import { LABS } from "@/it/lib/labs";
import { nextUnit, nodeStates, scoreBySkill } from "@/it/lib/progress";
import { SKILLS } from "@/it/lib/skills";
import { useLessons, usePlacement } from "@/it/lib/store";

const LABEL = { mastered: "Суурийг эзэмшсэн", open: "Нээлттэй", locked: "Дараа үзвэл дээр" };

export default function Path() {
  const result = usePlacement();
  const lessons = useLessons();
  const states = nodeStates(result ? scoreBySkill(result.answers) : null, lessons);
  const next = nextUnit(states, lessons);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-it-ink px-5 py-3 text-white">
        <Link href="/margad" className="font-bold">← Мод</Link>
        <h1 className="font-extrabold">Сургалтын зам</h1>
      </header>
      <section className="it-panel flex flex-col gap-3">
        <p className="font-bold">
          {COURSES.length} курс, {UNITS.length} хичээл, {LABS.length} lab
        </p>
        <p className="text-sm">Суурь курс нь дараагийн сэдвийг нээнэ. Бусад курсээс сонирхсоноо хэдийд ч сонгож болно.</p>
        <nav className="flex flex-wrap gap-2 text-sm font-bold">
          {SKILLS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-lg border-2 border-it-ink px-3 py-2 hover:bg-it-soft">{s.name}</a>
          ))}
        </nav>
      </section>
      {SKILLS.map((s) => (
        <section key={s.id} id={s.id} className="it-panel scroll-mt-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-xl font-extrabold">{s.name}</h2>
            <p className="text-sm font-bold">{LABEL[states[s.id]]}</p>
          </div>
          <CourseList skill={s.id} lessons={lessons} next={next} />
        </section>
      ))}
    </main>
  );
}
