/** Pictures a child can have. Children who can't read yet find themselves by this picture. */
export const AVATARS = ["🐻", "🐰", "🦊", "🐼", "🐯", "🦁", "🐸", "🦄"];

/** Each child on a device gets an own colour, so two children in the same grade don't look alike. */
const COLORS = [
  "bg-gradient-to-b from-[#ffc65c] to-[#ff9a1f] shadow-[0_9px_0_#cf7400]",
  "bg-gradient-to-b from-[#a18bff] to-[#6a48f2] shadow-[0_9px_0_#4a2cc4]",
  "bg-gradient-to-b from-[#6fe0ac] to-[#27b877] shadow-[0_9px_0_#178553]",
  "bg-gradient-to-b from-[#ff9bb0] to-[#f7527a] shadow-[0_9px_0_#c42e55]",
];
export const kidColor = (i: number) => COLORS[i % COLORS.length];
