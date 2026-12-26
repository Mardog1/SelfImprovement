"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { isScored, type Question } from "@/lib/games";
import { lessonById, lessonsFor, makeQuiz, SUBJECTS, type SubjectId } from "@/lib/curriculum";
import { saveResult } from "@/app/actions";
import { saveGuestResult } from "@/lib/guest";
import { useKidBase } from "@/lib/kid-base";
import { sfx } from "@/lib/sfx";
import { CHEERS, RESULTS, RETRY } from "@/lib/cheers";
import { kidVoice, preload, speak, stopSpeaking, useAutoRead, useCanSpeak, useOwnVoice } from "@/lib/speech";
import { keepUnfinished, useUnfinished } from "@/lib/unfinished";
import LinkBusy from "./LinkBusy";
import Mascot, { type Mood } from "./Mascot";
import Rich, { Pic } from "./Rich";
import { Choice, Match, Memory, Order, Pairs } from "./game/quiz";
import { Clock, Echo, Feed, Jump, Mix, Move, Pay, Sort, Spell, Trace } from "./game/hands";
import { Build, Dig, Path } from "./game/wonders";

/** `player` keeps a half-done lesson apart for each child on a shared device. */
type Props = { player: string } & ({ mode: "lesson"; lessonId: string } | { mode: "quiz"; grade: 1 | 2; subject: SubjectId });

function Speaker({ text, big = false }: { text: string; big?: boolean }) {
  if (!useCanSpeak(text)) return null;
  return (
    <button type="button" aria-label="Сонсох" onClick={() => speak(text)} className={`flex shrink-0 items-center justify-center rounded-full bg-[#e4f3ff] transition active:scale-90 ${big ? "h-20 w-20" : "h-14 w-14"}`}>
      <Pic e="🔊" size={big ? 44 : 32} />
    </button>
  );
}

/** Drawn, not typed: phones show the ▶ character as a coloured emoji. */
const Play = () => <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden className="inline-block align-[-.12em]"><path d="M6 3.5v17a1.5 1.5 0 0 0 2.3 1.3l13-8.5a1.5 1.5 0 0 0 0-2.6l-13-8.5A1.5 1.5 0 0 0 6 3.5z" /></svg>;

const Exit = ({ href }: { href: string }) => <Link href={href} aria-label="Гарах" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-black text-soft shadow"><LinkBusy />✕</Link>;

export default function Game(props: Props) {
  const lesson = props.mode === "lesson" ? lessonById(props.lessonId) : undefined;
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const startedAt = useRef(0);

  const subject = props.mode === "lesson" ? lesson?.subject ?? "mat" : props.subject;
  const grade = props.mode === "lesson" ? lesson?.grade ?? 1 : props.grade;
  const base = useKidBase();
  const back = `${base}/${subject}`;
  const id = props.mode === "lesson" ? props.lessonId : `${grade}-${subject}-quiz`;
  const left = useUnfinished(props.player, id);
  const title = lesson ? lesson.title : `${SUBJECTS[subject].name}: сорил`;
  const intro = lesson ? lesson.intro : "Сурсан бүхнээ шалгацгаая!";

  // In the owner's voice the lesson is explained as soon as it opens.
  const auto = useAutoRead(), own = useOwnVoice(), waiting = !questions;
  const explain = `${title}. ${intro}`;
  useEffect(() => {
    if (!waiting || !auto || !own || !kidVoice.can(explain)) return;
    speak(explain);
    return () => stopSpeaking();
  }, [waiting, auto, own, explain]);

  const play = (qs: Question[], from?: { i: number; score: number; mistakes: string[]; sec: number }) => {
    sfx.star(0);
    preload([...qs.slice(from?.i).map((q) => q.prompt), ...CHEERS, ...RETRY, ...RESULTS]);
    setQuestions(qs);
    setI(from?.i ?? 0); setScore(from?.score ?? 0); setMistakes(from?.mistakes ?? []); setRound((r) => r + 1);
    startedAt.current = Date.now() - (from?.sec ?? 0) * 1000;
  };
  // Questions are random, so they are built when the child presses Play (in the browser).
  const start = () => {
    keepUnfinished(props.player, id, null);
    play(props.mode === "lesson" ? lesson!.make() : makeQuiz(props.grade, props.subject));
  };

  if (props.mode === "lesson" && !lesson) return <p>Хичээл олдсонгүй.</p>;

  if (!questions) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
      <Exit href={back} />
      <div className="card pop space-y-6 text-center">
        <div className="flex items-end justify-center gap-2"><Mascot size={130} /><Pic e={props.mode === "quiz" ? "🏆" : lesson?.icon ?? SUBJECTS[subject].icon} size={92} className="bob mb-6" /></div>
        <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h1>
        <div className="flex items-center justify-center gap-3"><p className="text-xl font-bold text-soft"><Rich>{intro}</Rich></p><Speaker text={explain} /></div>
        {left ? (
          <>
            <div className="mx-auto h-6 max-w-sm overflow-hidden rounded-full bg-[#eceaf6] p-1"><div className="h-full rounded-full bg-gradient-to-r from-[#ffd257] to-[#ffae1a]" style={{ width: `${(left.i / left.questions.length) * 100}%` }} /></div>
            <button className="btn btn-grass w-full py-5 text-2xl sm:text-3xl" onClick={() => play(left.questions, left)}><Play /> Үргэлжлүүлье!</button>
            <button className="btn btn-sun text-xl" onClick={start}><Pic e="🔁" size={32} /> Эхнээс нь</button>
          </>
        ) : <button className="btn btn-grass px-14 py-5 text-3xl" onClick={start}><Play /> Тоглоё!</button>}
      </div>
      </div>
    );
  }

  const total = Math.max(1, questions.filter(isScored).length);
  if (i >= questions.length) {
    // The next lesson on the road, one tap away; after the last one comes the quiz.
    const road = lesson ? lessonsFor(grade, subject) : [];
    const after = road[road.findIndex((l) => l.id === lesson?.id) + 1];
    const onward = !lesson ? back : after ? `${base}/lesson/${after.id}` : `${base}/quiz/${subject}`;
    return <Result score={score} total={total} back={back} onward={onward} again={start} />;
  }

  const q = questions[i];
  const next = (firstTry: boolean) => {
    const newScore = score + (firstTry && isScored(q) ? 1 : 0);
    const newMistakes = firstTry ? mistakes : [...mistakes, q.prompt];
    setScore(newScore);
    setMistakes(newMistakes);
    const sec = Math.round((Date.now() - startedAt.current) / 1000);
    keepUnfinished(props.player, id, i < questions.length - 1 ? { questions, i: i + 1, score: newScore, mistakes: newMistakes, sec } : null);
    if (i === questions.length - 1) {
      const result = {
        lessonId: id,
        subject, grade, kind: props.mode, score: questions.some(isScored) ? newScore : 1, total,
        durationSec: sec, mistakes: newMistakes,
      };
      // A guest has no account: the stars stay on this device and nothing is sent.
      if (base === "/try") saveGuestResult(result.lessonId, result.score / result.total);
      else void saveResult(result);
      if (!questions.some(isScored)) setScore(1);
    }
    setI(i + 1);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div className="flex items-center gap-4">
        <Exit href={back} />
        <div className="h-6 flex-1 overflow-hidden rounded-full bg-white p-1 shadow">
          <div className="h-full rounded-full bg-gradient-to-r from-[#ffd257] to-[#ffae1a] transition-all duration-500" style={{ width: `${Math.max(6, (i / questions.length) * 100)}%` }} />
        </div>
        <span className="display flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xl font-extrabold shadow"><Pic e="⭐" size={28} />{score}</span>
      </div>
      <Round key={`${round}-${i}`} q={q} n={i} next={next} />
    </div>
  );
}

function Round({ q, n, next }: { q: Question; n: number; next: (firstTry: boolean) => void }) {
  const [state, setState] = useState<"play" | "no" | "yes">("play");
  const [hint, setHint] = useState<string | null>(null);
  const errors = useRef(0);
  const auto = useAutoRead();
  const voice = useCanSpeak(q.prompt);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (auto && voice) speak(q.prompt);
    return () => stopSpeaking();
  }, [auto, voice, q.prompt]);
  const praise = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => { clearTimeout(calm.current); clearTimeout(praise.current); }, []);

  const nudge = useCallback((text: string) => {
    setState("no");
    setHint(text);
    speak(text);
    clearTimeout(calm.current);
    calm.current = setTimeout(() => setState((s) => (s === "no" ? "play" : s)), 900);
  }, []);
  const miss = useCallback((h?: string) => {
    errors.current++;
    sfx.no();
    nudge(h ?? RETRY[errors.current % RETRY.length]);
  }, [nudge]);

  const done = useCallback(() => {
    clearTimeout(calm.current);
    setState("yes");
    sfx.yes();
    setHint(null);
    // Praise is spoken only in the owner's voice, just after the chime starts.
    const cheer = CHEERS[n % CHEERS.length], spoken = kidVoice.can(cheer);
    stopSpeaking();
    if (spoken) praise.current = setTimeout(() => speak(cheer), 250);
    calm.current = setTimeout(() => next(errors.current === 0), spoken ? 1750 : 1350);
  }, [next, n]);

  const locked = state === "yes";
  const mood: Mood = state === "yes" ? "happy" : state === "no" ? "think" : "idle";
  const say = state === "yes" ? CHEERS[n % CHEERS.length] : hint;
  const p = { miss, nudge, done, locked };

  return (
    // Boards fill a phone, so there the hint makes room again as soon as the child goes on.
    <div className="card pop space-y-6 !p-5 sm:!p-7" onPointerDown={q.kind === "build" || q.kind === "path" ? () => setHint(null) : undefined}>
      <div className="flex items-center gap-3">
        <h2 className="flex-1 text-xl font-extrabold leading-snug sm:text-2xl"><Rich>{q.prompt}</Rich></h2>
        <Speaker text={q.prompt} />
      </div>
      {q.kind === "choice" && <Choice q={q} {...p} />}
      {q.kind === "memory" && <Memory q={q} {...p} />}
      {q.kind === "order" && <Order q={q} {...p} />}
      {q.kind === "match" && <Match q={q} {...p} />}
      {q.kind === "pairs" && <Pairs q={q} {...p} />}
      {q.kind === "feed" && <Feed q={q} {...p} />}
      {q.kind === "jump" && <Jump q={q} {...p} />}
      {q.kind === "spell" && <Spell q={q} {...p} />}
      {q.kind === "trace" && <Trace q={q} {...p} />}
      {q.kind === "sort" && <Sort q={q} {...p} />}
      {q.kind === "pay" && <Pay q={q} {...p} />}
      {q.kind === "clock" && <Clock q={q} {...p} />}
      {q.kind === "echo" && <Echo q={q} {...p} />}
      {q.kind === "mix" && <Mix q={q} {...p} />}
      {q.kind === "dig" && <Dig q={q} {...p} />}
      {q.kind === "build" && <Build q={q} {...p} />}
      {q.kind === "path" && <Path q={q} {...p} />}
      {q.kind === "move" && <Move q={q} {...p} />}
      {/* Stays on screen while it speaks, also when the question is taller than the phone. */}
      <div className={`flex min-h-[92px] items-end gap-3 ${say ? "pointer-events-none sticky bottom-3 z-10" : ""}`} aria-live="polite">
        <Mascot mood={mood} size={78} className={state === "yes" ? "hop" : ""} />
        {say && <p className={`pop mb-4 rounded-2xl rounded-bl-sm px-5 py-3 text-lg font-extrabold ${state === "yes" ? "bg-[#e6fbf1] text-[#14794d]" : "bg-[#fff1d6] text-[#8a5600]"}`}><Rich>{say}</Rich></p>}
      </div>
    </div>
  );
}

function Result({ score, total, back, onward, again }: { score: number; total: number; back: string; onward: string; again: () => void }) {
  const ratio = score / total;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  const text = RESULTS[stars - 1];
  useEffect(() => {
    const ts = Array.from({ length: stars }, (_, k) => setTimeout(() => sfx.star(k), 300 + k * 400));
    if (stars > 1) ts.push(setTimeout(() => void confetti({ particleCount: 60 * stars, spread: 80, origin: { y: 0.55 }, disableForReducedMotion: true }), 350 + stars * 400));
    speak(text);
    return () => { ts.forEach(clearTimeout); stopSpeaking(); };
  }, [stars, text]);
  return (
    <div className="card pop mx-auto max-w-xl space-y-6 text-center">
      <div className="flex items-end justify-center gap-2">
        {[0, 1, 2].map((k) => <span key={k} className="pop" style={{ animationDelay: `${0.3 + k * 0.4}s` }}><Pic e="⭐" size={k === 1 ? 116 : 84} className={k < stars ? "" : "opacity-25 grayscale"} /></span>)}
      </div>
      <Mascot mood="happy" size={150} className="mx-auto" />
      <h2 className="text-2xl font-extrabold sm:text-3xl">{text}</h2>
      <div className="flex flex-wrap justify-center gap-4">
        {stars > 1 && <Link className="btn btn-grass w-full text-3xl" href={onward}><LinkBusy /><Play /> Цааш явъя</Link>}
        <button className={`btn text-xl ${stars > 1 ? "btn-sun" : "btn-grass w-full !text-3xl"}`} onClick={again}><Pic e="🔁" size={32} /> Дахин</button>
        <Link className="btn btn-grape text-xl" href={back}><LinkBusy /><Pic e="🗺️" size={32} /> Зам</Link>
      </div>
    </div>
  );
}
