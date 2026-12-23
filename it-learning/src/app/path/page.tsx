"use client";

import Link from "next/link";
import { unitsOf } from "@/lib/curriculum";
import { nodeStates, scoreBySkill } from "@/lib/progress";
import { SKILLS } from "@/lib/skills";
import { useLessons, usePlacement } from "@/lib/store";

const LABEL = { mastered: "Эзэмшсэн", open: "Нээлттэй", locked: "Түгжээтэй" };

export default function Path() {
  const result = usePlacement();
  const lessons = useLessons();
  const states = nodeStates(result ? scoreBySkill(result.answers) : null, lessons);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3 text-white">
        <Link href="/" className="font-bold">← Мод</Link>
        <h1 className="font-extrabold">Сургалтын зам</h1>
      </header>
      {SKILLS.map((s) => (
        <section key={s.id} id={s.id} className="panel scroll-mt-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-xl font-extrabold">{s.name}</h2>
            <p className="text-sm font-bold">{LABEL[states[s.id]]}</p>
            <p className="w-full text-sm text-[#5b5a55]">Зорилтот шалгалт: {s.exam}</p>
          </div>
          <ol className="flex flex-col gap-2">
            {unitsOf(s.id).map((x, i) => {
              const done = lessons[x.id];
              const canOpen = x.lesson && states[s.id] !== "locked";
              const body = (
                <>
                  <span className="font-bold">
                    {done ? "✓" : `${i + 1}.`} {x.title}
                  </span>
                  <span className="block text-sm opacity-80">
                    {x.goal}
                    {done ? ` · ${done.correct}/${done.total}` : x.lesson ? "" : " · Бэлтгэгдэж байна"}
                  </span>
                </>
              );
              return (
                <li key={x.id}>
                  {canOpen ? (
                    <Link href={`/lesson/${x.id}`} className="choice block">
                      {body}
                    </Link>
                  ) : (
                    <div className="rounded-xl border-[3px] border-dashed border-[#a8a294] px-4 py-3 text-[#5b5a55]">{body}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </main>
  );
}
