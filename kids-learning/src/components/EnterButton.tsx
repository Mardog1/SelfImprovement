"use client";

import { createPortal, useFormStatus } from "react-dom";
import KidLoading from "./KidLoading";

/** Submit button that covers the page with the loading screen until the next one is ready, so nobody taps twice. */
export default function EnterButton({ className, avatar, label, children }: { className: string; avatar?: string; label?: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button aria-label={label} disabled={pending} aria-busy={pending} className={className}>
      {children}
      {pending && createPortal(<KidLoading cover avatar={avatar} />, document.body)}
    </button>
  );
}
