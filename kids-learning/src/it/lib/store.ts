"use client";

import { useSyncExternalStore } from "react";
import type { Analysis, Miss } from "./analysis-schema";
import type { Lesson } from "./curriculum";
import type { Lessons, PlacementResult } from "./progress";

export const PLACEMENT_KEY = "itl.placement.v1";
export const LESSONS_KEY = "itl.lessons.v1";
export const GENERATED_KEY = "itl.generated.v1"; // lessons AI wrote, by unit id
export const ANALYSIS_KEY = "itl.analysis.v1";
export const MISSES_KEY = "itl.misses.v1";
export const LABS_KEY = "itl.labs.v1"; // lab id -> day it was finished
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
export type SavedAnalysis = Analysis & { basis: string };
export const useAnalysis = () => useStored<SavedAnalysis>(ANALYSIS_KEY);
export const useMisses = () => useStored<Miss[]>(MISSES_KEY) ?? [];
export const useLabs = () => useStored<Record<string, string>>(LABS_KEY) ?? {};
