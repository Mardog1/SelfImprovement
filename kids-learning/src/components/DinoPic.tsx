import { DINO, DINO_NAMES } from "@/lib/dinos";

// Our own drawings of dinosaurs found in Mongolia, all looking right, in the round style of the 3D emoji.

const Eye = ({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) => (
  <><circle cx={x} cy={y} r={r * 1.5} fill="#fff" /><circle cx={x + r * 0.35} cy={y} r={r} fill="#2b2a4c" /><circle cx={x + r * 0.7} cy={y - r * 0.4} r={r * 0.35} fill="#fff" /></>
);
/** Legs and tails are thick round strokes. */
const Limb = ({ d, c, w }: { d: string; c: string; w: number }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

const ART: Record<string, React.ReactNode> = {
  // Big head, tiny two-fingered arms.
  [DINO.tarbo]: (
    <>
      <Limb d="M38 62 L32 78 L36 92 L43 92" c="#b9482f" w={9} />
      <path d="M2 44 C14 58 22 46 36 40 C44 36 48 26 54 16 C60 6 82 5 93 13 C99 18 98 26 94 29 L74 33 L93 35 C95 41 88 45 78 45 C72 46 70 52 68 60 C64 74 48 78 36 72 C20 66 8 60 2 44Z" fill="#e8694a" />
      <path d="M68 60 C64 74 48 78 36 72 C44 70 56 62 62 46 C66 48 70 52 68 60Z" fill="#ffd2a8" />
      <path d="M74 33 L94 29 L93 35Z" fill="#8d2b22" /><path d="M78 32.200l2.5 4 2.5-5zM85 30.800l2.3 4 2.3-5z" fill="#fff" />
      <path d="M14 53l3-9 5 7zM26 46l3-9 6 6zM40 34l1-9 7 4z" fill="#b9482f" />
      <Limb d="M54 66 L50 78 L54 92 L62 92" c="#e8694a" w={11} />
      <Limb d="M68 54 L75 58 L79 55" c="#b9482f" w={4.5} />
      <Eye x={70} y={18} /><circle cx="91" cy="17" r="1.5" fill="#8d2b22" />
    </>
  ),
  // Small, quick, feathered, with a sickle claw on the foot.
  [DINO.veloci]: (
    <>
      <Limb d="M44 60 L38 74 L46 90 L53 90" c="#2f7f93" w={5} />
      <path d="M2 36 C16 42 28 44 42 42 C54 40 60 34 64 26 C67 18 76 15 84 18 L98 25 C99 29 95 31 90 31 L78 33 C74 42 70 54 60 60 C50 66 38 62 30 54 C20 48 8 46 2 36Z" fill="#45b3c9" />
      <path d="M78 33 C74 42 70 54 60 60 C54 63 46 63 40 60 C54 58 64 46 70 32Z" fill="#dff5f5" />
      <path d="M2 36 L0 24 L10 34 L9 23 L19 37 L20 28 L28 42Z" fill="#ff9a4d" />
      <path d="M66 22 L60 9 L71 15 L71 5 L79 17Z" fill="#ff9a4d" />
      <path d="M58 44 L74 52 L70 55 L76 60 L68 60 L70 66 L58 60Z" fill="#ff9a4d" /><Limb d="M58 46 L72 55" c="#2f7f93" w={4} />
      <Limb d="M54 58 L50 74 L58 90 L66 90" c="#45b3c9" w={6} /><path d="M64 88 C66 80 72 80 73 85 C70 84 68 86 67 91Z" fill="#2b2a4c" />
      <Eye x={78} y={23} r={3} /><path d="M80 31 L97 27" stroke="#2f7f93" strokeWidth="1.5" />
    </>
  ),
  // Four legs, a beak and a frill, no horns.
  [DINO.proto]: (
    <>
      <Limb d="M30 66 V86" c="#b57a26" w={11} /><Limb d="M58 66 V86" c="#b57a26" w={11} />
      <path d="M2 66 C10 62 14 44 30 38 C44 33 58 38 64 48 C68 62 60 74 44 75 C28 76 16 70 2 66Z" fill="#f0b03f" />
      <path d="M22 72 C34 77 52 77 60 68 C50 70 34 70 22 72Z" fill="#fff0c4" />
      <path d="M66 58 C52 52 46 34 54 18 C62 14 74 20 78 32Z" fill="#e0703c" /><path d="M65 50 C58 44 54 34 58 24 C64 24 70 28 73 34Z" fill="#ffc88a" />
      <path d="M62 52 C60 38 70 30 80 32 C90 34 98 44 97 54 C97 60 93 64 91 62 L88 58 C82 66 66 66 62 52Z" fill="#f0b03f" />
      <path d="M89 42 C95 45 98 50 97 55 C97 60 93 64 91 62 L88 57 C86 52 86 46 89 42Z" fill="#8a6a4a" />
      <Limb d="M22 66 V88" c="#f0b03f" w={12} /><Limb d="M50 68 V88" c="#f0b03f" w={12} />
      <Eye x={76} y={43} />
    </>
  ),
  // Long neck, round belly, very long claws.
  [DINO.therizino]: (
    <>
      <Limb d="M34 70 V91 H41" c="#5b3fa8" w={10} />
      <path d="M4 60 C14 56 18 46 30 42 C44 38 54 34 58 20 C60 8 70 3 80 7 L91 12 C94 16 90 20 84 20 L74 21 C74 36 74 50 68 62 C60 80 34 82 22 72 C14 66 10 64 4 60Z" fill="#8f6fe6" />
      <path d="M72 26 C74 40 73 52 68 62 C60 80 34 82 24 73 C48 74 60 54 66 26Z" fill="#e6dcff" />
      <path d="M10 60L6 48 18 54 16 42 27 46 28 34 39 41Z" fill="#5fd0b0" /><path d="M59 18L51 10 62 11 60 2 70 7Z" fill="#5fd0b0" />
      <Limb d="M50 74 V91 H58" c="#8f6fe6" w={11} />
      <Limb d="M60 48 L76 50" c="#5b3fa8" w={7} />
      <path d="M75 46 C88 46 96 56 98 70 C92 60 84 54 75 52ZM74 49 C84 52 90 64 89 78 C85 66 80 58 73 54ZM72 51 C78 58 81 68 79 82 C76 70 74 62 70 55Z" fill="#fff3d6" stroke="#c9a46a" strokeWidth="1.2" />
      <Eye x={76} y={12} r={2.8} />
    </>
  ),
  // A sail-like hump, a duck's bill and long arms.
  [DINO.deino]: (
    <>
      <Limb d="M34 68 V91 H41" c="#2b7d57" w={11} />
      <path d="M2 56 C12 56 16 50 22 40 C28 22 42 18 50 30 C54 38 58 38 62 28 C64 14 72 9 80 12 C86 14 90 18 98 19 C100 24 96 28 88 27 L76 27 C75 40 72 54 66 64 C58 78 36 80 24 72 C14 66 8 62 2 56Z" fill="#4cb882" />
      <path d="M24 38 C29 22 42 18 50 30 C46 34 32 40 24 38Z" fill="#ff8f6b" /><path d="M31 27V37M38 23V35M45 25V32" stroke="#d8603c" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M75 32 C74 46 71 56 66 64 C58 78 36 80 26 73 C48 72 62 56 68 32Z" fill="#dcf6e6" />
      <path d="M84 15 C90 18 94 18.5 98 19 C100 24 96 28 88 27 L83 26Z" fill="#f4c25b" />
      <Limb d="M50 74 V91 H58" c="#4cb882" w={12} />
      <Limb d="M64 46 L76 54 L80 64" c="#2b7d57" w={6.5} /><path d="M77 62l-2 11 5-6 1 9 4-9 4 5-5-13z" fill="#fff3d6" />
      <Eye x={76} y={18} r={3} />
    </>
  ),
  // Low and armoured, with a club at the end of the tail.
  [DINO.saikhania]: (
    <>
      <Limb d="M32 70 V86" c="#8a5a35" w={11} /><Limb d="M62 70 V86" c="#8a5a35" w={11} />
      <Limb d="M26 62 C18 62 14 56 10 50" c="#c98a54" w={8} />
      <circle cx="9" cy="46" r="8.5" fill="#7a6a80" /><circle cx="6" cy="43" r="2.5" fill="#a79bb0" />
      <path d="M20 66 C20 44 36 34 50 34 C66 34 78 44 78 62 C78 72 66 76 50 76 C32 76 20 76 20 66Z" fill="#c98a54" />
      <path d="M20 62 C20 42 36 32 50 32 C66 32 78 42 78 58 C60 66 36 66 20 62Z" fill="#7a6a80" />
      <path d="M26 44L22 32 35 37zM39 35L39 22 49 33zM54 33L60 21 65 36zM69 40L79 31 77 48z" fill="#ffe2ad" />
      <g fill="#a79bb0"><circle cx="32" cy="52" r="4" /><circle cx="44" cy="46" r="4" /><circle cx="57" cy="47" r="4" /><circle cx="50" cy="57" r="4" /><circle cx="67" cy="54" r="4" /><circle cx="38" cy="59" r="3" /></g>
      <path d="M72 58 C74 46 88 44 94 52 C99 58 98 68 92 70 C84 73 72 70 72 58Z" fill="#c98a54" /><path d="M76 49L74 39 84 46z" fill="#7a6a80" />
      <Limb d="M24 70 V88" c="#c98a54" w={12} /><Limb d="M54 72 V88" c="#c98a54" w={12} />
      <Eye x={85} y={56} r={3} /><path d="M88 65 Q93 66 96 63" stroke="#8a5a35" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
};

export default function DinoPic({ e, size, className = "" }: { e: string; size: string | number; className?: string }) {
  return <svg viewBox="-2 0 104 100" role="img" aria-label={DINO_NAMES[e]} className={`inline-block shrink-0 select-none align-[-0.15em] ${className}`} style={{ width: size, height: size }}>{ART[e]}</svg>;
}
