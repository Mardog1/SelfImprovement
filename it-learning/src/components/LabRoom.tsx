"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { labHint } from "@/app/actions";
import { checkLab, reopenLab, startLab, stopLab, type LabSession } from "@/app/lab-actions";
import type { Lab } from "@/lib/labs";
import { dayKey } from "@/lib/progress";
import { LABS_KEY, load, save } from "@/lib/store";
import { AiError, type Failure } from "./AiError";
import { RichText } from "./RichText";
import { Terminal } from "./Terminal";

const OFFLINE: Failure = { error: "Сервертэй холбогдож чадсангүй." };
type Saved = { name: string; endsAt: number };

export function LabRoom({ lab }: { lab: Lab }) {
  const key = `itl.lab.${lab.id}`;
  const [session, setSession] = useState<LabSession | null>(null);
  const [passed, setPassed] = useState<boolean[] | null>(null);
  const [failure, setFailure] = useState<(Failure & { retry: () => void }) | null>(null);
  const [left, setLeft] = useState(0);
  const [opening, open] = useTransition();
  const [checking, check] = useTransition();

  useEffect(() => {
    if (!session) return;
    const tick = () => setLeft(Math.max(0, Math.ceil((session.endsAt - Date.now()) / 60000)));
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 10000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [session]);

  // Goes back into a lab that is still running, or starts a new machine.
  function begin(fresh = false) {
    setFailure(null);
    open(async () => {
      const old = load<Saved>(key);
      if (old && fresh) void stopLab(old.name).catch(() => {});
      if (old && !fresh && old.endsAt > Date.now()) {
        const again = await reopenLab(old.name, old.endsAt).catch(() => OFFLINE);
        if ("data" in again) return setSession(again.data);
        if (again.locked) return setFailure({ ...again, retry: () => begin() });
      }
      const res = await startLab(lab.id).catch(() => OFFLINE);
      if (!("data" in res)) return setFailure({ ...res, retry: () => begin(fresh) });
      save(key, { name: res.data.name, endsAt: res.data.endsAt });
      setPassed(null);
      setSession(res.data);
    });
  }

  function verify() {
    if (!session) return;
    setFailure(null);
    check(async () => {
      const res = await checkLab(lab.id, session.name).catch(() => OFFLINE);
      if (!("data" in res)) return setFailure({ ...res, retry: verify });
      setPassed(res.data);
      const all = load<Record<string, string>>(LABS_KEY) ?? {};
      if (res.data.every(Boolean) && !all[lab.id]) save(LABS_KEY, { ...all, [lab.id]: dayKey() });
    });
  }

  function finish() {
    if (session) void stopLab(session.name).catch(() => {});
    localStorage.removeItem(key);
    setSession(null);
  }

  const done = passed?.every(Boolean) ?? false;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3 text-white">
        <Link href="/labs" className="font-bold">← Lab</Link>
        {session && <span className="text-sm">⏱ {left} мин</span>}
      </header>
      <div className={session ? "grid flex-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "mx-auto w-full max-w-3xl"}>
        <section className="panel flex flex-col gap-4 self-start">
          <h1 className="text-2xl font-extrabold">{lab.title}</h1>
          <p><RichText>{lab.story}</RichText></p>
          <ol className="flex flex-col gap-3">
            {lab.tasks.map((t, i) => (
              <Task key={t.text} labId={lab.id} index={i} text={t.text} hint={t.hint} passed={passed?.[i]} active={Boolean(session)} />
            ))}
          </ol>
          {failure && <AiError failure={failure} retry={failure.retry} />}
          {done && (
            <div className="board flex flex-col items-center gap-3 rounded-xl border-[3px] border-ink p-5">
              <p className="rounded-lg bg-white px-3 py-1 text-xl font-extrabold">Lab дууслаа!</p>
              <Link href="/labs" className="btn" onClick={finish}>Бусад lab →</Link>
            </div>
          )}
          {session ? (
            <div className="flex flex-wrap gap-3">
              {!done && (
                <button className="btn" disabled={checking || opening} onClick={verify}>{checking ? "Шалгаж байна…" : "Шалгах"}</button>
              )}
              <button className="btn-light" disabled={checking || opening} onClick={() => begin(true)}>
                {opening ? "Бэлтгэж байна…" : "Эхнээс нь эхлэх"}
              </button>
            </div>
          ) : (
            !failure && (
              <button className="btn self-start" disabled={opening} onClick={() => begin()}>
                {opening ? "Linux асааж байна…" : "Lab эхлүүлэх"}
              </button>
            )
          )}
          {!session && <p className="text-sm text-[#5b5a55]">Тусдаа түр Linux асна, 40 минутын дараа өөрөө унтарна. Компьютерт чинь нөлөөлөхгүй.</p>}
        </section>
        {session && <Terminal key={session.token} session={session} onLost={() => begin()} />}
      </div>
    </main>
  );
}

function Task(p: { labId: string; index: number; text: string; hint: string; passed?: boolean; active: boolean }) {
  const [shown, setShown] = useState(false);
  const [more, setMore] = useState<string | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, start] = useTransition();

  function ask() {
    setFailure(null);
    start(async () => {
      const res = await labHint(p.labId, p.index).catch(() => OFFLINE);
      if ("data" in res) setMore(res.data);
      else setFailure(res);
    });
  }

  return (
    <li className={`rounded-xl border-[3px] p-3 ${p.passed ? "border-green" : "border-ink"}`}>
      <p>
        <b className={p.passed ? "text-green" : p.passed === false ? "text-red" : ""}>
          {p.passed ? "✓" : p.passed === false ? "✗" : `${p.index + 1}.`}
          <span className="sr-only">{p.passed ? "Биелсэн" : p.passed === false ? "Хараахан биелээгүй" : ""}</span>
        </b>{" "}
        <RichText>{p.text}</RichText>
      </p>
      {p.active && !p.passed && (
        <div className="mt-2 text-sm">
          {!shown ? (
            <button className="underline" onClick={() => setShown(true)}>Зөвлөгөө</button>
          ) : (
            <>
              <p><RichText>{p.hint}</RichText></p>
              {more && <p className="mt-2 border-t-2 border-soft pt-2"><RichText>{more}</RichText></p>}
              {failure ? (
                <AiError failure={failure} retry={ask} />
              ) : (
                !more && <button className="mt-1 underline" disabled={busy} onClick={ask}>{busy ? "Бодож байна…" : "AI багшаас асуух"}</button>
              )}
            </>
          )}
        </div>
      )}
    </li>
  );
}
