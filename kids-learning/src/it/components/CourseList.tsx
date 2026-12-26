"use client";

import Link from "next/link";
import { coursesOf, type Unit } from "@/it/lib/curriculum";
import { labForUnit } from "@/it/lib/labs";
import type { Lessons } from "@/it/lib/progress";
import type { SkillId } from "@/it/lib/skills";

// A topic's courses. The one holding `next` starts open.
export function CourseList({ skill, lessons, next }: { skill: SkillId; lessons: Lessons; next: Unit | null }) {
  return (
    <div className="flex flex-col gap-3">
      {coursesOf(skill).map((c) => {
        const done = c.units.filter((x) => lessons[x.id]).length;
        const labs = c.units.filter((x) => labForUnit(x.id)).length;
        return (
          <details key={c.id} open={next?.course === c.id} className="group rounded-xl border-[3px] border-it-ink">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg p-4 hover:bg-it-soft [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block text-lg font-extrabold">{done === c.units.length ? "✓ " : ""}{c.title}</span>
                <span className="block text-sm text-[#5b5a55]">{c.exam}</span>
                <span className="mt-1 block text-sm font-bold">
                  {done}/{c.units.length} хичээл{labs ? ` · ${labs} lab` : ""}
                </span>
              </span>
              <span aria-hidden className="shrink-0 text-xl font-extrabold transition group-open:rotate-90">›</span>
            </summary>
            <ol className="flex flex-col gap-2 border-t-[3px] border-it-ink p-3">
              {c.units.map((x, i) => (
                <li key={x.id}>
                  <Link href={`/margad/lesson/${x.id}`} prefetch={false} className={`it-choice block ${next?.id === x.id ? "!bg-it-board" : ""}`}>
                    <span className="font-bold">
                      {lessons[x.id] ? "✓" : `${i + 1}.`} {x.title}
                    </span>
                    <span className="block text-sm opacity-80">
                      {x.goal}
                      {lessons[x.id] && ` · ${lessons[x.id].correct}/${lessons[x.id].total}`}
                    </span>
                    {(labForUnit(x.id) || !x.lesson) && (
                      <span className="mt-1 block text-xs font-bold">{labForUnit(x.id) ? "Lab-тай" : "AI бичнэ"}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </div>
  );
}
