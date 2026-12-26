"use client";
import Link from "next/link";
import { useKidBase } from "@/lib/kid-base";
import LinkBusy from "./LinkBusy";
import { Pic } from "./Rich";

/** The same house in every corner of the children's part: it always leads home. */
export default function HomeButton({ className = "" }: { className?: string }) {
  return (
    <Link href={useKidBase()} aria-label="Нүүр" className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow transition active:scale-90 ${className}`}><LinkBusy /><Pic e="🏠" size={36} /></Link>
  );
}
