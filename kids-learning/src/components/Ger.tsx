/** A Mongolian ger. (The 🛖 emoji shows a grass hut, so we draw our own.) */
export const Ger = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="34" rx="52" ry="6" fill="#1f5b46" opacity=".2" />
    <path d="M-44 0h88v32h-88z" fill="#fff" /><path d="M-44 12h88v4h-88zM-44 24h88v4h-88z" fill="#e6e1f3" />
    <path d="M-50 2C-36-22-14-34 0-34S36-22 50 2z" fill="#fbf8ff" /><path d="M0-34C14-34 36-22 50 2H18z" fill="#e9e4f6" />
    <rect x="-9" y="-40" width="18" height="8" rx="3" fill="#ff8a3d" /><rect x="-12" y="4" width="24" height="28" rx="2" fill="#ff7a45" /><path d="M-8 9H8M-8 18H8" stroke="#ffd98a" strokeWidth="3" />
  </g>
);

export const GerPic = ({ size, className = "" }: { size: string | number; className?: string }) => (
  <svg viewBox="-56 -46 112 90" role="img" aria-label="гэр" className={`inline-block shrink-0 align-[-0.15em] ${className}`} style={{ width: size, height: size }}><Ger x={0} y={0} /></svg>
);
