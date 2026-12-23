"use client";

import Link from "next/link";
import { LABS } from "@/it/lib/labs";
import { useLabs } from "@/it/lib/store";

export default function Labs() {
  const done = useLabs();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-it-ink px-5 py-3 text-white">
        <Link href="/margad" className="font-bold">← Мод</Link>
        <h1 className="font-extrabold">Lab</h1>
      </header>
      <section className="it-panel">
        <h2 className="mb-3 text-xl font-extrabold">Linux</h2>
        <ol className="flex flex-col gap-2">
          {LABS.map((x, i) => (
            <li key={x.id}>
              <Link href={`/margad/lab/${x.id}`} className="it-choice block">
                <span className="font-bold">{done[x.id] ? "✓" : `${i + 1}.`} {x.title}</span>
                <span className="block text-sm opacity-80">{x.tasks.length} даалгавар</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
