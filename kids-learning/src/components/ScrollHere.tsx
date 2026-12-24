"use client";
import { useEffect, useRef } from "react";

/** Brings the child's current stop on the road into view, so nobody has to look for it. */
export default function ScrollHere() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // After the frame in which the router itself scrolls to the top.
    const t = setTimeout(() => ref.current?.scrollIntoView({ block: "center" }), 60);
    return () => clearTimeout(t);
  }, []);
  return <span ref={ref} aria-hidden className="absolute top-10" />;
}
