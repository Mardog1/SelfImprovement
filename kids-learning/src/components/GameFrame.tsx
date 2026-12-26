"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { useKidBase } from "@/lib/kid-base";
import { kidVoice, useOwnVoice } from "@/lib/speech";
import KidLoading from "./KidLoading";

/** Runs a game page full screen. Its "back to the site" button sends "kid-home". */
export default function GameFrame({ src, title }: { src: string; title: string }) {
  const router = useRouter();
  const base = useKidBase();
  const frame = useRef<HTMLIFrameElement>(null);
  const [leaving, leave] = useTransition();
  const [ready, setReady] = useState(false);
  useOwnVoice(); // starts loading the owner's voice
  // The game finds this as parent.kidVoice; it falls back to the browser's voice without it.
  useEffect(() => {
    const w = window as { kidVoice?: typeof kidVoice };
    w.kidVoice = kidVoice;
    return () => { kidVoice.stop(); delete w.kidVoice; };
  }, []);
  // Looks at the frame itself: its load event can come before this code runs, or wait for a slow font.
  useEffect(() => {
    const t = setInterval(() => {
      const d = frame.current?.contentDocument;
      if (!d || d.URL === "about:blank" || d.readyState === "loading") return;
      clearInterval(t);
      setReady(true);
    }, 80);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data === "kid-home") leave(() => router.push(base));
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [router, base]);
  return (
    <>
      <iframe ref={frame} src={src} title={title} allow="autoplay" onLoad={() => frame.current?.contentWindow?.focus()} className="fixed inset-0 z-50 h-full w-full border-0 bg-white" />
      {(leaving || !ready) && <KidLoading key={String(leaving)} cover />}
    </>
  );
}
