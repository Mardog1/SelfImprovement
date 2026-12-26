"use client";
import { Fragment, useEffect, useState } from "react";
import type { ChoiceQ, MatchQ, MemoryQ, OrderQ, PairsQ } from "@/lib/games";
import { shuffle } from "@/lib/games";
import { sfx } from "@/lib/sfx";
import Rich, { isOnePic, isShape, Pic } from "@/components/Rich";
import { cardParts, splitLabel, Tile, type PlayProps } from "./shared";

function Visual({ children }: { children: string }) {
  const count = [...new Intl.Segmenter("mn", { granularity: "grapheme" }).segment(children)].length;
  const size = count <= 3 ? "text-7xl sm:text-8xl" : count <= 14 ? "text-5xl" : count <= 60 && /\p{Extended_Pictographic}/u.test(children) ? "text-4xl" : "text-2xl font-bold leading-relaxed";
  return <div className={`min-h-28 whitespace-pre-line break-words rounded-3xl bg-[#fff6dc] px-5 py-6 text-center ${size}`}><Rich size="1.1em">{children}</Rich></div>;
}

export function Options({ options, answer, skin, onRight, onWrong, locked }: { options: string[]; answer: number; skin?: "bubbles"; onRight: () => void; onWrong: () => void; locked: boolean }) {
  const [out, setOut] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const choose = (i: number) => {
    if (locked || won || out.includes(i)) return;
    if (i === answer) { setWon(true); onRight(); } else { setOut([...out, i]); onWrong(); }
  };
  if (skin === "bubbles") {
    const colors = ["from-[#ff9db3] to-[#ff5d80]", "from-[#8fd0ff] to-[#3199f0]", "from-[#ffd77a] to-[#ffa51f]", "from-[#b7a4ff] to-[#7650f8]"];
    return (
      <div className="flex min-h-56 flex-wrap items-center justify-center gap-5 py-3">
        {options.map((o, i) => (
          <button key={i} disabled={locked} onClick={() => { sfx.pop(); choose(i); }} style={{ animationDelay: `${-i * 0.8}s` }}
            className={`bob relative flex h-32 w-28 items-center justify-center rounded-[50%_50%_48%_48%] bg-gradient-to-b text-3xl font-black text-white shadow-lg transition sm:h-36 sm:w-32 ${colors[i % 4]} ${out.includes(i) ? "!scale-0 opacity-0" : ""} ${won && i === answer ? "ring-8 ring-[#a5ebcb]" : ""}`}>
            <span className="absolute left-6 top-5 h-6 w-3 rotate-[25deg] rounded-full bg-white/50" />
            <Rich>{o}</Rich>
            <span className="absolute -bottom-6 h-6 w-0.5 bg-ink/25" />
          </button>
        ))}
      </div>
    );
  }
  const long = options.some((o) => o.length > 16);
  // Every card of a question looks the same: the picture on top, all in one size, the word below.
  const cards = options.map((o) => (isOnePic(o) ? { parts: [[o, ""]] as [string, string][], join: "" } : cardParts(o)));
  const pics = cards.flatMap((c) => c.parts.map(([pic]) => pic));
  const shapes = pics.some(isShape), size = long ? 48 : cards.some((c) => c.parts.length > 1) ? 60 : 72;
  // Three picture cards stand side by side on a phone too, when their words are short enough for it.
  const three = !long && options.length === 3;
  const tight = three && pics.every(Boolean) && pics.length === 3 && options.every((o) => o.split(" ").every((w) => w.length <= 9));
  return (
    <div className={`grid ${tight ? "grid-cols-3 gap-2 min-[600px]:gap-4" : `gap-4 ${long ? "grid-cols-1 sm:grid-cols-2" : three ? "grid-cols-1 min-[600px]:grid-cols-3" : "grid-cols-2"}`}`}>
      {options.map((o, i) => {
        const { parts, join } = cards[i];
        const state = won && i === answer ? "ok" : out.includes(i) ? "no" : "";
        return (
          <button key={i} disabled={locked || out.includes(i)} onClick={() => { sfx.tap(); choose(i); }}
            className={`tile ${state && `tile-${state}`} min-h-24 py-4 ${pics.some(Boolean) ? "!items-start" : ""} ${tight ? "px-0.5 text-[15px] min-[600px]:px-3 min-[600px]:text-2xl" : long ? "px-3 text-lg" : "px-3 text-2xl"}`}>
            {parts.map(([pic, word], k) => (
              <Fragment key={k}>
                {k > 0 && <span style={{ lineHeight: `${size}px` }}>{join}</span>}
                <span className="flex min-w-0 flex-col items-center gap-2 text-center leading-tight">
                  {pic && <Pic e={pic} size={size} flat={shapes} />}
                  {word && <span><Rich>{word}</Rich></span>}
                </span>
              </Fragment>
            ))}
          </button>
        );
      })}
    </div>
  );
}

export function Choice({ q, miss, done, locked }: PlayProps<ChoiceQ>) {
  return (
    <>
      {q.visual !== undefined && <Visual>{q.visual}</Visual>}
      <Options options={q.options} answer={q.answer} skin={q.skin} locked={locked} onRight={done} onWrong={() => miss(q.hint)} />
    </>
  );
}

export function Memory({ q, miss, done, locked }: PlayProps<MemoryQ>) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHidden(true), 2800 + q.show.length * 500);
    return () => clearTimeout(t);
  }, [q.show.length]);
  return (
    <>
      <div className="flex flex-wrap justify-center gap-3 rounded-3xl bg-[#fff6dc] p-5">
        {q.show.map((e) => (
          <span key={e} className={`flex h-20 w-20 items-center justify-center rounded-2xl ${hidden ? "bg-grape" : "bg-white"}`}>
            {hidden ? <span className="text-3xl font-black text-white">?</span> : <Pic e={e} size={56} />}
          </span>
        ))}
      </div>
      {hidden && <Options options={q.options} answer={q.answer} locked={locked} onRight={done} onWrong={() => miss()} />}
    </>
  );
}

export function Order({ q, miss, done, locked }: PlayProps<OrderQ>) {
  const [pool] = useState(() => {
    let s = shuffle(q.items);
    while (q.items.length > 1 && s.join() === q.items.join()) s = shuffle(q.items);
    return s.map((label, id) => ({ label, id }));
  });
  const [chosen, setChosen] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const words = !/^[\d]/.test(q.items[0]);
  const tap = (id: number) => {
    if (locked || chosen.includes(id)) return;
    if (pool[id].label === q.items[chosen.length]) {
      sfx.tap();
      const next = [...chosen, id];
      setChosen(next);
      if (next.length === q.items.length) done();
    } else {
      setBad(id);
      setTimeout(() => setBad(null), 600);
      miss();
    }
  };
  return (
    <>
      <div className="flex min-h-24 flex-wrap items-center justify-center gap-3 rounded-3xl border-[3px] border-dashed border-[#cfc6f2] bg-[#f8f6ff] p-4">
        {q.items.map((_, i) => {
          const id = chosen[i];
          return id === undefined
            ? <span key={i} className="flex h-14 min-w-14 items-center justify-center rounded-2xl bg-white/80 px-3 text-xl font-black text-[#cfc6f2]">{i + 1}</span>
            : <span key={i} className="pop tile tile-ok min-h-14 px-4 text-xl"><Rich size="1.4em">{pool[id].label}</Rich></span>;
        })}
      </div>
      <div className={`flex flex-wrap justify-center gap-3 ${words ? "" : "text-3xl"}`}>
        {pool.map((p) => (
          <Tile key={p.id} disabled={locked || chosen.includes(p.id)} onClick={() => tap(p.id)}
            className={`min-h-20 min-w-20 px-5 py-3 ${words ? "text-xl" : "text-3xl"} ${chosen.includes(p.id) ? "opacity-20" : ""} ${bad === p.id ? "shake" : ""}`}>{p.label}</Tile>
        ))}
      </div>
    </>
  );
}

export function Match({ q, miss, done, locked }: PlayProps<MatchQ>) {
  const [rights] = useState(() => shuffle(q.pairs.map((p) => p[1])));
  const [sel, setSel] = useState<string | null>(null);
  const [ok, setOk] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const color = (l: string) => ["#ff6b8b", "#3da9fc", "#ffae1a", "#7c5cfc", "#3ecf8e"][q.pairs.findIndex((p) => p[0] === l) % 5];
  const pickRight = (r: string) => {
    if (!sel) return;
    if (q.pairs.find((p) => p[0] === sel)![1] === r) {
      sfx.pop();
      const next = [...ok, sel];
      setOk(next); setSel(null);
      if (next.length === q.pairs.length) done();
    } else { setBad(r); setTimeout(() => setBad(null), 600); miss(); }
  };
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:gap-x-16">
      {q.pairs.map(([l], i) => {
        const r = rights[i];
        const from = q.pairs.find((p) => p[1] === r)![0];
        const [pic, word] = splitLabel(l);
        return [
          <button key={`l${l}`} disabled={locked || ok.includes(l)} onClick={() => { sfx.tap(); setSel(l); }} style={ok.includes(l) ? { borderColor: color(l) } : undefined}
            className={`tile min-h-20 px-3 text-xl ${sel === l ? "tile-on" : ""}`}><Pic e={pic || l} size={pic ? 48 : "2em"} />{pic && word}</button>,
          <button key={`r${r}`} disabled={locked || ok.includes(from)} onClick={() => pickRight(r)} style={ok.includes(from) ? { borderColor: color(from) } : undefined}
            className={`tile min-h-20 px-3 text-xl ${bad === r ? "shake" : ""}`}>{ok.includes(from) && <span className="h-4 w-4 rounded-full" style={{ background: color(from) }} />}<Rich>{r}</Rich></button>,
        ];
      })}
    </div>
  );
}

export function Pairs({ q, done, locked }: PlayProps<PairsQ>) {
  const [cards] = useState(() => shuffle(q.pairs.flatMap(([a, b], p) => [{ p, t: a }, { p, t: b }])));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  // Turning over the wrong card is part of the game here, so it never counts as a mistake.
  const flip = (i: number) => {
    if (locked || open.length === 2 || open.includes(i) || found.includes(cards[i].p)) return;
    sfx.tap();
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next.map((k) => cards[k].p);
    if (a === b) {
      setTimeout(() => {
        sfx.pop();
        const f = [...found, a];
        setFound(f); setOpen([]);
        if (f.length === q.pairs.length) done();
      }, 450);
    } else setTimeout(() => setOpen([]), 1300);
  };
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {cards.map((c, i) => {
        const up = open.includes(i) || found.includes(c.p);
        const pic = /^\p{Extended_Pictographic}/u.test(c.t);
        return (
          <button key={i} onClick={() => flip(i)} aria-label={up ? c.t : "Хаалттай хөзөр"} className="flip aspect-[4/5] w-full">
            <div className="relative h-full w-full" style={{ transform: up ? "rotateY(180deg)" : "none" }}>
              <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#8f73ff] to-[#6440ec] shadow-[0_5px_0_#4d2fc4]"><span className="h-1/2 w-1/2 rotate-45 rounded-xl border-4 border-white/35" /></span>
              <span className={`absolute inset-0 flex items-center justify-center rounded-2xl border-[3px] bg-white font-black ${found.includes(c.p) ? "border-grass" : "border-line"} ${c.t.length > 8 ? "text-[11px] sm:text-lg" : c.t.length > 6 ? "text-[13px] sm:text-lg" : "text-lg sm:text-2xl"}`} style={{ transform: "rotateY(180deg)" }}>
                {pic ? <Pic e={c.t} size="62%" flat={q.pairs.some((p) => isShape(p[0]))} /> : c.t}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
