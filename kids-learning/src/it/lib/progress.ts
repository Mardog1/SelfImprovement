import { PLACEMENT } from "./questions";
import { SKILLS, type SkillId } from "./skills";
import { COURSES, courseById, coreOf, unitById, type Course, type Unit } from "./curriculum";

export type PlacementResult = {
  takenAt: string;
  answers: Record<string, number>; // question id -> chosen index
  seconds: number;
};

export type SkillScore = { correct: number; total: number; pct: number };
export type NodeState = "mastered" | "open" | "locked";

export const MASTERY_PCT = 80;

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

// ── Daily lessons ──
export type UnitDone = { date: string; correct: number; total: number };
export type Lessons = Record<string, UnitDone>; // unit id -> first pass
export const QUIZ_PASS_PCT = 75;
const UNIT_XP = 50;
export const LAB_XP = 40;

export const lessonXp = (l: Lessons) =>
  Object.values(l).reduce((xp, d) => xp + UNIT_XP + d.correct * 10, 0);

// Local calendar day, not UTC: a lesson at 07:00 in Ulaanbaatar counts for that day.
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Days in a row up to today. A streak stays alive until the end of the next day.
export function streak(l: Lessons, now = new Date()) {
  const days = new Set(Object.values(l).map((d) => d.date));
  const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(cur))) cur.setDate(cur.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(cur))) {
    n++;
    cur.setDate(cur.getDate() - 1);
  }
  return n;
}

// A node is mastered by the placement test or by passing its core course.
export function nodeStates(scores: Record<SkillId, SkillScore> | null, lessons: Lessons = {}) {
  const mastered = (id: SkillId) =>
    (scores ? scores[id].pct >= MASTERY_PCT : false) || coreOf(id).every((x) => lessons[x.id]);
  const states = {} as Record<SkillId, NodeState>;
  for (const s of SKILLS) {
    states[s.id] = mastered(s.id) ? "mastered" : s.requires.every(mastered) ? "open" : "locked";
  }
  return states;
}

// Where to start: the first open node in tree order.
export function startingSkill(states: Record<SkillId, NodeState>) {
  return SKILLS.find((s) => states[s.id] === "open") ?? null;
}

// The next lesson: the rest of the course being studied, then core courses in tree order, then the deeper ones.
export function nextUnit(states: Record<SkillId, NodeState>, lessons: Lessons): Unit | null {
  const left = (c: Course) => c.units.find((x) => !lessons[x.id]);
  const last = unitById(Object.keys(lessons).at(-1) ?? "");
  const current = last && left(courseById(last.course));
  if (current) return current;
  const core = COURSES.find((c) => c.id === c.skill && states[c.skill] === "open" && left(c));
  const deeper = COURSES.find((c) => c.id !== c.skill && states[c.skill] === "mastered" && left(c));
  const next = core ?? deeper;
  return next ? left(next)! : null;
}
