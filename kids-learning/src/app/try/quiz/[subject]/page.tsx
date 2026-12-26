import { notFound } from "next/navigation";
import { GuestQuiz } from "@/components/GuestPages";
import { SUBJECTS, type SubjectId } from "@/lib/curriculum";

export default async function TryQuiz({ params }: PageProps<"/try/quiz/[subject]">) {
  const { subject } = await params;
  if (!Object.hasOwn(SUBJECTS, subject)) notFound();
  return <GuestQuiz id={subject as SubjectId} />;
}
