"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { LAND } from "@/lib/land";
import { sfx } from "@/lib/sfx";
import { speak } from "@/lib/speech";
import { Pic } from "./Rich";

type Pos = Record<string, [number, number]>;
const start = (i: number): [number, number] => [8 + ((i * 37) % 80), 38 + ((i * 23) % 48)];
const noop = () => () => {};

/** The child's own land: drag things anywhere; the places are remembered on this device. */
export default function Land({ childId, stars }: { childId: string; stars: number }) {
  const key = `land-${childId}`;
  const saved = useSyncExternalStore(noop, () => { try { return localStorage.getItem(key); } catch { return null; } }, () => null);
  const [moved, setMoved] = useState<Pos>({});
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ e: string; x: number; y: number; far: boolean } | null>(null);
  let base: Pos = {};
  try { base = JSON.parse(saved ?? "{}") as Pos; } catch { /* start fresh */ }
  const pos = { ...base, ...moved };
  const next = LAND.find((l) => l.at > stars);

  const move = (ev: React.PointerEvent, e: string) => {
    const d = drag.current;
    if (!d || d.e !== e) return;
    if (!d.far && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 6) return;
    d.far = true;
    const r = box.current!.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, ((ev.clientX - r.left) / r.width) * 100));
    const y = Math.max(8, Math.min(94, ((ev.clientY - r.top) / r.height) * 100));
    setMoved((m) => ({ ...m, [e]: [x, y] }));
  };
  const drop = (name: string) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.far) { sfx.pop(); speak(name); return; }
    sfx.tap();
    try { localStorage.setItem(key, JSON.stringify(pos)); } catch { /* private mode */ }
  };

  return (
    <div className="space-y-4">
      <div ref={box} className="relative h-[62vh] min-h-[380px] overflow-hidden rounded-[32px] border-4 border-white bg-gradient-to-b from-[#9fdcff] via-[#d9f4ff] to-[#7fd99f] shadow-xl">
        <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d="M0 230 160 110l120 110L450 80l200 160 130-90 220 110v340H0z" fill="#b5c9f7" /><path d="M0 270c200-70 420-40 1000 0v330H0z" fill="#8fdcb0" />
          <path d="M620 285c-90 70 120 90-40 170S380 540 420 600h190c-10-60 190-80 150-160s-150-90-60-155z" fill="#7cc9f5" /><path d="M0 430c300-40 380 40 420 170H0z" fill="#5fcf94" /><path d="M1000 400c-200 20-280 90-300 200h300z" fill="#5fcf94" />
        </svg>
        {LAND.filter((l) => l.at <= stars).map((l) => {
          const [x, y] = pos[l.e] ?? start(LAND.indexOf(l));
          return (
            <button key={l.e} type="button" aria-label={l.name} style={{ left: `${x}%`, top: `${y}%`, touchAction: "none", zIndex: Math.round(y) }} className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab drop-shadow-lg active:scale-110 active:cursor-grabbing"
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { e: l.e, x: e.clientX, y: e.clientY, far: false }; }}
              onPointerMove={(e) => move(e, l.e)} onPointerUp={() => drop(l.name)} onPointerCancel={() => { drag.current = null; }}>
              <Pic e={l.e} size={l.big ? 118 : 78} />
            </button>
          );
        })}
      </div>
      {next && (
        <div className="card flex items-center gap-4 !py-4">
          <Pic e={next.e} size={60} className="opacity-60 grayscale" />
          <div className="flex-1">
            <p className="text-lg font-extrabold">Дараагийнх: {next.name}</p>
            <div className="mt-2 h-4 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-sun" style={{ width: `${(stars / next.at) * 100}%` }} /></div>
          </div>
          <span className="display flex items-center gap-1 text-xl font-extrabold"><Pic e="⭐" size={30} />{stars}/{next.at}</span>
        </div>
      )}
    </div>
  );
}
