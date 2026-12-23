import { PLACEMENT } from "./questions";
import { SKILLS, type SkillId } from "./skills";

export type PlacementResult = {
  takenAt: string;
  answers: Record<string, number>; // question id -> chosen index
  seconds: number;
};

export type SkillScore = { correct: number; total: number; pct: number };
export type NodeState = "mastered" | "open" | "locked";

export const MASTERY_PCT = 80;
const KEY = "itl.placement.v1";

export function scoreBySkill(answers: Record<string, number>) {
  const out = {} as Record<SkillId, SkillScore>;
  for (const s of SKILLS) out[s.id] = { correct: 0, total: 0, pct: 0 };
  for (const q of PLACEMENT) {
    const row = out[q.skill];
    row.total++;
    if (answers[q.id] === q.answer) row.correct++;
  }
  for (const s of SKILLS) {
    const r = out[s.id];
    r.pct = r.total ? Math.round((r.correct / r.total) * 100) : 0;
  }
  return out;
}

// XP: harder questions give more points.
export function xpFrom(answers: Record<string, number>) {
  return PLACEMENT.reduce((xp, q) => xp + (answers[q.id] === q.answer ? q.level * 10 : 0), 0);
}

export function levelFromXp(xp: number) {
  // 100 XP per level, level 1 at 0 XP
  return { level: Math.floor(xp / 100) + 1, into: xp % 100, need: 100 };
}

export function nodeStates(scores: Record<SkillId, SkillScore> | null) {
  const states = {} as Record<SkillId, NodeState>;
  for (const s of SKILLS) {
    const mastered = scores ? scores[s.id].pct >= MASTERY_PCT : false;
    const reqsMet = s.requires.every((r) => (scores ? scores[r].pct >= MASTERY_PCT : false));
    states[s.id] = mastered ? "mastered" : reqsMet ? "open" : "locked";
  }
  return states;
}

// Where to start: the first open node in tree order.
export function startingSkill(states: Record<SkillId, NodeState>) {
  return SKILLS.find((s) => states[s.id] === "open") ?? null;
}

export function loadPlacement(): PlacementResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as PlacementResult) : null;
  } catch {
    return null;
  }
}

export function savePlacement(r: PlacementResult) {
  localStorage.setItem(KEY, JSON.stringify(r));
}

export function clearPlacement() {
  localStorage.removeItem(KEY);
}
