"use client";

import Link from "next/link";
import { unitById } from "@/it/lib/curriculum";
import { LABS } from "@/it/lib/labs";
import { SKILLS } from "@/it/lib/skills";
import { useLabs } from "@/it/lib/store";

export default function Labs() {
  const done = useLabs();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl bg-it-ink px-5 py-3 text-white">
        <Link href="/margad" className="font-bold">← Мод</Link>
        <h1 className="font-extrabold">Lab</h1>
      </header>
      {SKILLS.map((s) => {
        const labs = LABS.filter((x) => unitById(x.unitId)?.skill === s.id);
        return (
          labs.length > 0 && (
            <section key={s.id} className="it-panel">
              <h2 className="mb-3 text-xl font-extrabold">{s.name}</h2>
              <ol className="flex flex-col gap-2">
                {labs.map((x, i) => (
                  <li key={x.id}>
                    <Link href={`/margad/lab/${x.id}`} prefetch={false} className="it-choice block">
                      <span className="font-bold">{done[x.id] ? "✓" : `${i + 1}.`} {x.title}</span>
                      <span className="block text-sm opacity-80">{x.tasks.length} даалгавар</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )
        );
      })}
    </main>
  );
}
