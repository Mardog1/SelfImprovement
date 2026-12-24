"use client";
import { toggleAutoRead, useAutoRead, useOwnVoice, useVoice } from "@/lib/speech";
import { Pic } from "./Rich";

export default function AutoReadToggle() {
  const on = useAutoRead();
  const own = useOwnVoice(), voice = useVoice();
  if (!own && voice === "none") return null;
  return (
    <button type="button" onClick={toggleAutoRead} aria-pressed={on} aria-label="Чангаар унших" className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow">
      <Pic e={on ? "🔊" : "🔇"} size={30} />
    </button>
  );
}
