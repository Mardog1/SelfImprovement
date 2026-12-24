"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const seen = new Set<string>();

/** The browser shows the home page it remembers at once. When it does, this fetches the new stars behind it. */
export default function FreshHome({ render }: { render: string }) {
  const router = useRouter();
  useEffect(() => {
    if (seen.has(render)) router.refresh();
    seen.add(render);
  }, [render, router]);
  return null;
}
