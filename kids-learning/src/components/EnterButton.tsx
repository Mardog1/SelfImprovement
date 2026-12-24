"use client";

import { useFormStatus } from "react-dom";

/** Submit button that hops while the child is being let in, so nobody taps twice. */
export default function EnterButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} aria-busy={pending} className={`${className} ${pending ? "bob opacity-80" : ""}`}>{children}</button>;
}
