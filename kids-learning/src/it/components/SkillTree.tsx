import Link from "next/link";
import { SKILLS, skillById, type SkillId } from "@/it/lib/skills";
import type { NodeState, SkillScore } from "@/it/lib/progress";

const FILL: Record<NodeState, string> = {
  mastered: "bg-it-green text-white",
  open: "bg-white",
  locked: "bg-[#e9dfc4] text-[#7a7466]",
};

const BADGE: Record<NodeState, string> = {
  mastered: "Эзэмшсэн",
  open: "Нээлттэй",
  locked: "Түгжээтэй",
};

export function SkillTree({
  states,
  scores,
  start,
}: {
  states: Record<SkillId, NodeState>;
  scores: Record<SkillId, SkillScore> | null;
  start: SkillId | null;
}) {
  return (
    <div className="it-board relative aspect-[3/5] w-full overflow-hidden rounded-2xl border-[3px] border-it-ink sm:aspect-[16/10]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {SKILLS.flatMap((s) =>
          s.requires.map((r) => {
            const from = skillById(r);
            const live = states[r] === "mastered";
            return (
              <line
                key={`${r}-${s.id}`}
                x1={from.x}
                y1={from.y}
                x2={s.x}
                y2={s.y}
                stroke="#17181c"
                strokeWidth={live ? 5 : 3}
                strokeDasharray={live ? undefined : "8 6"}
                vectorEffect="non-scaling-stroke"
              />
            );
          }),
        )}
      </svg>
      <ul>
        {SKILLS.map((s) => {
          const st = states[s.id];
          const sc = scores?.[s.id];
          return (
            <li
              key={s.id}
              className="absolute w-[30%] max-w-[190px] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              <Link
                href={`/margad/path#${s.id}`}
                className={`relative block rounded-xl border-[3px] border-it-ink px-1 py-2 text-center shadow sm:px-3-[4px_4px_0_#17181c] ${FILL[st]} ${
                  start === s.id ? "ring-4 ring-it-blue ring-offset-2 ring-offset-it-board" : ""
                }`}
              >
                {start === s.id && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-it-blue px-2 text-xs font-bold text-white">
                    Эндээс эхэл
                  </span>
                )}
                <p className="text-[11px] font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-base">
                  {st === "locked" ? "🔒 " : st === "mastered" ? "★ " : ""}
                  {s.name}
                </p>
                <p className="hidden text-xs opacity-80 sm:block">{s.exam}</p>
                <p className="mt-1 text-xs font-bold">
                  {BADGE[st]}
                  {sc ? ` · ${sc.pct}%` : ""}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
