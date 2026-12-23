import { notFound } from "next/navigation";
import { LessonLoader } from "@/it/components/LessonLoader";
import { UNITS, unitById } from "@/it/lib/curriculum";

export const dynamicParams = false;
// The AI actions on this page can take a minute or two.
export const maxDuration = 300;

export function generateStaticParams() {
  return UNITS.map((x) => ({ id: x.id }));
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const unit = unitById((await params).id);
  if (!unit) notFound();
  return <LessonLoader key={unit.id} unit={unit} />;
}
