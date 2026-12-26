"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { courseById, type Lesson, type Unit } from "@/it/lib/curriculum";
import { dayKey, QUIZ_PASS_PCT, type Lessons } from "@/it/lib/progress";
import { choiceOrder } from "@/it/lib/shuffle";
import { labForUnit } from "@/it/lib/labs";
import { skillById } from "@/it/lib/skills";
import { MAX_MISSES, type Miss } from "@/it/lib/analysis-schema";
import { LESSONS_KEY, load, MISSES_KEY, save } from "@/it/lib/store";
import { ExtraQuiz } from "./ExtraQuiz";
import { RichText } from "./RichText";
import { Tutor } from "./Tutor";

const PHASES = [
  { name: "Унших", minutes: 15 },
  { name: "Дасгал", minutes: 30 },
  { name: "Тест", minutes: 15 },
];

type Draft = { phase: number; startedAt: number; checked: number[] };

export function LessonSession({
  unit,
  lesson,
  byAi,
  children,
}: {
  unit: Unit;
  lesson: Lesson;
  byAi: boolean;
  children?: ReactNode; // shown while reading
}) {
  const draftKey = `itl.draft.${unit.id}`;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [now, setNow] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [graded, setGraded] = useState(false);

  // Restore after a refresh, so the hour in progress is not lost.
  useEffect(() => {
    const t = setTimeout(() => {
      setNow(Date.now());
      setDraft(load<Draft>(draftKey) ?? { phase: 0, startedAt: Date.now(), checked: [] });
    }, 0);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(t);
      clearInterval(tick);
    };
  }, [draftKey]);

  const lab = labForUnit(unit.id);
  if (!draft) return <main className="flex-1" />;

  function update(d: Draft) {
    setDraft(d);
    save(draftKey, d);
  }
  const goTo = (phase: number) => {
    update({ ...draft, phase, startedAt: Date.now() });
    window.scrollTo(0, 0);
  };

  const left = Math.max(0, PHASES[draft.phase].minutes * 60 - Math.floor((now - draft.startedAt) / 1000));
  const correct = lesson.quiz.filter((q, i) => answers[i] === q.answer).length;
  const passed = (correct / lesson.quiz.length) * 100 >= QUIZ_PASS_PCT;

  function grade() {
    setGraded(true);
    const missed: Miss[] = lesson.quiz
      .filter((q, i) => answers[i] !== q.answer)
      .map((q) => ({ unitId: unit.id, text: q.text, date: dayKey() }));
    if (missed.length) save(MISSES_KEY, [...(load<Miss[]>(MISSES_KEY) ?? []), ...missed].slice(-MAX_MISSES));
    if (!passed) return;
    const all = load<Lessons>(LESSONS_KEY) ?? {};
    // Reviewing an old lesson keeps its first result.
    if (!all[unit.id]) save(LESSONS_KEY, { ...all, [unit.id]: { date: dayKey(), correct, total: lesson.quiz.length } });
    localStorage.removeItem(draftKey);
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-it-ink px-5 py-3 text-white">
        <Link href="/margad" className="font-bold">← Мод</Link>
        {!graded && (
          <span className="text-sm tabular-nums">
            {left > 0
              ? `⏱ ${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`
              : "Цаг дууссан, тайван дуусгаарай"}
          </span>
        )}
      </header>

      <ol className="grid grid-cols-3 gap-2 text-center text-sm font-bold">
        {PHASES.map((p, i) => (
          <li
            key={p.name}
            aria-current={i === draft.phase ? "step" : undefined}
            className={`rounded-xl border-[3px] border-it-ink py-2 ${i === draft.phase ? "bg-it-board" : i < draft.phase ? "bg-it-green text-white" : "bg-white"}`}
          >
            {p.name} · {p.minutes} мин
          </li>
        ))}
      </ol>

      <section className="it-panel flex flex-col gap-4">
        <div>
          <p className="text-sm text-[#5b5a55]">
            {skillById(unit.skill).name} · {courseById(unit.course).title}
            {byAi && " · AI бичсэн, алдаатай байж болно"}
          </p>
          <h1 className="text-2xl font-extrabold">{unit.title}</h1>
          <p>Зорилго: {unit.goal}</p>
        </div>

        {draft.phase === 0 && (
          <>
            {children}
            {lesson.read.map((p) => (
              <p key={p} className="text-lg leading-relaxed"><RichText>{p}</RichText></p>
            ))}
            <button className="it-btn self-end" onClick={() => goTo(1)}>Дасгал руу →</button>
          </>
        )}

        {draft.phase === 1 && (
          <>
            {lab && (
              <Link href={`/margad/lab/${lab.id}`} target="_blank" className="it-board rounded-xl border-[3px] border-it-ink p-4">
                <span className="rounded-lg bg-white px-2 py-1 font-extrabold">Lab: {lab.title} · жинхэнэ терминал дээр →</span>
              </Link>
            )}
            {lesson.practice.map((p, i) => (
              <label key={p} className="flex cursor-pointer gap-3 rounded-xl border-[3px] border-it-ink p-4">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0 accent-it-ink"
                  checked={draft.checked.includes(i)}
                  onChange={(e) =>
                    update({
                      ...draft,
                      checked: e.target.checked ? [...draft.checked, i] : draft.checked.filter((x) => x !== i),
                    })
                  }
                />
                <span><RichText>{p}</RichText></span>
              </label>
            ))}
            <div className="flex justify-between gap-3">
              <button className="it-btn-light" onClick={() => goTo(0)}>← Унших</button>
              <button className="it-btn" onClick={() => goTo(2)}>Тест рүү →</button>
            </div>
          </>
        )}

        {draft.phase === 2 && (
          <>
            {lesson.quiz.map((q, i) => (
              <fieldset key={q.text} className="flex flex-col gap-2" disabled={graded}>
                <legend className="mb-2 font-bold">{i + 1}. <RichText>{q.text}</RichText></legend>
                {choiceOrder(unit.id + i, q.choices.length).map((idx, pos) => (
                  <button
                    key={idx}
                    className={`it-choice ${graded && passed && idx === q.answer ? "!border-it-green" : ""}`}
                    aria-pressed={answers[i] === idx}
                    onClick={() => setAnswers((a) => ({ ...a, [i]: idx }))}
                  >
                    <span className="mr-2 font-extrabold">{"ABCD"[pos]}.</span>
                    {q.choices[idx]}
                  </button>
                ))}
                {graded && (
                  <p className="text-sm">
                    <b className={answers[i] === q.answer ? "text-it-green" : "text-it-red"}>
                      {answers[i] === q.answer ? "Зөв." : "Буруу."}
                    </b>{" "}
                    {passed && q.why}
                  </p>
                )}
              </fieldset>
            ))}
            {!graded ? (
              <button className="it-btn self-end" disabled={Object.keys(answers).length < lesson.quiz.length} onClick={grade}>
                Шалгах
              </button>
            ) : passed ? (
              <div className="it-board flex flex-col items-center gap-3 rounded-xl border-[3px] border-it-ink p-6">
                <p className="rounded-lg bg-white px-3 py-1 text-xl font-extrabold">Хичээл дууслаа! {correct}/{lesson.quiz.length}</p>
                <Link href="/margad" className="it-btn">Мод руу буцах →</Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold">
                  {correct}/{lesson.quiz.length}. Давахад {QUIZ_PASS_PCT}% хэрэгтэй. Текстээ нэг хараад дахин оролдоорой.
                </p>
                <button className="it-btn-light" onClick={() => { setAnswers({}); setGraded(false); goTo(0); }}>Дахин унших</button>
                <button className="it-btn" onClick={() => { setAnswers({}); setGraded(false); }}>Дахин өгөх</button>
              </div>
            )}
          </>
        )}
      </section>

      {graded && (
        <ExtraQuiz unitId={unit.id} missed={lesson.quiz.filter((q, i) => answers[i] !== q.answer).map((q) => q.text)} />
      )}
      <Tutor unit={unit} lesson={lesson} inQuiz={draft.phase === 2 && !(graded && passed)} />
    </main>
  );
}
