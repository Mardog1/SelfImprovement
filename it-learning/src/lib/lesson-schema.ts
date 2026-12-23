import { z } from "zod";

export const QuizSchema = z.object({
  text: z.string().max(1500),
  choices: z.array(z.string().max(600)).length(4),
  answer: z.number().int().min(0).max(3),
  why: z.string().max(1500),
});
export const LessonSchema = z.object({
  read: z.array(z.string().max(4000)).min(3).max(8),
  practice: z.array(z.string().max(2000)).min(2).max(5),
  quiz: z.array(QuizSchema).length(4),
});
export type QuizItem = z.infer<typeof QuizSchema>;
