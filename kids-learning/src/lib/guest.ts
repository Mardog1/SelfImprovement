"use client";
import { useMemo, useSyncExternalStore } from "react";

// A guest plays without an account. The grade and the best score of each lesson stay in this browser;
// nothing goes to the server or the database.

const KEY = "guest";
type Saved = { grade: 1 | 2 | null; best: Record<string, number> };

const listeners = new Set<() => void>();
let memory: string | null = null; // used when the browser refuses storage (private mode)
const read = () => { try { return localStorage.getItem(KEY) ?? memory ?? ""; } catch { return memory ?? ""; } };

function parse(raw: string): Saved {
  try {
    const s = JSON.parse(raw) as Partial<Saved>;
    const best = Object.entries(s.best ?? {}).filter((e) => typeof e[1] === "number" && e[1] >= 0 && e[1] <= 1);
    return { grade: s.grade === 1 || s.grade === 2 ? s.grade : null, best: Object.fromEntries(best) };
  } catch {
    return { grade: null, best: {} };
  }
}

function write(s: Saved) {
  memory = JSON.stringify(s);
  try { localStorage.setItem(KEY, memory); } catch { /* kept in memory until the page closes */ }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  addEventListener("storage", cb);
  return () => { listeners.delete(cb); removeEventListener("storage", cb); };
}

export const setGuestGrade = (grade: 1 | 2 | null) => write({ ...parse(read()), grade });

export function saveGuestResult(lessonId: string, ratio: number) {
  const s = parse(read());
  write({ ...s, best: { ...s.best, [lessonId]: Math.max(s.best[lessonId] ?? 0, ratio) } });
}

/** The guest's grade and best scores, or null while the page is still being prepared on the server. */
export function useGuest() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => {
    if (raw === null) return null;
    const s = parse(raw);
    return { grade: s.grade, best: new Map(Object.entries(s.best)) };
  }, [raw]);
}

/** After a parent adds the child: what the guest had on this device (games, land, half-done lessons) becomes the child's. */
export function moveGuestTo(childId: string) {
  try {
    for (const name of ["robot-injener", "hurdan-too", "uhaant-naizuud", "shatar-daam", "land", "unfinished"]) {
      const mine = localStorage.getItem(`${name}-guest`);
      if (mine !== null && localStorage.getItem(`${name}-${childId}`) === null) localStorage.setItem(`${name}-${childId}`, mine);
      localStorage.removeItem(`${name}-guest`);
    }
  } catch { /* private mode */ }
  write({ grade: null, best: {} });
}
