"use client";

import { useState, useTransition } from "react";
import { analyzeResults } from "@/it/actions";
import type { Miss } from "@/it/lib/analysis-schema";
import type { PlacementResult } from "@/it/lib/progress";
import { skillById } from "@/it/lib/skills";
import { ANALYSIS_KEY, load, MISSES_KEY, PLACEMENT_KEY, save, useAnalysis, useMisses, usePlacement } from "@/it/lib/store";
import { AiError, type Failure } from "./AiError";
import { RichText } from "./RichText";

// Identifies the results an analysis was made from, to know when it is out of date.
const basisOf = (takenAt: string, misses: Miss[]) => `${takenAt}|${misses.length}|${misses.at(-1)?.text ?? ""}`;

export function useAnalyze() {
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, start] = useTransition();
  function run(answers?: Record<string, number>) {
    const placement = load<PlacementResult>(PLACEMENT_KEY);
    if (!placement) return;
    const misses = load<Miss[]>(MISSES_KEY) ?? [];
    setFailure(null);
    start(async () => {
      const res = await analyzeResults(answers ?? placement.answers, misses).catch(
        (): Failure => ({ error: "Сервертэй холбогдож чадсангүй." }),
      );
      if ("data" in res) save(ANALYSIS_KEY, { ...res.data, basis: basisOf(placement.takenAt, misses) });
      else setFailure(res);
    });
  }
  return { run, busy, failure };
}

export function AnalysisCard({ analyze }: { analyze: ReturnType<typeof useAnalyze> }) {
  const saved = useAnalysis();
  const placement = usePlacement();
  const misses = useMisses();
  const { run, busy, failure } = analyze;
  // An analysis of an earlier exam would be misleading; one missing a few lesson results is only old.
  const current = saved && placement && saved.basis.startsWith(`${placement.takenAt}|`) ? saved : null;
  const old = current && placement && current.basis !== basisOf(placement.takenAt, misses);

  return (
    <section className="it-panel flex flex-col gap-4" aria-label="AI шинжилгээ" aria-live="polite">
      <h2 className="text-xl font-extrabold">AI шинжилгээ</h2>
      {current && (
        <>
          <p className="text-lg leading-relaxed"><RichText>{current.summary}</RichText></p>
          {current.strengths.length > 0 && (
            <div>
              <h3 className="font-extrabold text-it-green">Сайн мэддэг</h3>
              <ul className="list-disc pl-5">
                {current.strengths.map((x) => <li key={x}><RichText>{x}</RichText></li>)}
              </ul>
            </div>
          )}
          {current.gaps.length > 0 && (
            <div>
              <h3 className="font-extrabold">Эхлээд анхаарах</h3>
              <ol className="list-decimal pl-5">
                {current.gaps.map((x) => (
                  <li key={x.skill + x.topic} className="mb-1">
                    <b><RichText>{x.topic}</RichText></b> ({skillById(x.skill).name}): <RichText>{x.detail}</RichText>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <p className="text-sm text-[#5b5a55]">AI хичээл бэлтгэхдээ энэ шинжилгээг ашиглана. AI алдаж болно.</p>
        </>
      )}
      {busy ? (
        <p>Дүнг чинь шинжилж байна…</p>
      ) : failure ? (
        <AiError failure={failure} retry={() => run()} />
      ) : (
        (!current || old) && (
          <div>
            <p className="mb-2">
              {old ? "Үүнээс хойш хичээлийн шинэ дүн гарсан." : "AI хариултуудыг чинь шинжилж, хичээлээ юунаас эхлэхийг хэлнэ."}
            </p>
            <button className="it-btn-light" onClick={() => run()}>{old ? "Шинжилгээг шинэчлэх" : "Дүнгээ шинжлүүлэх"}</button>
          </div>
        )
      )}
    </section>
  );
}
