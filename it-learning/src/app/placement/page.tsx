"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PLACEMENT } from "@/lib/questions";
import { SKILLS, skillById } from "@/lib/skills";
import { MASTERY_PCT, scoreBySkill, xpFrom } from "@/lib/progress";
import { choiceOrder } from "@/lib/shuffle";
import { PLACEMENT_KEY, save } from "@/lib/store";
import { AnalysisCard, useAnalyze } from "@/components/AnalysisCard";

const SKIP = -1;

export default function Placement() {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const analysis = useAnalyze();
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (done) return;
    startedAt.current ??= Date.now();
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt.current!) / 1000)), 1000);
    return () => clearInterval(t);
  }, [done]);

  const q = PLACEMENT[i];
  const chosen = answers[q?.id];
  const scores = useMemo(() => (done ? scoreBySkill(answers) : null), [done, answers]);

  function pick(idx: number) {
    setAnswers((a) => ({ ...a, [q.id]: idx }));
  }

  function next() {
    if (i < PLACEMENT.length - 1) return setI(i + 1);
    save(PLACEMENT_KEY, { takenAt: new Date().toISOString(), answers, seconds });
    setDone(true);
    analysis.run(answers);
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  if (done && scores) {
    const xp = xpFrom(answers);
    const wrong = PLACEMENT.filter((x) => answers[x.id] !== x.answer);
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
        <section className="board rounded-2xl border-[3px] border-ink p-6 text-center">
          <p className="text-sm font-bold">Түвшин тогтоох тест дууслаа · {mm}:{ss}</p>
          <p className="text-5xl font-extrabold">+{xp} XP</p>
        </section>
        <AnalysisCard analyze={analysis} />
        <section className="panel">
          <h2 className="mb-3 text-xl font-extrabold">Сэдэв тус бүрээр</h2>
          <ul className="flex flex-col gap-2">
            {SKILLS.map((s) => {
              const r = scores[s.id];
              const ok = r.pct >= MASTERY_PCT;
              return (
                <li key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3">
                  <span className="font-bold">{ok ? "★ " : ""}{s.name}</span>
                  <span className="text-sm">{r.correct}/{r.total}</span>
                  <div className="col-span-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-soft">
                    <div className={ok ? "h-full bg-green" : "h-full bg-board"} style={{ width: `${r.pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        {wrong.length > 0 && (
          <section className="panel">
            <h2 className="mb-3 text-xl font-extrabold">Алдсан асуултуудын тайлбар ({wrong.length})</h2>
            <ol className="flex flex-col gap-4">
              {wrong.map((x) => (
                <li key={x.id}>
                  <p className="text-xs font-bold uppercase text-[#5b5a55]">{skillById(x.skill).name}</p>
                  <p className="font-bold">{x.text}</p>
                  <p className="text-green">✓ {x.choices[x.answer]}</p>
                  <p className="text-sm">{x.why}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
        <Link href="/" className="btn self-center">Ур чадварын мод руу →</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3 text-white">
        <Link href="/" className="font-bold">← Буцах</Link>
        <span className="text-sm">
          {i + 1}/{PLACEMENT.length} · ⏱ {mm}:{ss}
        </span>
      </header>
      <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-white">
        <div className="h-full bg-board transition-all" style={{ width: `${(i / PLACEMENT.length) * 100}%` }} />
      </div>
      <section className="panel flex flex-col gap-4">
        <p className="text-xs font-bold uppercase text-[#5b5a55]">
          {skillById(q.skill).name} · {"●".repeat(q.level)}{"○".repeat(3 - q.level)}
        </p>
        <h2 className="text-xl font-bold">{q.text}</h2>
        <div className="flex flex-col gap-2">
          {choiceOrder(q.id, q.choices.length).map((idx, pos) => (
            <button key={idx} className="choice" aria-pressed={chosen === idx} onClick={() => pick(idx)}>
              <span className="mr-2 font-extrabold">{"ABCD"[pos]}.</span>
              {q.choices[idx]}
            </button>
          ))}
          <button className="choice text-[#5b5a55]" aria-pressed={chosen === SKIP} onClick={() => pick(SKIP)}>
            Мэдэхгүй
          </button>
        </div>
        <div className="flex justify-between gap-3">
          <button className="btn-light" disabled={i === 0} onClick={() => setI(i - 1)}>
            ← Өмнөх
          </button>
          <button className="btn" disabled={chosen === undefined} onClick={next}>
            {i === PLACEMENT.length - 1 ? "Дуусгах" : "Дараах →"}
          </button>
        </div>
      </section>
    </main>
  );
}
