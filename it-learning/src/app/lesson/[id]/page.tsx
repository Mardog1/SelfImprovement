import { notFound } from "next/navigation";
import { LessonSession } from "@/components/LessonSession";
import { UNITS, unitById } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNITS.filter((x) => x.lesson).map((x) => ({ id: x.id }));
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const unit = unitById((await params).id);
  if (!unit?.lesson) notFound();
  return <LessonSession key={unit.id} unit={unit} lesson={unit.lesson} />;
}
