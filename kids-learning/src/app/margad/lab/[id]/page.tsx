import { notFound } from "next/navigation";
import { LabRoom } from "@/it/components/LabRoom";
import { LABS, labById } from "@/it/lib/labs";

export const dynamicParams = false;
export const maxDuration = 60;

export function generateStaticParams() {
  return LABS.map((x) => ({ id: x.id }));
}

export default async function LabPage({ params }: { params: Promise<{ id: string }> }) {
  const lab = labById((await params).id);
  if (!lab) notFound();
  return <LabRoom key={lab.id} lab={lab} />;
}
