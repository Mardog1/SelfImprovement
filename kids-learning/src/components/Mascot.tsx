// Цоохор, the site's own character: a snow-leopard cub.
export type Mood = "idle" | "happy" | "think";

export default function Mascot({ mood = "idle", size = 140, className = "" }: { mood?: Mood; size?: number; className?: string }) {
  const spots = [[62, 40, 5], [80, 32, 6], [100, 32, 5], [118, 40, 5], [48, 62, 4], [132, 62, 4]];
  return (
    <svg viewBox="0 0 180 200" width={size} height={(size * 200) / 180} className={className} aria-hidden>
      <defs>
        <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d9def0" /></linearGradient>
        <linearGradient id="deel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b8cff" /><stop offset="1" stopColor="#3a63e0" /></linearGradient>
      </defs>
      <ellipse cx="90" cy="192" rx="46" ry="7" fill="#2b2a4c" opacity=".14" />
      {/* tail */}
      <g className="wag"><path d="M122 172c26 4 40-14 34-34-3-10 8-14 11-4 9 30-12 58-46 52z" fill="url(#fur)" stroke="#aab2d1" strokeWidth="2" /><path d="M158 128c3-6 11-6 11 6l-1 6-12-2z" fill="#5a608a" /></g>
      {/* body in a blue deel with a yellow sash */}
      <path d="M58 126c-12 18-16 42-12 60 14 8 74 8 88 0 4-18 0-42-12-60z" fill="url(#deel)" />
      <path d="M48 158c26 8 58 8 84 0v11c-26 8-58 8-84 0z" fill="#ffb930" />
      <path d="M92 124c14 4 24 12 28 26" stroke="#ffd98a" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* arms */}
      {mood === "happy" ? (
        <><path d="M58 138C40 130 30 114 32 102" stroke="#4a78f0" strokeWidth="17" strokeLinecap="round" fill="none" /><circle cx="32" cy="98" r="11" fill="#fff" stroke="#aab2d1" strokeWidth="2" />
          <path d="M122 138c18-8 28-24 26-36" stroke="#4a78f0" strokeWidth="17" strokeLinecap="round" fill="none" /><circle cx="148" cy="98" r="11" fill="#fff" stroke="#aab2d1" strokeWidth="2" /></>
      ) : (
        <><path d="M56 138c-10 8-14 20-12 30" stroke="#4a78f0" strokeWidth="16" strokeLinecap="round" fill="none" /><circle cx="44" cy="172" r="10" fill="#fff" stroke="#aab2d1" strokeWidth="2" />
          {mood === "think"
            ? <><path d="M124 140c10 2 2-12-10-18" stroke="#4a78f0" strokeWidth="16" strokeLinecap="round" fill="none" /><circle cx="112" cy="119" r="10" fill="#fff" stroke="#aab2d1" strokeWidth="2" /></>
            : <><path d="M124 138c10 8 14 20 12 30" stroke="#4a78f0" strokeWidth="16" strokeLinecap="round" fill="none" /><circle cx="136" cy="172" r="10" fill="#fff" stroke="#aab2d1" strokeWidth="2" /></>}</>
      )}
      {/* head */}
      <circle cx="46" cy="32" r="17" fill="#c3cae3" /><circle cx="46" cy="33" r="9" fill="#ffb3c4" />
      <circle cx="134" cy="32" r="17" fill="#c3cae3" /><circle cx="134" cy="33" r="9" fill="#ffb3c4" />
      <path d="M90 16c42 0 62 26 62 58 0 34-28 54-62 54S28 108 28 74c0-32 20-58 62-58z" fill="url(#fur)" stroke="#aab2d1" strokeWidth="2" />
      {spots.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="none" stroke="#8b92b8" strokeWidth="3" />)}
      <ellipse cx="50" cy="92" rx="10" ry="6.5" fill="#ffb3c4" opacity=".8" /><ellipse cx="130" cy="92" rx="10" ry="6.5" fill="#ffb3c4" opacity=".8" />
      {mood === "happy" ? (
        <g stroke="#2b2a4c" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M55 76c4-9 16-9 20 0M105 76c4-9 16-9 20 0" /></g>
      ) : (
        <g className="blink"><ellipse cx="65" cy="74" rx="10" ry="12" fill="#2b2a4c" /><ellipse cx="115" cy="74" rx="10" ry="12" fill="#2b2a4c" />
          <circle cx={mood === "think" ? 69 : 68} cy={mood === "think" ? 67 : 69} r="4" fill="#fff" /><circle cx={mood === "think" ? 119 : 118} cy={mood === "think" ? 67 : 69} r="4" fill="#fff" /></g>
      )}
      <ellipse cx="90" cy="100" rx="24" ry="17" fill="#fff" />
      <path d="M82 90h16c2 0 3 2 1 4l-6 6c-2 2-4 2-6 0l-6-6c-2-2-1-4 1-4z" fill="#ff7d9c" />
      {mood === "happy"
        ? <path d="M76 103c4 16 24 16 28 0z" fill="#c23a5c" stroke="#2b2a4c" strokeWidth="3" strokeLinejoin="round" />
        : <path d="M80 105c3 5 8 5 10 0 2 5 7 5 10 0" stroke="#2b2a4c" strokeWidth="3.5" strokeLinecap="round" fill="none" />}
    </svg>
  );
}
