"use client";
import { useRef } from "react";
import Rich from "@/components/Rich";

/**
 * Every mini-game gets the question, calls `miss()` on a wrong try and `done()` when solved.
 * `nudge()` shows a hint for work that is right so far but not finished; it costs no star.
 */
export type PlayProps<Q> = { q: Q; miss: (hint?: string) => void; nudge: (hint: string) => void; done: () => void; locked: boolean };

export function Tile({ children, state = "", onClick, disabled, className = "", label }: {
  children: string; state?: "" | "on" | "ok" | "no"; onClick?: () => void; disabled?: boolean; className?: string; label?: string;
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={`tile ${state && `tile-${state}`} ${className}`}>
      <span className="leading-tight"><Rich size="1.5em">{children}</Rich></span>
    </button>
  );
}

/** Splits "🍎 алим" so the picture can be shown large above the word. */
export function splitLabel(s: string): [string, string] {
  const m = s.match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|[\uFE0F\u200D]|▭|\d\uFE0F?\u20E3)+)\s+(.+)$/u);
  return m ? [m[1], m[2]] : ["", s];
}

/** An answer card as pictures with their words: "🔺 Гурвалжин + 🔴 Дугуй" is two of them, "🍎 алим" one. */
export function cardParts(s: string): { parts: [string, string][]; join: string } {
  for (const join of [" + ", ", "]) {
    const parts = s.split(join).map(splitLabel);
    if (parts.length > 1 && parts.every(([pic]) => pic)) return { parts, join: join.trim() === "+" ? "+" : "" };
  }
  return { parts: [splitLabel(s)], join: "" };
}

/**
 * Lets a child drag a thing onto a target, or simply tap it.
 * Drop targets carry data-drop="<id>"; the drop area is forgiving because we look at everything under the finger.
 */
export function useDrag(onDrop: (key: string, target: string) => void, onTap: (key: string) => void) {
  const drag = useRef<{ key: string; el: HTMLElement; x: number; y: number; moved: boolean } | null>(null);
  return (key: string) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      drag.current = { key, el: e.currentTarget, x: e.clientX, y: e.clientY, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || d.key !== key) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 8) return;
      d.moved = true;
      d.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
      d.el.style.zIndex = "50";
      d.el.style.transition = "none";
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      drag.current = null;
      if (!d || d.key !== key) return;
      d.el.style.transform = d.el.style.zIndex = d.el.style.transition = "";
      if (!d.moved) return onTap(key);
      const hit = document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest<HTMLElement>("[data-drop]")).find(Boolean);
      if (hit) onDrop(key, hit.dataset.drop!);
    },
    onPointerCancel: () => {
      const d = drag.current;
      drag.current = null;
      if (d) d.el.style.transform = d.el.style.zIndex = d.el.style.transition = "";
    },
    // Keyboard users: Enter/Space acts as a tap.
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(key); } },
    style: { touchAction: "none" as const },
  });
}
