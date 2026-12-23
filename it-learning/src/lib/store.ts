"use client";

import { useSyncExternalStore } from "react";
import type { Lesson } from "./curriculum";
import type { Lessons, PlacementResult } from "./progress";

export const PLACEMENT_KEY = "itl.placement.v1";
export const LESSONS_KEY = "itl.lessons.v1";
export const GENERATED_KEY = "itl.generated.v1"; // lessons AI wrote, by unit id
const CHANGED = "itl:changed";

export function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(CHANGED));
}

export function clear(key: string) {
  localStorage.removeItem(key);
  window.dispatchEvent(new Event(CHANGED));
}

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGED, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGED, cb);
  };
};

// The raw string is a stable snapshot; the server renders the empty state.
function useStored<T>(key: string): T | null {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => null);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const usePlacement = () => useStored<PlacementResult>(PLACEMENT_KEY);
export const useLessons = () => useStored<Lessons>(LESSONS_KEY) ?? {};
export const useGenerated = () => useStored<Record<string, Lesson>>(GENERATED_KEY) ?? {};
