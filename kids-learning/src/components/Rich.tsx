import DinoPic from "./DinoPic";
import { GerPic } from "./Ger";
import { DINO_NAMES } from "@/lib/dinos";
import { EMOJI } from "@/lib/emoji-manifest";

const seg = new Intl.Segmenter("mn", { granularity: "grapheme" });
const isEmoji = (s: string) => s in DINO_NAMES || /\p{Extended_Pictographic}|\u20E3|▭|▬/u.test(s);
const keyOf = (s: string) => [...s].map((c) => c.codePointAt(0)!.toString(16).padStart(4, "0")).filter((c) => c !== "fe0f").join("-");

/** One emoji drawn as a 3D picture (falls back to the system emoji). */
export function Pic({ e, size = "1em", className = "" }: { e: string; size?: string | number; className?: string }) {
  // Shapes with no emoji: a rectangle, and one unit of a measuring bar.
  if (e === "▭") return <span role="img" aria-label="Тэгш өнцөгт" className={`inline-block rounded-md bg-[#3da9fc] align-middle ${className}`} style={{ width: `calc(${typeof size === "number" ? `${size}px` : size} * 1.5)`, height: `calc(${typeof size === "number" ? `${size}px` : size} * 0.8)` }} />;
  if (e === "▬") return <span className="mr-0.5 inline-block h-[0.6em] w-[0.7em] rounded-sm bg-[#7c5cfc] align-middle" />;
  if (e === "🛖") return <GerPic size={size} className={className} />;
  if (e in DINO_NAMES) return <DinoPic e={e} size={size} className={className} />;
  const k = keyOf(e);
  if (!EMOJI.has(k)) return <span className={className} style={{ fontSize: size, lineHeight: 1 }}>{e}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/emoji/${k}.webp`} alt={e} draggable={false} className={`inline-block shrink-0 select-none align-[-0.15em] ${className}`} style={{ width: size, height: size }} />;
}

/** Whether a text is one picture and nothing else. */
export const isOnePic = (s: string) => isEmoji(s) && [...seg.segment(s)].length === 1;

/** Text in which every emoji is drawn as a 3D picture. */
export default function Rich({ children, size = "1.15em" }: { children: string; size?: string }) {
  const out: React.ReactNode[] = [];
  let buf = "";
  let i = 0;
  for (const { segment } of seg.segment(children)) {
    if (isEmoji(segment)) {
      if (buf) { out.push(buf); buf = ""; }
      out.push(<Pic key={i++} e={segment} size={size} />);
    } else buf += segment;
  }
  if (buf) out.push(buf);
  return <>{out}</>;
}
