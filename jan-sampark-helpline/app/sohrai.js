// Original Sohrai / Khovar-style wall-art motifs (Hazaribagh tradition), drawn as SVG.
// Earth colours on a transparent ground so they can sit faintly behind content.
const C = { clay: "#7a2e0e", ochre: "#d9902f", ink: "#2b2117", cream: "#fbf6ec" };

function Deer({ x, y, s = 1, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* antlers */}
      <path d="M58 -46 L52 -70 M52 -70 L44 -80 M52 -70 L58 -84 M58 -46 L66 -68 M66 -68 L62 -82 M66 -68 L76 -78" stroke={C.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* legs */}
      <path d="M-30 10 L-36 52 M-16 12 L-12 52 M24 12 L20 52 M38 10 L44 52" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      {/* body, neck, head */}
      <path d="M-46 -8 C-44 -26 -20 -30 10 -28 C30 -27 40 -30 48 -40 L54 -50 C60 -56 72 -52 74 -44 L80 -38 C76 -34 70 -34 66 -36 C60 -26 54 -14 46 0 C38 16 -30 18 -42 8 Z" fill={C.ochre} stroke={C.ink} strokeWidth="3" />
      {/* tail */}
      <path d="M-46 -8 C-56 -12 -58 -2 -52 4" stroke={C.ink} strokeWidth="3" fill="none" />
      {/* dot and stripe filling */}
      {[-30, -14, 2, 18, 32].map((cx, i) => <circle key={cx} cx={cx} cy={-10 + (i % 2) * 8} r="4" fill={C.cream} stroke={C.ink} strokeWidth="1.5" />)}
      <path d="M-36 4 C-10 10 20 10 40 -4" stroke={C.clay} strokeWidth="3" fill="none" strokeDasharray="2 5" strokeLinecap="round" />
      <circle cx="66" cy="-44" r="2.5" fill={C.ink} />
    </g>
  );
}

function Tree({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.clay} strokeWidth="3" strokeLinecap="round" fill="none">
      <path d="M0 60 V-60" />
      {[-44, -24, -4, 16, 36].map((yy, i) => (
        <g key={yy}>
          <path d={`M0 ${yy} C-12 ${yy - 8} -22 ${yy - 10} -30 ${yy - 22 + i}`} />
          <path d={`M0 ${yy} C12 ${yy - 8} 22 ${yy - 10} 30 ${yy - 22 + i}`} />
          <ellipse cx={-30} cy={yy - 24 + i} rx="5" ry="8" fill={C.ochre} stroke={C.ink} strokeWidth="1.5" />
          <ellipse cx={30} cy={yy - 24 + i} rx="5" ry="8" fill={C.ochre} stroke={C.ink} strokeWidth="1.5" />
        </g>
      ))}
      <circle cx="0" cy="-66" r="6" fill={C.clay} stroke="none" />
    </g>
  );
}

function Bird({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18 0 C-10 -14 10 -14 16 -4 L26 -8 L20 2 C14 12 -8 12 -18 0 Z" fill={C.clay} stroke={C.ink} strokeWidth="2" />
      <path d="M-18 0 L-30 -8 L-28 6 Z" fill={C.ochre} stroke={C.ink} strokeWidth="2" />
      <circle cx="14" cy="-4" r="1.8" fill={C.cream} />
      <path d="M-2 10 L-4 18 M6 10 L6 18" stroke={C.ink} strokeWidth="2" />
    </g>
  );
}

function Flower({ x, y, r = 16 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.7} rx={r * 0.28} ry={r * 0.55} transform={`rotate(${a})`} fill={a % 90 ? C.ochre : C.clay} stroke={C.ink} strokeWidth="1.5" />
      ))}
      <circle r={r * 0.3} fill={C.cream} stroke={C.ink} strokeWidth="1.5" />
    </g>
  );
}

const ZIGZAG = Array.from({ length: 30 }, (_, i) => `${i ? "L" : "M"}${i * 20} ${i % 2 ? 0 : 10}`).join(" ");

/** A full wall panel: border, deer pair, trees of life, birds, flowers, river band. */
export function SohraiPanel({ className = "sohrai-panel" }) {
  return (
    <svg className={className} viewBox="0 0 580 320" aria-hidden="true">
      <g transform="translate(0 6)"><path d={ZIGZAG} stroke={C.clay} strokeWidth="3" fill="none" /></g>
      <g transform="translate(0 304)"><path d={ZIGZAG} stroke={C.clay} strokeWidth="3" fill="none" /></g>
      <Tree x={60} y={170} s={1.1} />
      <Tree x={520} y={170} s={1.1} />
      <Deer x={170} y={200} s={1.15} />
      <Deer x={410} y={200} s={1.15} flip />
      <Bird x={290} y={70} s={1.2} />
      <Bird x={150} y={70} />
      <Bird x={430} y={70} />
      <Flower x={290} y={160} r={18} />
      <Flower x={130} y={260} r={12} />
      <Flower x={450} y={260} r={12} />
      <path d="M20 284 C60 270 100 298 140 284 S220 270 260 284 S340 298 380 284 S460 270 500 284 S560 298 580 284" stroke={C.ink} strokeWidth="3" fill="none" />
      <path d="M20 292 C60 278 100 306 140 292 S220 278 260 292 S340 306 380 292 S460 278 500 292 S560 306 580 292" stroke={C.ochre} strokeWidth="3" fill="none" />
    </svg>
  );
}

/** A thin repeating frieze used between sections. */
export function SohraiFrieze({ className = "sohrai-frieze" }) {
  return (
    <svg className={className} viewBox="0 0 1200 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${i * 300} 0)`}>
          <Tree x={30} y={52} s={0.55} />
          <Deer x={120} y={58} s={0.55} />
          <Flower x={200} y={44} r={11} />
          <Bird x={255} y={52} s={0.8} />
        </g>
      ))}
    </svg>
  );
}
