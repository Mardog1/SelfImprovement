"use client";

import { Suspense, useState } from "react";
import KidLoading from "./KidLoading";

/**
 * Taps inside the site bring their own loading screen, and a boundary here would hold the new page back for
 * a third of a second, so only a page opened by its address gets one. That first choice is kept: changing
 * it when the page refreshes would restart whatever the child is playing.
 */
export default function OpeningScreen({ opening, children }: { opening: boolean; children: React.ReactNode }) {
  const [first] = useState(opening);
  return first ? <Suspense fallback={<KidLoading />}>{children}</Suspense> : children;
}
