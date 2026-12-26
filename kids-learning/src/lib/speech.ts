"use client";
import { from, object } from "./numbers";
import { useSyncExternalStore } from "react";
import { clipsFor } from "./voice";

// Reads questions aloud in Mongolian. Order of preference:
// 1) the owner's own voice, when it has clips for the whole sentence (lib/voice.ts),
// 2) a Mongolian voice in the browser (Microsoft Edge has "Yesui" and "Bataa"),
// 3) our /api/tts route, if the owner added an Azure Speech key.
// With none, the speaker buttons are hidden instead of reading in a foreign accent.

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

// ---- the owner's voice ----
let own: { version: string; clips: Set<string> } | null = null;
let ownChecked = false;
function loadOwn() {
  if (ownChecked) return;
  ownChecked = true;
  fetch("/api/voice")
    .then((r) => (r.ok ? r.json() : null))
    .then((p: { version: string; clips: string[] } | null) => { if (p) { own = { version: p.version, clips: new Set(p.clips) }; emit(); } })
    .catch(() => { ownChecked = false; });
}
const ownClips = (speech: string) => (own ? clipsFor(speech, (k) => own!.clips.has(k)) : null);
const clipUrl = (key: string) => `/api/voice/${own!.version}/${key}`;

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
    loadOwn();
    unlock();
    if ("speechSynthesis" in window) window.speechSynthesis.addEventListener("voiceschanged", detect);
  }
  return () => { listeners.delete(cb); };
}

/** The browser's or the server's voice. The mood check uses only this one, never the owner's voice. */
export const useVoice = () => useSyncExternalStore(subscribe, () => mode, () => "none" as VoiceMode);
export const useOwnVoice = () => useSyncExternalStore(subscribe, () => own !== null, () => false);
/** Whether any voice can read this text. */
export const canSpeak = (text: string) => mode !== "none" || ownClips(toSpeech(text)) !== null;
export const useCanSpeak = (text: string) => useSyncExternalStore(subscribe, () => canSpeak(text), () => false);

// ---- "read every question automatically" setting ----
const KEY = "auto-read";
const readAuto = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const useAutoRead = () => useSyncExternalStore(subscribe, readAuto, () => true);
export function toggleAutoRead() {
  try { localStorage.setItem(KEY, readAuto() ? "off" : "on"); } catch { /* private mode */ }
  if (!readAuto()) stopSpeaking();
  emit();
}

/** For the games in public/games: they run in a frame of this page and ask it to speak. */
export const kidVoice = {
  can: (text: string) => ownClips(toSpeech(text)) !== null,
  say: (text: string) => speak(text),
  stop: () => stopSpeaking(),
  onReady: (cb: () => void) => subscribe(cb),
};

/** Turns a written question into words that sound right when read aloud. */
export function toSpeech(text: string) {
  return text
    .replace(/(\d+)\s*−\s*❓\s*=\s*(\d+)/g, (_, a, c) => `${from(+a)} хэдийг хасвал ${c} болох вэ`)
    .replace(/(\d)\s*\+\s*❓\s*=\s*(\d+)/g, "$1 дээр хэдийг нэмбэл $2 болох вэ")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3▬▭]/gu, " ")
    .replace(/(\d+) \+ (\d+) − (\d+)(?= = \?)/g, (_, a, b, c) => `${a} дээр ${object(+b)} нэмээд, ${object(+c)} хасвал`)
    .replace(/(\d+) − (\d+) \+ (\d+)(?= = \?)/g, (_, a, b, c) => `${from(+a)} ${object(+b)} хасаад, ${object(+c)} нэмбэл`)
    .replace(/(\d+) − (\d+) − (\d+)(?= = \?)/g, (_, a, b, c) => `${from(+a)} ${object(+b)} хасаад, бас ${object(+c)} хасвал`)
    .replace(/(\d+)\s*−\s*(\d+)(?=\s*=\s*\?)/g, (_, a, b) => `${from(+a)} ${object(+b)} хасвал`)
    .replace(/(\d+) см \+ (\d+) см(?= = \?)/g, "$1 сантиметр дээр нэмэх нь $2 сантиметр")
    .replace(/(\d+) см − (\d+) см(?= = \?)/g, "$1 сантиметрээс $2 сантиметрийг хасвал")
    .replace(/=\s*\?/g, " хэд вэ?")
    .replace(/\+\s*\?/g, "дээр нэмэх нь хэд вэ?")
    .replace(/⬜/g, ", ")
    .replace(/(\d)\s*\+\s*(?=[\d?])/g, "$1 дээр нэмэх нь ")
    .replace(/(\d)\s*[−-]\s*(?=\d)/g, "$1 хасах нь ")
    .replace(/(\d+)\s*×\s*(?=\d)/g, (_, a) => `${object(+a)} үржих нь `)
    .replace(/(\d+)\s*÷\s*(?=\d)/g, (_, a) => `${object(+a)} хуваах нь `)
    .replace(/\s=\s/g, " тэнцүү ")
    .replace(/(\d)\s*₮/g, "$1 төгрөг")
    .replace(/(?<![а-яөү])см(?![а-яөү])/g, " сантиметр")
    .replace(/[«»…]/g, " ")
    .replace(/([?!])\./g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

let audio: HTMLAudioElement | null = null;

// One player for all clips: an iPhone lets a page start sound by itself only on a player
// that has already played during a touch, so the first touch plays a moment of silence.
let player: HTMLAudioElement | null = null;
let turn = 0;
const SILENCE = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";
function unlock() {
  const first = () => {
    removeEventListener("click", first, true);
    player ??= new Audio();
    if (!player.paused) return;
    player.onended = player.onerror = null;
    player.src = SILENCE;
    player.play().catch(() => {});
  };
  addEventListener("click", first, true);
}

function playClips(keys: string[], onEnd?: () => void) {
  const me = ++turn, p = (player ??= new Audio());
  const step = (i: number) => {
    if (me !== turn) return;
    if (i === keys.length) return onEnd?.();
    p.onended = p.onerror = () => step(i + 1);
    p.src = clipUrl(keys[i]);
    // Blocked before the first touch, or replaced by the next sentence: stay quiet.
    p.play().catch(() => {});
  };
  step(0);
}

/** Fetches the clips of coming questions, so each one starts at once. */
export function preload(texts: string[]) {
  const keys = new Set(texts.flatMap((t) => ownClips(toSpeech(t)) ?? []));
  void (async () => { for (const k of keys) await fetch(clipUrl(k), { priority: "low" }).then((r) => r.blob()).catch(() => {}); })();
}

export function stopSpeaking() {
  if (typeof window === "undefined") return;
  turn++;
  player?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  audio?.pause();
}

export function speak(text: string, opts: { pitch?: number; rate?: number; voice?: "female" | "male"; own?: boolean; onEnd?: () => void } = {}) {
  const t = toSpeech(text);
  const clips = opts.own === false ? null : ownClips(t);
  if (!t || (mode === "none" && !clips)) return;
  stopSpeaking();
  if (clips) return playClips(clips, opts.onEnd);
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
