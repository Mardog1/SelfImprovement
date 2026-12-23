"use client";

import { useState, useTransition } from "react";
import { askTutor } from "@/it/actions";
import type { Lesson, Unit } from "@/it/lib/curriculum";
import { AiError, type Failure } from "./AiError";
import { RichText } from "./RichText";

type Msg = { role: "user" | "assistant"; content: string };

export function Tutor({ unit, lesson, inQuiz }: { unit: Unit; lesson: Lesson; inQuiz: boolean }) {
  const [log, setLog] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, start] = useTransition();

  // `next` always ends with the question being asked.
  function ask(next: Msg[]) {
    setLog(next);
    setFailure(null);
    start(async () => {
      const res = await askTutor(unit.id, [...lesson.read, ...lesson.practice], inQuiz, next.slice(-21)).catch(
        (): Failure => ({ error: "Сервертэй холбогдож чадсангүй." }),
      );
      if ("data" in res) setLog([...next, { role: "assistant", content: res.data }]);
      else setFailure(res);
    });
  }

  return (
    <section className="it-panel flex flex-col gap-3" aria-label="AI багш">
      <h2 className="text-xl font-extrabold">AI багшаас асуух</h2>
      {log.length === 0 && (
        <p className="text-sm text-[#5b5a55]">Ойлгоогүй хэсгээ асуу. AI алдаж болно, чухал зүйлийг давхар шалгаарай.</p>
      )}
      <div className="flex flex-col gap-3" aria-live="polite">
        {log.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "self-end rounded-xl bg-it-board px-4 py-2 font-medium" : "leading-relaxed"}
          >
            <RichText>{m.content}</RichText>
          </div>
        ))}
        {busy && <p className="text-sm text-[#5b5a55]">Бодож байна…</p>}
      </div>
      {failure && <AiError failure={failure} retry={() => ask(log)} />}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const q = draft.trim();
          if (!q || busy) return;
          // An unanswered question is replaced, so turns keep alternating.
          const done = log.at(-1)?.role === "user" ? log.slice(0, -1) : log;
          setDraft("");
          ask([...done, { role: "user", content: q }]);
        }}
      >
        <input
          className="min-w-0 flex-1 rounded-xl border-[3px] border-it-ink px-3 py-2"
          aria-label="Асуулт"
          placeholder="Жишээ нь: RAM яагаад түр санах ой вэ?"
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="it-btn" disabled={busy || !draft.trim()}>Асуух</button>
      </form>
    </section>
  );
}
