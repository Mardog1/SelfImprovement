"use client";

import { useLayoutEffect, useRef } from "react";
import Mascot from "@/components/Mascot";
import { Pic } from "@/components/Rich";
import Scene from "@/components/Scene";

// When the last loading screen left. A tap can pass through two of them; the second must not fade in again.
let left = -Infinity;

/**
 * The loading screen: Цоохор hops while three stars light up in turn. It fades in after a moment,
 * so a page that opens at once never flashes it. `cover` hides everything under it.
 */
export default function KidLoading({ cover = false, avatar }: { cover?: boolean; avatar?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const now = performance.now(), again = now - left < 300;
    if (again && box.current) box.current.style.animation = "none";
    // One that went before it faded in was never seen.
    return () => { if (again || performance.now() - now > 200) left = performance.now(); };
  }, []);
  return (
    <div ref={box} role="status" className={`late fixed inset-0 z-[60] flex flex-col items-center justify-center gap-5 ${cover ? "" : "pointer-events-none"}`}>
      {cover && <Scene />}
      <div className="flex items-end">
        <Mascot mood="happy" size={170} className="hopping" />
        {avatar && <Pic e={avatar} size={104} className="hopping hopping-2 mb-3" />}
      </div>
      <div aria-hidden className="flex gap-3">{[0, 1, 2].map((k) => <span key={k} className="twinkle" style={{ animationDelay: `${k * 0.25}s` }}><Pic e="⭐" size={46} /></span>)}</div>
      <p className="display rounded-full bg-white/95 px-6 py-2 text-2xl font-extrabold shadow">Одоохон!</p>
    </div>
  );
}
