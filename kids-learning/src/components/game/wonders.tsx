"use client";
// The games of "Гайхалтай ертөнц": dig, build with blocks, plan a way.
import { useEffect, useRef, useState } from "react";
import type { BuildQ, DigQ, PathQ } from "@/lib/games";
import { stepFrom, type Step } from "@/lib/wonders";
import { sfx } from "@/lib/sfx";
import { Pic } from "@/components/Rich";
import { Options } from "./quiz";
import type { PlayProps } from "./shared";

// ---------------- Dig in the sand ----------------
const DIG = 6;
export function Dig({ q, miss, done, locked }: PlayProps<DigQ>) {
  const [clear, setClear] = useState<ReadonlySet<number>>(new Set());
  const brushing = useRef(false);
  const found = clear.size >= DIG * DIG * 0.6;
  // One touch brushes a cell and its neighbours, so a stroke or a few taps are enough.
  const brush = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * DIG), y = Math.floor(((e.clientY - r.top) / r.height) * DIG);
    const cells = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < DIG && b < DIG).map(([a, b]) => b * DIG + a);
    if (cells.every((c) => clear.has(c))) return;
    sfx.tap();
    setClear(new Set([...clear, ...cells]));
  };
  return (
    <div className="space-y-5">
      <div className="relative mx-auto aspect-square w-full max-w-[280px] cursor-pointer touch-none select-none overflow-hidden rounded-3xl bg-[#8a5a35]"
        onPointerDown={(e) => { brushing.current = true; e.currentTarget.setPointerCapture(e.pointerId); brush(e); }}
        onPointerMove={(e) => { if (brushing.current) brush(e); }}
        onPointerUp={() => { brushing.current = false; }} onPointerCancel={() => { brushing.current = false; }}>
        {/* A pale shape like a fossil; it gets its colours back when the child names it. */}
        <span aria-hidden={!locked} className="absolute inset-0 flex items-center justify-center transition duration-500" style={{ filter: locked ? "none" : "brightness(0) invert(.93) sepia(.35)" }}><Pic e={q.options[q.answer]} size={210} /></span>
        <div className="absolute inset-0 grid grid-cols-6">
          {Array.from({ length: DIG * DIG }, (_, i) => (
            <span key={i} className={`transition duration-300 ${clear.has(i) || locked ? "scale-50 opacity-0" : ""}`} style={{ background: ["#f3cf8e", "#eec47c", "#f7d79c"][(i * 7 + Math.floor(i / DIG)) % 3] }} />
          ))}
        </div>
        {!clear.size && <span className="bob pointer-events-none absolute inset-0 flex items-center justify-center"><Pic e="🧹" size={96} /></span>}
      </div>
      {!found && (
        // The same thing for children on a keyboard.
        <button type="button" className="sr-only" onClick={() => setClear(new Set(Array.from({ length: DIG * DIG }, (_, i) => i)))}>Бүгдийг арчих</button>
      )}
      {found && <Options options={q.options} answer={q.answer} locked={locked} onRight={done} onWrong={() => miss()} />}
    </div>
  );
}

// ---------------- Build with blocks ----------------
const BLOCKS: Record<string, [string, string]> = {
  r: ["#ff5d6c", "улаан"], o: ["#ff9a3d", "улбар шар"], y: ["#ffd02e", "шар"], g: ["#45c97a", "ногоон"], b: ["#3d9dff", "цэнхэр"],
  p: ["#a06bf5", "нил ягаан"], w: ["#f4f2fb", "цагаан"], k: ["#3a3958", "хар"], n: ["#a8703f", "хүрэн"],
};
const Block = ({ c }: { c: string }) => (c === "." ? null : (
  <span className="block h-full w-full rounded-[18%]" style={{ background: BLOCKS[c][0], boxShadow: "inset 0 -.28em 0 rgb(0 0 0 / .16), inset 0 .2em 0 rgb(255 255 255 / .45)" }} />
));

export function Build({ q, miss, nudge, done, locked }: PlayProps<BuildQ>) {
  const w = q.goal[0].length, goal = q.goal.join("");
  const given = (i: number) => q.mirror && i % w < w / 2;
  const colors = [...new Set(goal.replaceAll(".", ""))];
  const [cells, setCells] = useState(() => [...goal].map((c, i) => (given(i) ? c : ".")));
  const [color, setColor] = useState(colors[0]);
  const [wrong, setWrong] = useState<number[]>([]);
  const put = (i: number) => {
    if (locked || given(i)) return;
    sfx.pop();
    setWrong([]);
    setCells(cells.map((c, k) => (k === i ? (c === color ? "." : color) : c)));
  };
  const check = () => {
    const bad = cells.flatMap((c, i) => (c === goal[i] ? [] : [i]));
    if (!bad.length) return done();
    setWrong(bad);
    // Only empty cells left: the child is not finished yet, which is no mistake.
    (bad.every((i) => cells[i] === ".") ? nudge : miss)("Гэрэлтсэн нүднүүдийг хараарай.");
  };
  const grid = { gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))` };
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-center gap-3 sm:gap-6">
        {!q.mirror && (
          <div role="img" aria-label="Загвар" className="grid w-24 shrink-0 gap-0.5 self-start rounded-2xl bg-[#fff6dc] p-2 text-[10px] sm:w-40 sm:text-base" style={grid}>
            {[...goal].map((c, i) => <span key={i} className="aspect-square"><Block c={c} /></span>)}
          </div>
        )}
        <div className="grid min-w-0 max-w-[300px] flex-1 gap-1 rounded-2xl bg-[#bfdcf5] p-2 text-lg" style={grid}>
          {cells.map((c, i) => (
            <button key={i} type="button" disabled={locked || given(i)} onClick={() => put(i)} aria-label={`${Math.floor(i / w) + 1}-р эгнээ, ${(i % w) + 1}-р нүд: ${c === "." ? "хоосон" : BLOCKS[c][1]}`}
              className={`aspect-square rounded-[18%] ${c === "." ? "bg-white/40" : "pop"} ${wrong.includes(i) ? "ring-4 ring-[#ffae1a]" : ""} ${q.mirror && i % w === w / 2 ? "relative before:absolute before:-left-[4px] before:-inset-y-0.5 before:w-1 before:rounded before:bg-grape" : ""}`}><Block c={c} /></button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {colors.map((c) => (
          <button key={c} type="button" disabled={locked} aria-label={BLOCKS[c][1]} aria-pressed={c === color} onClick={() => { sfx.tap(); setColor(c); }}
            className={`tile h-16 w-16 p-2 text-xl ${c === color ? "tile-on" : ""}`}><Block c={c} /></button>
        ))}
      </div>
      <div className="text-center"><button className="btn btn-grass px-12 text-2xl" disabled={locked} onClick={check}>Болсон!</button></div>
    </div>
  );
}

// ---------------- Plan a way ----------------
const TURN: Record<Step, number> = { up: 0, right: 90, down: 180, left: 270 };
const STEP_NAMES: Record<Step, string> = { up: "Дээш", right: "Баруун тийш", down: "Доош", left: "Зүүн тийш" };
/** Drawn, because phones show arrow characters as small coloured emoji. */
const Arrow = ({ step, size }: { step: Step; size: number }) => <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden style={{ transform: `rotate(${TURN[step]}deg)` }}><path d="M12 3 21 13h-5.500v8h-7v-8H3z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>;
const MOST = 12;

export function Path({ q, miss, nudge, done, locked }: PlayProps<PathQ>) {
  const [plan, setPlan] = useState<Step[]>([]);
  const [at, setAt] = useState(q.start);
  const [now, setNow] = useState<number | null>(null); // the step being walked
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const running = now !== null;
  const add = (s: Step) => { if (!running && !locked && plan.length < MOST) { sfx.tap(); setPlan([...plan, s]); } };

  const walk = () => {
    const home = (tell: typeof nudge, hint: string) => { tell(hint); timer.current = setTimeout(() => { setAt(q.start); setNow(null); }, 900); };
    const go = (i: number, from: number) => {
      // Trying the way arrow by arrow is a good way to plan; only bumping into something is a mistake.
      if (i === plan.length) return home(nudge, "Арай хүрсэнгүй. Дахиад сум нэм.");
      setNow(i);
      const to = stepFrom(from, plan[i], q.size);
      if (to === null || q.walls.includes(to)) return home(miss, "Тэр зүгт явж болохгүй. Өөр замаар яв.");
      sfx.hop();
      setAt(to);
      timer.current = setTimeout(() => (to === q.goal ? done() : go(i + 1, to)), 480);
    };
    go(0, q.start);
  };

  const place = (c: number) => ({ left: `${((c % q.size) / q.size) * 100}%`, top: `${(Math.floor(c / q.size) / q.size) * 100}%`, width: `${100 / q.size}%`, height: `${100 / q.size}%` });
  const cell = q.size === 4 ? 50 : 40;
  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-square w-full max-w-[260px] rounded-3xl bg-gradient-to-b from-[#dff7e9] to-[#b9eccf] sm:max-w-[340px]">
        {Array.from({ length: q.size * q.size }, (_, i) => (
          <span key={i} className="absolute p-0.5" style={place(i)}>
            <span className={`flex h-full w-full items-center justify-center rounded-xl ${i === q.goal ? "bg-[#ffe08a]" : i === q.start ? "bg-white" : "bg-white/60"}`}>
              {q.walls.includes(i) && <Pic e={q.wall} size={cell} />}{i === q.goal && <Pic e={q.home} size={cell} />}
            </span>
          </span>
        ))}
        <span className="absolute z-10 flex items-center justify-center transition-all duration-300" style={place(at)}><Pic e={q.who} size={cell + 4} /></span>
      </div>
      <div className="flex min-h-12 flex-wrap items-center justify-center gap-1 rounded-2xl border-[3px] border-dashed border-[#cfc6f2] bg-[#f8f6ff] p-1.5" aria-label="Төлөвлөсөн зам">
        {plan.map((s, i) => <span key={i} role="img" aria-label={STEP_NAMES[s]} className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${i === now ? "bg-sun" : "bg-grape"}`}><Arrow step={s} size={22} /></span>)}
      </div>
      <div className="flex justify-center gap-2 sm:gap-3">
        {(["left", "up", "down", "right"] as const).map((s) => <button key={s} type="button" disabled={locked || running || plan.length >= MOST} aria-label={STEP_NAMES[s]} onClick={() => add(s)} className="tile h-16 w-16 text-grape"><Arrow step={s} size={36} /></button>)}
      </div>
      <div className="flex justify-center gap-4">
        <button className="btn btn-sun" disabled={locked || running || !plan.length} aria-label="Сүүлийн сумыг арилгах" onClick={() => { sfx.tap(); setPlan(plan.slice(0, -1)); }}>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5h11a1.5 1.5 0 0 1 1.5 1.500v11A1.5 1.5 0 0 1 20 19H9l-6.5-7zM12 9.500l5 5M17 9.500l-5 5" /></svg>
        </button>
        <button className="btn btn-grass px-10 text-2xl" disabled={locked || running || !plan.length} onClick={walk}>Яв!</button>
      </div>
    </div>
  );
}
