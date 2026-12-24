"use client";

import Link, { useLinkStatus } from "next/link";
import { Pic } from "./Rich";

function House() {
  const { pending } = useLinkStatus();
  return <Pic e="🏠" size={36} className={pending ? "bob" : ""} />;
}

/** The same house in every corner of the children's part: it always leads home. It hops if home takes a moment. */
export default function HomeButton({ className = "" }: { className?: string }) {
  return (
    <Link href="/kid" aria-label="Нүүр" className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow transition active:scale-90 ${className}`}><House /></Link>
  );
}
