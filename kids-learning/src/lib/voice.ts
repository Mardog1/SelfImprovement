// The owner's own voice, recorded ahead of time as short clips (see scripts/voice).
// This file decides which clips a sentence is made of. The browser and the script that
// makes the clips both use it, so the two always agree. The clips themselves are private
// and never in this repository.

/** A clip's file name: 53 bits of the text (cyrb53) in hex. The script checks that no two texts share one. */
export function clipKey(text: string) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of text) {
    const n = c.codePointAt(0)!;
    a = Math.imul(a ^ n, 2654435761);
    b = Math.imul(b ^ n, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, "0");
}

// Questions with two free numbers have thousands of versions, so those are joined from parts,
// always at a place where a speaker would pause anyway.
const CUTS: [RegExp, (m: RegExpMatchArray) => string[]][] = [
  [/^(\d+) (\d+) — ямар тэмдэг тавих вэ\?$/, (m) => [`${m[1]},`, `${m[2]}. Ямар тэмдэг тавих вэ?`]],
  [/^(\d+) дээр нэмэх нь (\d+) хэд вэ\?$/, (m) => [`${m[1]} дээр нэмэх нь`, `${m[2]} хэд вэ?`]],
  [/^(\d+-[а-яөү]+) (\d+-[а-яөү]+ хасвал хэд вэ\?)$/, (m) => [`${m[1]},`, m[2]]],
  [/^(\d+(?: дээр|-[а-яөү]+) хэдийг (?:нэмбэл|хасвал)) (\d+) болох вэ[.?]$/, (m) => [m[1], `${m[2]} болох вэ?`]],
  [/^(\d+) аравт, (\d+) нэгж\.$/, (m) => [`${m[1]} аравт,`, `${m[2]} нэгж.`]],
];

export const sentences = (text: string) => text.split(/(?<=[.!?])\s+/).filter(Boolean);

/** The clips to play one after another, or null when some part was never recorded. */
export function clipsFor(text: string, has: (key: string) => boolean): string[] | null {
  const whole = clipKey(text);
  if (has(whole)) return [whole];
  for (const [re, parts] of CUTS) {
    const m = text.match(re);
    if (!m) continue;
    const keys = parts(m).map(clipKey);
    return keys.every(has) ? keys : null;
  }
  const s = sentences(text);
  if (s.length < 2) return null;
  const keys = s.map((x) => clipsFor(x, has));
  return keys.every((k) => k !== null) ? keys.flat() : null;
}
