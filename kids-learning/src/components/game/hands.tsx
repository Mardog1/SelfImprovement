"use client";
import { useEffect, useRef, useState } from "react";
import type { ClockQ, EchoQ, FeedQ, JumpQ, MixQ, MoveQ, PayQ, SortQ, SpellQ, TraceQ } from "@/lib/games";
import { sfx } from "@/lib/sfx";
import Rich, { Pic } from "@/components/Rich";
import { useDrag, type PlayProps } from "./shared";

// ---------------- Feed the animal ----------------
export function Feed({ q, miss, done, locked }: PlayProps<FeedQ>) {
  const total = Math.min(20, Math.max(q.target + 3, 8));
  const [given, setGiven] = useState<string[]>([]);
  const give = (k: string) => { if (locked || given.includes(k)) return; sfx.pop(); setGiven([...given, k]); };
  const back = () => { if (locked || !given.length) return; sfx.tap(); setGiven(given.slice(0, -1)); };
  const drag = useDrag((k, t) => t === "eater" && give(k), give);
  const check = () => {
    if (given.length === q.target) done();
    else miss(given.length < q.target ? "Арай цөөн байна. Дахиад өг." : "Арай олон байна. Буцааж ав.");
  };
  const small = total > 12;
  return (
    <div className="space-y-4">
      {q.visual && <div className="text-center text-3xl"><Rich>{q.visual}</Rich></div>}
      <button type="button" data-drop="eater" onClick={back} aria-label="Нэгийг буцааж авах" className="flex min-h-40 w-full items-center gap-4 rounded-3xl bg-gradient-to-b from-[#dff7e9] to-[#b9eccf] p-4">
        <Pic e={q.eater} size={104} className={given.length ? "hop" : "bob"} key={given.length} />
        <span className="flex flex-1 flex-wrap content-center gap-1">
          {given.map((k) => <Pic key={k} e={q.item} size={small ? 30 : 40} className="pop" />)}
        </span>
        <span className="display flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-3xl font-extrabold">{given.length}</span>
      </button>
      <div className="flex flex-wrap justify-center gap-2 rounded-3xl bg-[#fff6dc] p-4">
        {Array.from({ length: total }, (_, i) => String(i)).map((k) => (
          <button key={k} type="button" disabled={locked || given.includes(k)} aria-label="Өгөх" {...drag(k)}
            className={`relative flex items-center justify-center rounded-2xl ${small ? "h-14 w-14" : "h-[76px] w-[76px]"} ${given.includes(k) ? "opacity-0" : ""}`}><Pic e={q.item} size={small ? 44 : 60} /></button>
        ))}
      </div>
      <div className="text-center"><button className="btn btn-grass px-12 text-2xl" disabled={locked || !given.length} onClick={check}>Болсон!</button></div>
    </div>
  );
}

// ---------------- Frog on the number line ----------------
export function Jump({ q, miss, done, locked }: PlayProps<JumpQ>) {
  const [at, setAt] = useState(q.from);
  const cells = Array.from({ length: q.max - q.min + 1 }, (_, i) => q.min + i);
  const hop = (d: number) => {
    const n = at + d;
    if (locked || n < q.min || n > q.max) return;
    sfx.hop();
    setAt(n);
  };
  const steps = at - q.from;
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-b from-[#c4ebff] to-[#7fcdf7] px-2 pb-5 pt-20">
        <div className="flex justify-center gap-1">
          {cells.map((n) => (
            <button key={n} type="button" disabled={locked} onClick={() => { if (n !== at) { sfx.hop(); setAt(n); } }}
              className={`relative flex h-14 min-w-0 flex-1 items-center justify-center rounded-[50%] text-base font-black shadow-[0_4px_0_#1f9c62] sm:text-xl ${n === q.from ? "bg-[#ffd257]" : "bg-[#4fd48f]"} ${n === at ? "ring-4 ring-white" : ""}`}>
              {n === at && <span key={at} className="hop absolute -top-14 left-1/2 -ml-8"><Pic e="🐸" size={64} /></span>}
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center gap-4">
        <button className="btn btn-sun px-7 text-2xl" disabled={locked || at === q.min} onClick={() => hop(-1)} aria-label="Нэгээр хасах">◀ 1</button>
        <span className="display min-w-20 text-center text-3xl font-extrabold">{steps > 0 ? `+${steps}` : steps < 0 ? `−${-steps}` : "0"}</span>
        <button className="btn btn-sun px-7 text-2xl" disabled={locked || at === q.max} onClick={() => hop(1)} aria-label="Нэгээр нэмэх">1 ▶</button>
      </div>
      <div className="text-center"><button className="btn btn-grass px-12 text-2xl" disabled={locked} onClick={() => (at === q.to ? done() : miss(q.to > q.from ? "Шар навчнаас баруун тийш үсэр." : "Шар навчнаас зүүн тийш үсэр."))}>Энд буулаа!</button></div>
    </div>
  );
}

// ---------------- Build a word ----------------
export function Spell({ q, miss, done, locked }: PlayProps<SpellQ>) {
  const letters = [...q.word];
  const [used, setUsed] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const tap = (i: number) => {
    if (locked || used.includes(i)) return;
    if (q.tiles[i] === letters[used.length]) {
      sfx.pop();
      const n = [...used, i];
      setUsed(n);
      if (n.length === letters.length) done();
    } else { setBad(i); setTimeout(() => setBad(null), 600); miss(`Дараагийн үсэг нь «${letters[used.length]}».`); }
  };
  const drag = useDrag((k, t) => t === "word" && tap(+k), (k) => tap(+k));
  return (
    <div className="space-y-6 text-center">
      <Pic e={q.emoji} size={130} className="bob mx-auto" />
      <div data-drop="word" className="flex justify-center gap-2 rounded-3xl p-2">
        {letters.map((_, i) => (
          <span key={i} className={`flex h-16 w-14 items-center justify-center rounded-2xl text-4xl font-black sm:h-20 sm:w-16 ${used[i] !== undefined ? "pop bg-grass text-white" : "border-[3px] border-dashed border-[#cfc6f2] bg-[#f8f6ff]"}`}>{used[i] !== undefined ? q.tiles[used[i]] : ""}</span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {q.tiles.map((t, i) => (
          <button key={i} type="button" disabled={locked || used.includes(i)} {...drag(String(i))} className={`tile h-20 w-[72px] text-4xl ${used.includes(i) ? "opacity-15" : ""} ${bad === i ? "shake" : ""}`}>{t}</button>
        ))}
      </div>
    </div>
  );
}

// ---------------- Trace a letter ----------------
const S = 340;
export function Trace({ q, miss, nudge, done, locked }: PlayProps<TraceQ>) {
  const guide = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const c = guide.current!.getContext("2d")!;
    const family = getComputedStyle(document.body).fontFamily;
    let alive = true;
    document.fonts.load(`500 200px ${family}`, q.glyph).catch(() => {}).then(() => {
      if (!alive) return;
      c.clearRect(0, 0, S, S);
      let size = 330;
      c.font = `500 ${size}px ${family}`;
      const m = c.measureText(q.glyph);
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      size *= Math.min(1, 250 / m.width, 260 / h);
      c.font = `500 ${size}px ${family}`;
      const n = c.measureText(q.glyph);
      c.fillStyle = "#d9d1fb";
      c.fillText(q.glyph, (S - n.width) / 2, S / 2 + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2);
    });
    return () => { alive = false; };
  }, [q.glyph]);

  const pos = (e: React.PointerEvent): [number, number] => {
    const r = ink.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S];
  };
  const line = (a: [number, number], b: [number, number]) => {
    const c = ink.current!.getContext("2d")!;
    c.strokeStyle = "#7c5cfc"; c.lineWidth = 36; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + 0.01, b[1]); c.stroke();
  };
  const clear = () => { ink.current!.getContext("2d")!.clearRect(0, 0, S, S); setDrawn(false); };
  const check = () => {
    const g = guide.current!.getContext("2d")!.getImageData(0, 0, S, S).data;
    const d = ink.current!.getContext("2d")!.getImageData(0, 0, S, S).data;
    let letter = 0, covered = 0, stroke = 0, outside = 0;
    for (let i = 3; i < g.length; i += 16) {
      const L = g[i] > 100, D = d[i] > 100;
      if (L) { letter++; if (D) covered++; }
      if (D) { stroke++; if (!L) outside++; }
    }
    const full = covered / letter > 0.72, neat = outside / stroke < 0.62;
    if (full && neat) done();
    // Neat but not finished: the child goes on from here, and it is no mistake.
    else if (neat) nudge("Үсгийн бүх зураасыг дүүргээрэй.");
    else { miss("Саарал зураасаа дагаарай."); clear(); }
  };
  return (
    <div className="space-y-4 text-center">
      <div className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-3xl border-[3px] border-line bg-white">
        <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#ecebf5]" />
        <canvas ref={guide} width={S} height={S} className="absolute inset-0 h-full w-full" />
        <canvas ref={ink} width={S} height={S} className="absolute inset-0 h-full w-full cursor-crosshair opacity-85" style={{ touchAction: "none" }}
          onPointerDown={(e) => { if (locked) return; e.currentTarget.setPointerCapture(e.pointerId); const p = pos(e); last.current = p; line(p, p); setDrawn(true); }}
          onPointerMove={(e) => { if (!last.current || locked) return; const p = pos(e); line(last.current, p); last.current = p; }}
          onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }} />
      </div>
      <div className="flex justify-center gap-4">
        <button className="btn btn-sun" disabled={locked || !drawn} onClick={clear}>Арилгах</button>
        <button className="btn btn-grass px-10 text-2xl" disabled={locked || !drawn} onClick={check}>Болсон!</button>
      </div>
    </div>
  );
}

// ---------------- Sort into baskets ----------------
export function Sort({ q, miss, done, locked }: PlayProps<SortQ>) {
  const [placed, setPlaced] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [bad, setBad] = useState<number | null>(null);
  const put = (i: number, b: number) => {
    if (locked || placed.includes(i)) return;
    if (q.items[i].basket === b) {
      sfx.pop();
      const n = [...placed, i];
      setPlaced(n); setSel(null);
      if (n.length === q.items.length) done();
    } else { setBad(i); setTimeout(() => setBad(null), 600); miss(); }
  };
  const drag = useDrag((k, t) => put(+k, +t), (k) => { sfx.tap(); setSel(+k); });
  return (
    <div className="space-y-5">
      <div className="flex min-h-24 flex-wrap justify-center gap-3">
        {q.items.map((it, i) => placed.includes(i) ? null : (
          <button key={i} type="button" disabled={locked} {...drag(String(i))} className={`tile min-h-20 min-w-20 px-4 text-2xl ${sel === i ? "tile-on" : ""} ${bad === i ? "shake" : ""}`}><Rich size="1.5em">{it.label}</Rich></button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {q.baskets.map((b, bi) => (
          <button key={bi} type="button" data-drop={bi} disabled={locked} onClick={() => sel !== null && put(sel, bi)}
            className={`min-h-48 rounded-[32px_32px_44px_44px] border-[4px] p-3 transition ${bi ? "border-[#8fcbfb] bg-[#e4f3ff]" : "border-[#ffc562] bg-[#fff3d6]"} ${sel !== null ? "pulse-ring" : ""}`}>
            <span className="flex items-center justify-center gap-2 text-xl font-black"><Pic e={b.icon} size={36} />{b.label}</span>
            <span className="mt-3 flex flex-wrap justify-center gap-2">
              {placed.filter((i) => q.items[i].basket === bi).map((i) => <span key={i} className="pop rounded-xl bg-white px-3 py-2 text-lg font-extrabold"><Rich size="1.4em">{q.items[i].label}</Rich></span>)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------- Shop ----------------
const NOTE: Record<number, string> = { 1: "#f0b27a", 5: "#f7c948", 10: "#7ed0a7", 20: "#8fb8f6", 50: "#c9a27a", 100: "#b79bf2" };
const Note = ({ v }: { v: number }) => (
  <span className="flex h-14 w-24 items-center justify-between rounded-lg border-2 border-white/70 px-2 font-black text-white shadow-md" style={{ background: NOTE[v] }}>
    <span className="h-7 w-7 rounded-full border-2 border-white/60" /><span className="text-xl drop-shadow">{v}₮</span>
  </span>
);
export function Pay({ q, miss, done, locked }: PlayProps<PayQ>) {
  const [paid, setPaid] = useState<number[]>([]);
  const sum = paid.reduce((s, n) => s + n, 0);
  const add = (v: number) => { if (!locked && paid.length < 10) { sfx.pop(); setPaid([...paid, v]); } };
  const drag = useDrag((k, t) => t === "till" && add(+k), (k) => add(+k));
  return (
    <div className="space-y-5">
      <div className="relative rounded-3xl bg-gradient-to-b from-[#ffe9ee] to-[#ffd3dd] p-5 pt-12 text-center">
        <div className="absolute inset-x-0 top-0 flex h-8 overflow-hidden rounded-t-3xl">{Array.from({ length: 12 }, (_, i) => <span key={i} className={`flex-1 rounded-b-xl ${i % 2 ? "bg-white" : "bg-berry"}`} />)}</div>
        <Pic e={q.item} size={104} className="bob" />
        <div className="display mx-auto mt-2 w-fit rounded-xl bg-white px-4 py-1 text-2xl font-extrabold">{q.price}₮</div>
      </div>
      <button type="button" data-drop="till" disabled={locked} onClick={() => { if (paid.length) { sfx.tap(); setPaid(paid.slice(0, -1)); } }} aria-label="Сүүлийн дэвсгэртийг буцааж авах"
        className="flex min-h-24 w-full flex-wrap items-center justify-center gap-2 rounded-3xl border-[3px] border-dashed border-[#cfc6f2] bg-[#f8f6ff] p-3">
        {paid.map((v, i) => <span key={i} className="pop"><Note v={v} /></span>)}
        <span className="display ml-2 text-2xl font-extrabold">= {sum}₮</span>
      </button>
      <div className="flex flex-wrap justify-center gap-3">{q.notes.map((v) => <button key={v} type="button" disabled={locked} aria-label={`${v} төгрөг`} {...drag(String(v))} className="relative rounded-xl p-2"><Note v={v} /></button>)}</div>
      <div className="text-center"><button className="btn btn-grass px-12 text-2xl" disabled={locked || !paid.length} onClick={() => (sum === q.price ? done() : miss(sum < q.price ? "Мөнгө дутуу байна." : "Мөнгө илүү байна. Буцааж ав."))}>Төлөх</button></div>
    </div>
  );
}

// ---------------- Clock ----------------
export function Clock({ q, miss, done, locked }: PlayProps<ClockQ>) {
  // Time in half hours from 12:00; starts somewhere wrong.
  const goal = (q.hour % 12) * 2 + (q.half ? 1 : 0);
  const step = q.half ? 1 : 2;
  const [t, setT] = useState((goal + 7 - ((goal + 7) % 2)) % 24 === goal ? (goal + 4) % 24 : (goal + 7 - ((goal + 7) % 2)) % 24);
  const [turns, setTurns] = useState(t);
  const move = (d: number) => { if (locked) return; sfx.tap(); setT((t + d + 24) % 24); setTurns(turns + d); };
  const hand = (deg: number, len: number, w: number, color: string) => <line x1="110" y1="110" x2="110" y2={110 - len} stroke={color} strokeWidth={w} strokeLinecap="round" style={{ transform: `rotate(${deg}deg)`, transformOrigin: "110px 110px", transition: "transform .3s" }} />;
  return (
    <div className="space-y-5 text-center">
      <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-72">
        <circle cx="110" cy="110" r="106" fill="#7c5cfc" /><circle cx="110" cy="110" r="94" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => { const a = (n * Math.PI) / 6; return <text key={n} x={110 + Math.sin(a) * 76} y={110 - Math.cos(a) * 76 + 8} textAnchor="middle" fontSize="23" fontWeight="900" fill="#2b2a4c">{n}</text>; })}
        {hand(turns * 180, 66, 6, "#3da9fc")}{hand(turns * 15, 42, 10, "#ff6b8b")}<circle cx="110" cy="110" r="9" fill="#2b2a4c" />
      </svg>
      <div className="flex justify-center gap-4">
        <button className="btn btn-sun px-8 text-2xl" disabled={locked} onClick={() => move(-step)} aria-label="Цагийг ухраах">↺</button>
        <button className="btn btn-sun px-8 text-2xl" disabled={locked} onClick={() => move(step)} aria-label="Цагийг урагшлуулах">↻</button>
      </div>
      <button className="btn btn-grass px-12 text-2xl" disabled={locked} onClick={() => (t === goal ? done() : miss(q.half ? "Хагас үед урт зүү 6 дээр байдаг." : "Богино улаан зүү цагийг заадаг."))}>Болсон!</button>
    </div>
  );
}

// ---------------- Listen and repeat ----------------
const KEYS = ["До", "Ре", "Ми", "Фа", "Соль", "Ля", "Си", "До"];
const KEY_COLOR = ["#ff6b8b", "#ff9a4d", "#ffc933", "#5fd38d", "#37c3d9", "#4d96ff", "#8a6bff", "#ff6b8b"];
export function Echo({ q, miss, done, locked }: PlayProps<EchoQ>) {
  const [lit, setLit] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  const [pos, setPos] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const sound = (n: number) => (q.instrument === "drum" ? sfx.drum(n === 1) : sfx.note(n));
  const flash = (n: number) => { setLit(n); timers.current.push(setTimeout(() => setLit(null), 260)); };
  const play = () => {
    if (playing) return;
    setPlaying(true); setPos(0);
    q.seq.forEach((n, i) => timers.current.push(setTimeout(() => { sound(n); flash(n); }, 350 + i * 620)));
    timers.current.push(setTimeout(() => { setPlaying(false); setHeard(true); }, 350 + q.seq.length * 620));
  };
  const hit = (n: number) => {
    // One more tap after the last right note changes nothing.
    if (playing || locked || pos === q.seq.length) return;
    sound(n); flash(n);
    if (!heard) return;
    if (n === q.seq[pos]) { if (pos + 1 === q.seq.length) timers.current.push(setTimeout(done, 450)); setPos(pos + 1); }
    else { setPos(0); setHeard(false); timers.current.push(setTimeout(() => miss("Дахин сонсоорой."), 350)); }
  };
  return (
    <div className="space-y-6 text-center">
      <div className="flex justify-center gap-2">{q.seq.map((_, i) => <span key={i} className={`h-5 w-5 rounded-full ${i < pos ? "bg-grass" : "bg-line"}`} />)}</div>
      <button className={`btn btn-grape px-10 text-2xl ${heard || playing ? "" : "pulse-ring"}`} disabled={playing || locked} onClick={play}><Pic e="🎧" size={36} /> {heard ? "Дахин сонсох" : "Сонсох"}</button>
      {q.instrument === "drum" ? (
        <div className="flex items-end justify-center gap-6">
          {[1, 0].map((n) => (
            <button key={n} type="button" disabled={locked} onPointerDown={() => hit(n)} aria-label={n ? "Том бөмбөр" : "Жижиг бөмбөр"}
              className={`flex items-center justify-center rounded-full border-[10px] font-black transition ${n ? "h-44 w-44 border-[#e04e70] bg-[#fff1df] text-3xl" : "h-32 w-32 border-[#2f8fe3] bg-[#fff1df] text-2xl"} ${lit === n ? "scale-95 brightness-90" : ""}`}>{n ? "БҮМ" : "ТАК"}</button>
          ))}
        </div>
      ) : (
        <div className="mx-auto flex h-52 max-w-xl gap-1.5">
          {KEYS.map((k, n) => <button key={n} type="button" disabled={locked} onPointerDown={() => hit(n)} style={{ background: KEY_COLOR[n] }} className={`flex flex-1 items-end justify-center rounded-b-2xl rounded-t-md pb-3 text-sm font-black text-white shadow-[0_6px_0_rgba(43,42,76,.25)] transition sm:text-lg ${lit === n ? "translate-y-1 brightness-125" : ""}`}>{k}</button>)}
        </div>
      )}
    </div>
  );
}

// ---------------- Mix paints ----------------
const PAINT: Record<string, string> = { улаан: "#ff4d5e", шар: "#ffd22e", цэнхэр: "#2f8cff" };
const MIX: Record<string, [string, string]> = { "улаан+шар": ["улбар шар", "#ff9130"], "цэнхэр+шар": ["ногоон", "#35c46a"], "улаан+цэнхэр": ["нил ягаан", "#8d4fe0"] };
const Blob = ({ c, s }: { c: string; s: number }) => <span className="block rounded-[46%_54%_58%_42%/52%_44%_56%_48%] shadow-inner transition-colors duration-500" style={{ background: c, width: s, height: s * 0.92 }} />;
export function Mix({ q, miss, done, locked }: PlayProps<MixQ>) {
  const [a, setA] = useState<string[]>([]);
  const made = a.length === 2 ? MIX[[...a].sort((x, y) => x.localeCompare(y, "mn")).join("+")] ?? MIX[[a[1], a[0]].join("+")] ?? MIX[a.join("+")] : null;
  const goal = Object.values(MIX).find((m) => m[0] === q.target)![1];
  const tap = (c: string) => {
    if (locked || a.includes(c) || a.length === 2) return;
    sfx.pop();
    const n = [...a, c];
    setA(n);
    if (n.length < 2) return;
    const m = MIX[n.join("+")] ?? MIX[[n[1], n[0]].join("+")];
    setTimeout(() => { if (m[0] === q.target) done(); else { miss(`Энэ чинь ${m[0]} боллоо.`); setTimeout(() => setA([]), 900); } }, 700);
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center gap-6 rounded-3xl bg-[#fff6dc] p-6">
        <span className="text-center font-bold text-soft">Ийм өнгө<Blob c={goal} s={92} /></span>
        <span className="text-4xl font-black text-soft">=</span>
        <span className="flex h-36 w-44 items-center justify-center rounded-3xl bg-white shadow">
          {made ? <span className="pop"><Blob c={made[1]} s={104} /></span> : a.length ? <Blob c={PAINT[a[0]]} s={84} /> : <span className="text-5xl font-black text-line">?</span>}
        </span>
      </div>
      <div className="flex justify-center gap-2 sm:gap-5">
        {Object.entries(PAINT).map(([c, hex]) => <button key={c} type="button" disabled={locked} onClick={() => tap(c)} className={`tile flex-col px-3 py-4 text-lg sm:px-5 ${a.includes(c) ? "tile-on" : ""}`}><Blob c={hex} s={76} />{c}</button>)}
      </div>
    </div>
  );
}

// ---------------- Movement break ----------------
export function Move({ q, done, locked }: PlayProps<MoveQ>) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    if (n === null || n >= q.count) return;
    const t = setTimeout(() => { sfx.drum(true); setN(n + 1); }, 1500);
    return () => clearTimeout(t);
  }, [n, q.count]);
  const finished = n !== null && n >= q.count;
  return (
    <div className="space-y-6 text-center">
      <div className="rounded-3xl bg-gradient-to-b from-[#e2f8c9] to-[#c4eb9b] py-6"><Pic key={n ?? -1} e={q.icon} size={150} className={n === null ? "bob" : "hop"} /></div>
      <div className="display text-6xl font-extrabold text-grape">{n ?? 0}<span className="text-3xl text-soft"> / {q.count}</span></div>
      {n === null
        ? <button className="btn btn-sun px-12 text-2xl" onClick={() => { sfx.star(0); setN(0); }}>Эхлэх</button>
        : <button className="btn btn-grass px-12 text-2xl" disabled={locked || !finished} onClick={done}>Хийчихлээ!</button>}
    </div>
  );
}
