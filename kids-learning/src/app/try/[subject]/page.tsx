import { notFound } from "next/navigation";
import { GuestRoad } from "@/components/GuestPages";
import { SUBJECTS, type SubjectId } from "@/lib/curriculum";

export default async function TrySubject({ params }: PageProps<"/try/[subject]">) {
  const { subject } = await params;
  if (!Object.hasOwn(SUBJECTS, subject)) notFound();
  return <GuestRoad id={subject as SubjectId} />;
}
