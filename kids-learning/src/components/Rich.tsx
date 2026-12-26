import DinoPic from "./DinoPic";
import { GerPic } from "./Ger";
import { DINO_NAMES } from "@/lib/dinos";
import { EMOJI } from "@/lib/emoji-manifest";

const seg = new Intl.Segmenter("mn", { granularity: "grapheme" });
const isEmoji = (s: string) => s in DINO_NAMES || /\p{Extended_Pictographic}|\u20E3|▭|▬/u.test(s);
const keyOf = (s: string) => [...s].map((c) => c.codePointAt(0)!.toString(16).padStart(4, "0")).filter((c) => c !== "fe0f").join("-");

/** Plain shapes, drawn flat and all as large as their box: the 3D pictures show a ball for a circle and a tiny triangle. */
type Shape = "circle" | "square" | "triangle" | "rectangle" | "star";
const RED = ["#ff5d73", "#d93a54"], BLUE = ["#3da9fc", "#1c7fd6"], GREEN = ["#3ecf8e", "#1f9e67"], YELLOW = ["#ffd23f", "#e0a800"], ORANGE = ["#ff9a3d", "#db7010"], WHITE = ["#ffffff", "#b9b4d4"], PURPLE = ["#a06bf5", "#7a45d1"];
const SHAPES: Record<string, [Shape, string[]]> = {
  "🔴": ["circle", RED], "🔵": ["circle", BLUE], "🟢": ["circle", GREEN], "🟡": ["circle", YELLOW], "🟠": ["circle", ORANGE], "🟣": ["circle", PURPLE],
  "🟥": ["square", RED], "🟦": ["square", BLUE], "🟩": ["square", GREEN], "🟨": ["square", YELLOW], "🟧": ["square", ORANGE], "⬜": ["square", WHITE],
  "🔺": ["triangle", ORANGE], "▭": ["rectangle", GREEN],
};
export const isShape = (e: string) => e in SHAPES;

function ShapePic({ e, shape, colors: [fill, line], size, className }: { e: string; shape: Shape; colors: string[]; size: string | number; className: string }) {
  const p = { fill, stroke: line, strokeWidth: 6, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={e} className={`inline-block shrink-0 align-[-0.15em] ${className}`} style={{ width: size, height: size }}>
      {shape === "circle" && <circle cx="50" cy="50" r="42" {...p} />}
      {shape === "square" && <rect x="10" y="10" width="80" height="80" rx="7" {...p} />}
      {shape === "triangle" && <path d="M50 11 92 87H8z" {...p} />}
      {shape === "rectangle" && <rect x="5" y="22" width="90" height="56" rx="7" {...p} />}
      {shape === "star" && <path d="M50 6l13.5 28 30.5 4-22.5 21.5 5.5 30.5L50 75.5 23 90l5.5-30.5L6 38l30.5-4z" {...p} />}
    </svg>
  );
}

/** One emoji drawn as a 3D picture (falls back to the system emoji). */
export function Pic({ e, size = "1em", className = "", flat = false }: { e: string; size?: string | number; className?: string; flat?: boolean }) {
  const shape = SHAPES[e] ?? (flat && e === "⭐" ? (["star", YELLOW] as const) : undefined);
  if (shape) return <ShapePic e={e} shape={shape[0]} colors={shape[1]} size={size} className={className} />;
  // One unit of a measuring bar.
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
