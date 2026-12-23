import { z } from "zod";
import { SKILLS, type SkillId } from "./skills";

const skillId = z.enum(SKILLS.map((s) => s.id) as [SkillId, ...SkillId[]]);

export const AnalysisSchema = z.object({
  summary: z.string().max(2000),
  strengths: z.array(z.string().max(500)).max(5),
  gaps: z.array(z.object({ skill: skillId, topic: z.string().max(300), detail: z.string().max(1000) })).max(8),
  lessonAdvice: z.string().max(2000),
});
export type Analysis = z.infer<typeof AnalysisSchema>;

// A question missed in a lesson quiz. Kept even when the lesson was passed later.
export const MissSchema = z.object({ unitId: z.string().max(40), text: z.string().max(1500), date: z.string().max(10) });
export type Miss = z.infer<typeof MissSchema>;
export const MAX_MISSES = 40;
