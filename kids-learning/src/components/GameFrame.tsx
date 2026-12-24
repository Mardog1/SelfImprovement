"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import KidLoading from "./KidLoading";
import Scene from "./Scene";

/** Runs a game page full screen. Its "back to the site" button sends "kid-home". */
export default function GameFrame({ src, title }: { src: string; title: string }) {
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement>(null);
  const [leaving, leave] = useTransition();
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data === "kid-home") leave(() => router.push("/kid"));
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [router]);
  return (
    <>
      <iframe ref={frame} src={src} title={title} allow="autoplay" onLoad={() => frame.current?.contentWindow?.focus()} className="fixed inset-0 z-50 h-full w-full border-0 bg-white" />
      {leaving && <div className="fixed inset-0 z-[60]"><Scene /><KidLoading /></div>}
    </>
  );
}
