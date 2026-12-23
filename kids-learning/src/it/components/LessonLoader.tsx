"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { writeLesson } from "@/it/actions";
import type { Lesson, Unit } from "@/it/lib/curriculum";
import { PLACEMENT } from "@/it/lib/questions";
import { skillById } from "@/it/lib/skills";
import { GENERATED_KEY, load, save, useAnalysis, useGenerated, usePlacement } from "@/it/lib/store";
import { AiError, type Failure } from "./AiError";
import { LessonSession } from "./LessonSession";

// Written lessons open directly. The others are written once by AI and then kept in this browser.
export function LessonLoader({ unit }: { unit: Unit }) {
  const generated = useGenerated()[unit.id];
  const placement = usePlacement();
  const saved = useAnalysis();
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, start] = useTransition();

  function write() {
    setFailure(null);
    start(async () => {
      const analysis = saved && {
        summary: saved.summary,
        strengths: saved.strengths,
        gaps: saved.gaps,
        lessonAdvice: saved.lessonAdvice,
      };
      const missed = placement ? PLACEMENT.filter((q) => placement.answers[q.id] !== q.answer).map((q) => q.id) : [];
      const res = await writeLesson(unit.id, missed, analysis).catch((): Failure => ({ error: "Сервертэй холбогдож чадсангүй." }));
      if ("data" in res) save(GENERATED_KEY, { ...load<Record<string, Lesson>>(GENERATED_KEY), [unit.id]: res.data });
      else setFailure(res);
    });
  }

  const lesson = generated ?? unit.lesson;
  if (lesson)
    return (
      <LessonSession key={generated ? "ai" : "base"} unit={unit} lesson={lesson} byAi={Boolean(generated)}>
        {!generated && saved && (
          <div className="rounded-xl border-[3px] border-dashed border-it-ink p-4">
            {failure ? (
              <AiError failure={failure} retry={write} />
            ) : (
              <>
                <p className="mb-2 text-sm">Энэ бол бүгдэд ижил бэлэн хичээл. AI үүнийг чиний дүнд тааруулж шинээр бичиж чадна.</p>
                <button className="it-btn-light text-sm" disabled={busy} onClick={write}>
                  {busy ? "Бичиж байна, 1-2 минут болж магадгүй…" : "Надад тааруулж бичүүлэх"}
                </button>
              </>
            )}
          </div>
        )}
      </LessonSession>
    );

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="rounded-2xl bg-it-ink px-5 py-3 text-white">
        <Link href="/margad" className="font-bold">← Мод</Link>
      </header>
      <section className="it-panel flex flex-col gap-4">
        <div>
          <p className="text-sm text-[#5b5a55]">{skillById(unit.skill).name}</p>
          <h1 className="text-2xl font-extrabold">{unit.title}</h1>
          <p>Зорилго: {unit.goal}</p>
        </div>
        <p>AI багш энэ хичээлийг түвшин тогтоох тестийн чинь дүнд тааруулж бичнэ. Нэг удаа бичээд энэ browser-т хадгална.</p>
        {failure ? (
          <AiError failure={failure} retry={write} />
        ) : (
          <button className="it-btn self-start" disabled={busy} onClick={write}>
            {busy ? "Хичээл бичиж байна, 1-2 минут болж магадгүй…" : "Хичээлээ бэлтгүүлэх"}
          </button>
        )}
      </section>
    </main>
  );
}
