"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MOOD_ITEMS, PRACTICE, type MoodAnswer, type MoodAnswers } from "@/lib/mood";
import { shuffle } from "@/lib/games";
import { sfx } from "@/lib/sfx";
import { speak, stopSpeaking, useVoice } from "@/lib/speech";
import HomeButton from "@/components/HomeButton";
import LinkBusy from "@/components/LinkBusy";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import { saveMood } from "../../actions";

// Two animals say opposite things; the child picks who is like them, then "a lot" or "a little".
const BUNNY = { e: "🐰", bg: "from-[#ffe3ee] to-[#ffc6dc]", voice: "female" as "female" | "male", pitch: 1.35 };
const PANDA = { e: "🐼", bg: "from-[#dff1ff] to-[#bfe1ff]", voice: "male" as "female" | "male", pitch: 1.2 };

export default function MoodGame() {
  const [run, setRun] = useState<{ item: (typeof MOOD_ITEMS)[number]; goodLeft: boolean }[] | null>(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<MoodAnswers>({});

  if (!run) {
    const start = () => {
      sfx.star(0);
      // Balanced sides in random order, so "always tap the left one" doesn't look like a real answer.
      const sides = shuffle(MOOD_ITEMS.map((_, k) => k % 2 === 0));
      setRun([{ item: PRACTICE, goodLeft: true }, ...MOOD_ITEMS.map((item, k) => ({ item, goodLeft: sides[k] }))]);
    };
    return (
      <div className="mx-auto max-w-xl space-y-4"><HomeButton /><div className="card pop space-y-6 text-center">
        <div className="flex items-end justify-center"><Pic e="🐰" size={96} className="bob" /><Mascot mood="happy" size={130} /><Pic e="🐼" size={96} className="bob" /></div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Хэн над шиг вэ?</h1>
        <p className="text-xl font-bold text-soft">Хоёр найзыг сонсоод, өөртэйгөө адилыг нь сонго. Буруу хариулт байхгүй!</p>
        <button className="btn btn-grass px-14 py-5 text-3xl" onClick={start}>Эхэлье!</button>
      </div></div>
    );
  }
  if (i >= run.length) {
    return (
      <div className="card pop mx-auto max-w-xl space-y-6 text-center">
        <Mascot mood="happy" size={150} className="mx-auto" />
        <h1 className="text-3xl font-extrabold">Баярлалаа!</h1>
        <p className="text-xl font-bold text-soft">Гунигтай үедээ аав ээждээ хэлээрэй. Тэд чамд туслана.</p>
        <Link href="/kid" className="btn btn-sun text-2xl"><LinkBusy /><Pic e="🏠" size={36} /> Нүүр</Link>
      </div>
    );
  }
  const { item, goodLeft } = run[i];
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-center gap-1.5"><HomeButton className="mr-2" />{MOOD_ITEMS.map((m, k) => <span key={m.id} className={`h-3.5 flex-1 rounded-full ${k < i - 1 ? "bg-berry" : "bg-white"}`} />)}</div>
      <Item key={item.id} item={item} goodLeft={goodLeft} practice={i === 0} onAnswer={(a) => {
        const next = i === 0 ? answers : { ...answers, [item.id]: a };
        setAnswers(next);
        if (i === run.length - 1) { sfx.yes(); void saveMood(next); }
        setI(i + 1);
      }} />
    </div>
  );
}

function Item({ item, goodLeft, practice, onAnswer }: { item: (typeof MOOD_ITEMS)[number]; goodLeft: boolean; practice: boolean; onAnswer: (a: MoodAnswer) => void }) {
  const voice = useVoice();
  const [side, setSide] = useState<"left" | "right" | null>(null);
  const [talking, setTalking] = useState<"left" | "right" | null>(null);
  const shownAt = useRef(0);
  const L = { who: BUNNY, good: goodLeft, text: goodLeft ? item.good : item.hard, pic: goodLeft ? item.goodPic : item.hardPic };
  const R = { who: PANDA, good: !goodLeft, text: goodLeft ? item.hard : item.good, pic: goodLeft ? item.hardPic : item.goodPic };

  useEffect(() => {
    shownAt.current = Date.now();
    if (voice === "none") return;
    let live = true;
    const say = (which: "left" | "right", o: typeof L, then?: () => void) => {
      if (!live) return;
      setTalking(which);
      speak(o.text, { own: false, pitch: o.who.pitch, voice: o.who.voice, onEnd: () => { if (!live) return; setTalking(null); then?.(); } });
    };
    const t = setTimeout(() => say("left", L, () => say("right", R)), 350);
    return () => { live = false; clearTimeout(t); stopSpeaking(); };
    // One item per mount (the parent sets a key), so this runs once per voice change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice]);

  const choose = (s: "left" | "right") => { sfx.pop(); setSide(s); setTalking(null); stopSpeaking(); if (voice !== "none") setTimeout(() => speak("Их үү, бага зэрэг үү?", { own: false }), 200); };
  const finish = (lot: boolean) => {
    sfx.tap();
    const good = (side === "left" ? L : R).good;
    onAnswer({ v: good ? (lot ? 3 : 2) : lot ? 0 : 1, side: side!, ms: Date.now() - shownAt.current });
  };

  return (
    <div className="card pop space-y-5 !p-5 text-center">
      <h1 className="text-xl font-extrabold sm:text-2xl">{practice ? "Туршаад үзье: хэн чам шиг вэ?" : "Хэн чам шиг вэ?"}</h1>
      <div className="grid grid-cols-2 gap-4">
        {([["left", L], ["right", R]] as const).map(([k, o]) => (
          <button key={k} type="button" onClick={() => choose(k)}
            className={`flex flex-col items-center gap-3 rounded-[32px] bg-gradient-to-b p-4 transition ${o.who.bg} ${side === k ? "ring-[6px] ring-grape" : side ? "opacity-45" : "hover:scale-[1.02]"}`}>
            <span className="flex min-h-24 w-full items-center justify-center rounded-3xl bg-white px-3 py-3 text-lg font-extrabold leading-snug sm:text-xl">{o.text}</span>
            <span className="flex items-end"><Pic e={o.who.e} size={92} className={talking === k ? "bob" : ""} /><Pic e={o.pic} size={60} className="-ml-2" /></span>
          </button>
        ))}
      </div>
      {side ? (
        <div className="pop flex justify-center gap-5">
          <button className="tile flex-col px-8 py-3 text-xl" onClick={() => finish(false)}><Pic e="💛" size={42} />Бага зэрэг</button>
          <button className="tile flex-col px-8 py-3 text-xl" onClick={() => finish(true)}><Pic e="💛" size={68} />Их</button>
        </div>
      ) : voice !== "none" && (
        <button type="button" className="btn text-lg" onClick={() => { setTalking("left"); speak(L.text, { own: false, pitch: BUNNY.pitch, onEnd: () => { setTalking("right"); speak(R.text, { own: false, voice: "male", pitch: PANDA.pitch, onEnd: () => setTalking(null) }); } }); }}><Pic e="🔊" size={28} /> Дахин сонсох</button>
      )}
    </div>
  );
}
