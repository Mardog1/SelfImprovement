"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lesson, Unit } from "@/lib/curriculum";
import { dayKey, QUIZ_PASS_PCT, type Lessons } from "@/lib/progress";
import { choiceOrder } from "@/lib/shuffle";
import { skillById } from "@/lib/skills";
import { LESSONS_KEY, load, save } from "@/lib/store";

const PHASES = [
  { name: "Унших", minutes: 15 },
  { name: "Дасгал", minutes: 30 },
  { name: "Тест", minutes: 15 },
];

// `code` in the lesson text
function Text({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-soft px-1.5 py-0.5 font-mono text-[0.9em]">{part}</code>
    ) : (
      part
    ),
  );
}

type Draft = { phase: number; startedAt: number; checked: number[] };

export function LessonSession({ unit, lesson }: { unit: Unit; lesson: Lesson }) {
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
    if (!passed) return;
    const all = load<Lessons>(LESSONS_KEY) ?? {};
    // Reviewing an old lesson keeps its first result.
    if (!all[unit.id]) save(LESSONS_KEY, { ...all, [unit.id]: { date: dayKey(), correct, total: lesson.quiz.length } });
    localStorage.removeItem(draftKey);
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3 text-white">
        <Link href="/" className="font-bold">← Мод</Link>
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
            className={`rounded-xl border-[3px] border-ink py-2 ${i === draft.phase ? "bg-board" : i < draft.phase ? "bg-green text-white" : "bg-white"}`}
          >
            {p.name} · {p.minutes} мин
          </li>
        ))}
      </ol>

      <section className="panel flex flex-col gap-4">
        <div>
          <p className="text-sm text-[#5b5a55]">{skillById(unit.skill).name}</p>
          <h1 className="text-2xl font-extrabold">{unit.title}</h1>
          <p>Зорилго: {unit.goal}</p>
        </div>

        {draft.phase === 0 && (
          <>
            {lesson.read.map((p) => (
              <p key={p} className="text-lg leading-relaxed"><Text>{p}</Text></p>
            ))}
            <button className="btn self-end" onClick={() => goTo(1)}>Дасгал руу →</button>
          </>
        )}

        {draft.phase === 1 && (
          <>
            {lesson.practice.map((p, i) => (
              <label key={p} className="flex cursor-pointer gap-3 rounded-xl border-[3px] border-ink p-4">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0 accent-ink"
                  checked={draft.checked.includes(i)}
                  onChange={(e) =>
                    update({
                      ...draft,
                      checked: e.target.checked ? [...draft.checked, i] : draft.checked.filter((x) => x !== i),
                    })
                  }
                />
                <span><Text>{p}</Text></span>
              </label>
            ))}
            <div className="flex justify-between gap-3">
              <button className="btn-light" onClick={() => goTo(0)}>← Унших</button>
              <button className="btn" onClick={() => goTo(2)}>Тест рүү →</button>
            </div>
          </>
        )}

        {draft.phase === 2 && (
          <>
            {lesson.quiz.map((q, i) => (
              <fieldset key={q.text} className="flex flex-col gap-2" disabled={graded}>
                <legend className="mb-2 font-bold">{i + 1}. <Text>{q.text}</Text></legend>
                {choiceOrder(unit.id + i, q.choices.length).map((idx, pos) => (
                  <button
                    key={idx}
                    className={`choice ${graded && passed && idx === q.answer ? "!border-green" : ""}`}
                    aria-pressed={answers[i] === idx}
                    onClick={() => setAnswers((a) => ({ ...a, [i]: idx }))}
                  >
                    <span className="mr-2 font-extrabold">{"ABCD"[pos]}.</span>
                    {q.choices[idx]}
                  </button>
                ))}
                {graded && (
                  <p className="text-sm">
                    <b className={answers[i] === q.answer ? "text-green" : "text-red"}>
                      {answers[i] === q.answer ? "Зөв." : "Буруу."}
                    </b>{" "}
                    {passed && q.why}
                  </p>
                )}
              </fieldset>
            ))}
            {!graded ? (
              <button className="btn self-end" disabled={Object.keys(answers).length < lesson.quiz.length} onClick={grade}>
                Шалгах
              </button>
            ) : passed ? (
              <div className="board flex flex-col items-center gap-3 rounded-xl border-[3px] border-ink p-6">
                <p className="rounded-lg bg-white px-3 py-1 text-xl font-extrabold">Хичээл дууслаа! {correct}/{lesson.quiz.length}</p>
                <Link href="/" className="btn">Мод руу буцах →</Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold">
                  {correct}/{lesson.quiz.length}. Давахад {QUIZ_PASS_PCT}% хэрэгтэй. Текстээ нэг хараад дахин оролдоорой.
                </p>
                <button className="btn-light" onClick={() => { setAnswers({}); setGraded(false); goTo(0); }}>Дахин унших</button>
                <button className="btn" onClick={() => { setAnswers({}); setGraded(false); }}>Дахин өгөх</button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
