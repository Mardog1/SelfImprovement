"use client";
import { useMemo, useSyncExternalStore } from "react";
import type { Question } from "./games";

// A lesson or quiz a child left halfway (the ✕, a refresh, a phone that closed the tab) goes on from the
// same question. Kept in this browser, apart for each child, and only for a few days.

export type Unfinished = { at: number; questions: Question[]; i: number; score: number; mistakes: string[]; sec: number };

const DAYS = 3 * 864e5;
const MOST = 8;
const keyOf = (player: string) => `unfinished-${player}`;

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const read = (player: string) => { try { return localStorage.getItem(keyOf(player)) ?? ""; } catch { return ""; } };

const usable = (u: Unfinished | undefined) =>
  Boolean(u && Array.isArray(u.questions) && Array.isArray(u.mistakes) && u.i > 0 && u.i < u.questions.length && u.score >= 0 && u.score <= u.i && Date.now() - u.at < DAYS);

function parse(raw: string): Record<string, Unfinished> {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(raw) as Record<string, Unfinished>).filter(([, u]) => usable(u)));
  } catch {
    return {};
  }
}

/** Remembers how far the child is in a lesson; null forgets it. */
export function keepUnfinished(player: string, lessonId: string, u: Omit<Unfinished, "at"> | null) {
  const all = Object.entries(parse(read(player))).filter(([id]) => id !== lessonId).sort((a, b) => b[1].at - a[1].at);
  if (u) all.unshift([lessonId, { ...u, at: Date.now() }]);
  try { localStorage.setItem(keyOf(player), JSON.stringify(Object.fromEntries(all.slice(0, MOST)))); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}

/** The place where this child left the lesson, or null. */
export function useUnfinished(player: string, lessonId: string): Unfinished | null {
  const raw = useSyncExternalStore(subscribe, () => read(player), () => "");
  return useMemo(() => parse(raw)[lessonId] ?? null, [raw, lessonId]);
}
