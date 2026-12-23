"use client";
import { useSyncExternalStore } from "react";

// Reads questions aloud in Mongolian. Order of preference:
// 1) a Mongolian voice in the browser (Microsoft Edge has "Yesui" and "Bataa"),
// 2) our /api/tts route, if the owner added an Azure Speech key.
// With neither, the speaker buttons are hidden instead of reading in a foreign accent.

export type VoiceMode = "none" | "browser" | "server";

let mode: VoiceMode = "none";
let started = false;
let serverChecked = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const mnVoices = () =>
  typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("mn"))
    : [];

function detect() {
  if (mnVoices().length) {
    if (mode !== "browser") { mode = "browser"; emit(); }
    return;
  }
  if (serverChecked) return;
  serverChecked = true;
  fetch("/api/tts?check=1")
    .then((r) => r.json())
    .then((r: { ok: boolean }) => { if (r.ok && mode === "none") { mode = "server"; emit(); } })
    .catch(() => {});
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!started) {
    started = true;
    detect();
    if ("speechSynthesis" in window) window.speechSynthesis.addEventListener("voiceschanged", detect);
  }
  return () => { listeners.delete(cb); };
}

export const useVoice = () => useSyncExternalStore(subscribe, () => mode, () => "none" as VoiceMode);

// ---- "read every question automatically" setting ----
const KEY = "auto-read";
const readAuto = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const useAutoRead = () => useSyncExternalStore(subscribe, readAuto, () => true);
export function toggleAutoRead() {
  try { localStorage.setItem(KEY, readAuto() ? "off" : "on"); } catch { /* private mode */ }
  if (!readAuto()) stopSpeaking();
  emit();
}

/** Turns a written question into words that sound right when read aloud. */
export function toSpeech(text: string) {
  return text
    .replace(/(\d)\s*−\s*❓\s*=\s*(\d+)/g, "$1 дотроос хэдийг хасвал $2 болох вэ")
    .replace(/(\d)\s*\+\s*❓\s*=\s*(\d+)/g, "$1 дээр хэдийг нэмбэл $2 болох вэ")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3▬▭]/gu, " ")
    .replace(/=\s*\?/g, " хэд вэ?")
    .replace(/⬜/g, ", ")
    .replace(/(\d)\s*\+\s*(?=[\d?])/g, "$1 нэмэх нь ")
    .replace(/(\d)\s*[−-]\s*(?=\d)/g, "$1 хасах нь ")
    .replace(/(\d)\s*×\s*(?=\d)/g, "$1 үржүүлэх нь ")
    .replace(/(\d)\s*÷\s*(?=\d)/g, "$1 хуваах нь ")
    .replace(/\s=\s/g, " тэнцүү ")
    .replace(/(\d)\s*₮/g, "$1 төгрөг")
    .replace(/(?<![а-яөү])см(?![а-яөү])/g, " сантиметр")
    .replace(/[«»…]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

let audio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (typeof window === "undefined") return;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  audio?.pause();
}

export function speak(text: string, opts: { pitch?: number; rate?: number; voice?: "female" | "male"; onEnd?: () => void } = {}) {
  const t = toSpeech(text);
  if (!t || mode === "none") return;
  stopSpeaking();
  if (mode === "browser") {
    const voices = mnVoices();
    const want = opts.voice === "male" ? /bataa/i : /yesui/i;
    const u = new SpeechSynthesisUtterance(t);
    u.voice = voices.find((v) => want.test(v.name)) ?? voices[0];
    u.lang = "mn-MN";
    u.rate = opts.rate ?? 0.88;
    u.pitch = opts.pitch ?? 1.1;
    if (opts.onEnd) u.onend = opts.onEnd;
    window.speechSynthesis.speak(u);
  } else {
    audio = new Audio(`/api/tts?voice=${opts.voice ?? "female"}&text=${encodeURIComponent(t)}`);
    if (opts.onEnd) audio.onended = opts.onEnd;
    audio.play().catch(() => {});
  }
}
