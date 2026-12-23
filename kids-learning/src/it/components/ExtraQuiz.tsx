"use client";

import { useState, useTransition } from "react";
import { extraQuiz } from "@/it/actions";
import type { QuizItem } from "@/it/lib/lesson-schema";
import { choiceOrder } from "@/it/lib/shuffle";
import { AiError, type Failure } from "./AiError";
import { RichText } from "./RichText";

// Extra practice after the lesson quiz. It never changes the lesson result.
export function ExtraQuiz({ unitId, missed }: { unitId: string; missed: string[] }) {
  const [quiz, setQuiz] = useState<QuizItem[] | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, start] = useTransition();

  function load(topics: string[]) {
    setFailure(null);
    start(async () => {
      const res = await extraQuiz(unitId, topics).catch((): Failure => ({ error: "Сервертэй холбогдож чадсангүй." }));
      if ("data" in res) {
        setQuiz(res.data);
        setPicked({});
      } else setFailure(res);
    });
  }

  const wrongNow = quiz ? quiz.filter((q, i) => picked[i] !== q.answer).map((q) => q.text) : missed;
  const finished = !quiz || Object.keys(picked).length === quiz.length;

  return (
    <section className="it-panel flex flex-col gap-4" aria-label="Нэмэлт дасгал">
      <div>
        <h2 className="text-xl font-extrabold">AI-ийн нэмэлт асуулт</h2>
        <p className="text-sm text-[#5b5a55]">
          {missed.length ? "Алдсан ойлголтоороо дахин дасгал хий." : "Арай хэцүү асуултаар өөрийгөө сорь."} Хичээлийн дүнд нөлөөлөхгүй.
        </p>
      </div>
      {quiz?.map((q, i) => (
        <fieldset key={q.text} className="flex flex-col gap-2" disabled={picked[i] !== undefined}>
          <legend className="mb-2 font-bold">{i + 1}. <RichText>{q.text}</RichText></legend>
          {choiceOrder(q.text, q.choices.length).map((idx, pos) => (
            <button
              key={idx}
              className={`it-choice ${picked[i] !== undefined && idx === q.answer ? "!border-it-green" : ""}`}
              aria-pressed={picked[i] === idx}
              onClick={() => setPicked((p) => ({ ...p, [i]: idx }))}
            >
              <span className="mr-2 font-extrabold">{"ABCD"[pos]}.</span>
              {q.choices[idx]}
            </button>
          ))}
          {picked[i] !== undefined && (
            <p className="text-sm">
              <b className={picked[i] === q.answer ? "text-it-green" : "text-it-red"}>{picked[i] === q.answer ? "Зөв." : "Буруу."}</b>{" "}
              <RichText>{q.why}</RichText>
            </p>
          )}
        </fieldset>
      ))}
      {failure && <AiError failure={failure} retry={() => load(wrongNow)} />}
      {finished && !failure && (
        <button className="it-btn-light self-start" disabled={busy} onClick={() => load(wrongNow)}>
          {busy ? "Асуулт зохиож байна…" : quiz ? "Дахиад 4 асуулт" : "4 асуулт авах"}
        </button>
      )}
    </section>
  );
}
