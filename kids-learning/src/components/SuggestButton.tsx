"use client";
import { useState, useTransition } from "react";
import { generateMoodAnalysis, generateSuggestion } from "@/app/parent/suggest";

/** Asks AI for home advice (childId) or for the analysis of one check-in (moodId). */
export default function SuggestButton(props: { childId: string } | { moodId: number }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <button
        className="btn btn-grape"
        disabled={pending}
        onClick={() => start(async () => {
          setError(null);
          const r = "moodId" in props ? await generateMoodAnalysis(props.moodId) : await generateSuggestion(props.childId);
          if (r && "error" in r && r.error) setError(r.error);
        })}
      >
        {pending ? "AI бодож байна..." : "moodId" in props ? "AI дүн шинжилгээ гаргах" : "AI зөвлөмж авах"}
      </button>
      {error && <p className="text-rose-600">{error}</p>}
    </div>
  );
}
