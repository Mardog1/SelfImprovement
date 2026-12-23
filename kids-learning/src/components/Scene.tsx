import { Ger } from "./Ger";

// The steppe behind the children's pages, drawn as layered hills.
export type SceneTone = "day" | "dawn" | "night" | "meadow";
const TONES: Record<SceneTone, { sky: [string, string]; far: string; mid: string; near: string; front: string }> = {
  day: { sky: ["#8fd3ff", "#e8f8ff"], far: "#b5c9f7", mid: "#8fdcb0", near: "#5fcf94", front: "#3fbd7d" },
  dawn: { sky: ["#ffc3a0", "#fff1d6"], far: "#d9b8ee", mid: "#ffcf8a", near: "#9ed88a", front: "#6cc77f" },
  night: { sky: ["#3b3f8f", "#8f7fe0"], far: "#6a68c0", mid: "#4f6fb5", near: "#3f8f9f", front: "#2f7a80" },
  meadow: { sky: ["#c9b8ff", "#fdeaff"], far: "#bfb0f5", mid: "#a9e0b8", near: "#7fd69a", front: "#59c585" },
};

export default function Scene({ tone = "day", gers = true }: { tone?: SceneTone; gers?: boolean }) {
  const t = TONES[tone];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: `linear-gradient(180deg, ${t.sky[0]}, ${t.sky[1]} 62%)` }}>
      {tone !== "night" && <div className="absolute right-[8%] top-[7%] h-24 w-24 rounded-full bg-[#ffe27a] shadow-[0_0_70px_30px_rgba(255,226,122,.55)]" />}
      {[[6, 95, 0, 1], [17, 130, -60, 0.7], [27, 110, -30, 0.85]].map(([top, dur, delay, s]) => (
        <svg key={top} viewBox="0 0 160 60" className="drift absolute left-0 opacity-90" style={{ top: `${top}%`, width: 200 * s, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
          <path d="M28 52a20 20 0 0 1 3-39 28 28 0 0 1 52-3 22 22 0 0 1 36 11 16 16 0 0 1 5 31z" fill="#fff" />
        </svg>
      ))}
      <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 h-[62%] min-h-[320px] w-full">
        <path d="M0 210 170 70l110 95L430 40l190 165 150-105 200 130 170-150 300 160v300H0z" fill={t.far} />
        <path d="M430 40l46 40-30-6-20 16-24-20zM170 70l34 30-22-4-18 12-14-14zM1140 80l40 28-26-4-20 14-18-16z" fill="#fff" opacity=".85" />
        <path d="M0 250c220-70 430-60 700 0s520 40 740-30v300H0z" fill={t.mid} />
        <path d="M0 320c260-80 520-20 760 10s460-10 680-60v250H0z" fill={t.near} />
        {gers && <><Ger x={1130} y={290} s={1.1} /><Ger x={1260} y={278} s={0.72} /></>}
        <path d="M0 420c300-70 620-40 860-10s420 0 580-40v150H0z" fill={t.front} />
      </svg>
    </div>
  );
}
