"use client";

import { useState, useTransition } from "react";
import { unlockAi } from "@/app/actions";

export type Failure = { error: string; locked?: true };

// Shows why AI did not answer. When it is locked, asks for the passcode and retries.
export function AiError({ failure, retry }: { failure: Failure; retry: () => void }) {
  const [pass, setPass] = useState("");
  const [wrong, setWrong] = useState(false);
  const [busy, start] = useTransition();
  if (!failure.locked)
    return (
      <p role="alert" className="font-bold text-red">
        {failure.error}{" "}
        <button className="underline" onClick={retry}>Дахин оролдох</button>
      </p>
    );
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const ok = await unlockAi(pass);
          setWrong(!ok);
          if (ok) retry();
        });
      }}
    >
      <label className="font-bold" htmlFor="ai-pass">{failure.error}</label>
      <div className="flex gap-2">
        <input
          id="ai-pass"
          type="password"
          autoComplete="current-password"
          className="min-w-0 flex-1 rounded-xl border-[3px] border-ink px-3"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
        />
        <button className="btn" disabled={busy || !pass}>Нээх</button>
      </div>
      {wrong && <p role="alert" className="font-bold text-red">Нэвтрэх үг буруу байна.</p>}
    </form>
  );
}
