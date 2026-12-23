"use client";

export type Failure = { error: string };

// Shows why AI did not answer and lets the learner try again.
export function AiError({ failure, retry }: { failure: Failure; retry: () => void }) {
  return (
    <p role="alert" className="font-bold text-it-red">
      {failure.error}{" "}
      <button className="underline" onClick={retry}>Дахин оролдох</button>
    </p>
  );
}
