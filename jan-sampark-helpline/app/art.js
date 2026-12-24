// Jharkhand nature artwork: hills, sal trees and leaves, Dalma elephants, birds. All original SVG.
const ELEPHANT =
  "M20 34C24 18 44 10 62 13C72 14 77 19 82 18C88 9 108 12 108 32C108 40 106 46 106 54C106 62 108 68 112 70C114 71 113 74 110 74C102 73 100 64 100 56L98 50L97 74H88V58L86 74H78L77 58C66 61 56 61 47 58L46 74H38L37 57L35 74H27L26 54C22 50 20 46 20 40Z";

export function Elephant({ x = 0, y = 0, s = 1, flip = false, fill = "#1b3a20" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={ELEPHANT} fill={fill} />
      <path d="M21 38C16 44 15 50 16 56" stroke={fill} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M84 20C76 25 76 40 85 46C91 43 93 30 89 22Z" fill="#fff" fillOpacity=".12" />
      <path d="M100 50C102 56 106 58 110 56" stroke="#f6ead2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

function SalTree({ x, y, s = 1, fill }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <rect x="-2" y="-6" width="4" height="26" />
      <ellipse cx="0" cy="-22" rx="14" ry="20" />
      <ellipse cx="-9" cy="-10" rx="9" ry="10" />
      <ellipse cx="9" cy="-12" rx="9" ry="11" />
    </g>
  );
}

function Birds({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="#3b2a1a" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".55">
      <path d="M0 0q6-6 12 0q6-6 12 0" /><path d="M34 -14q5-5 10 0q5-5 10 0" /><path d="M20 -26q4-4 8 0q4-4 8 0" />
    </g>
  );
}

/** Wide landscape for the bottom of the hero: three hill layers, sal forest, an elephant family, birds. */
export function Landscape({ elephants = true, className = "landscape" }) {
  return (
    <svg className={className} viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Birds x={1040} y={60} />
      <Birds x={300} y={90} />
      <path d="M0 150C160 90 300 110 420 140C560 80 700 70 860 130C1000 90 1160 80 1300 120C1360 110 1400 112 1440 118V260H0Z" fill="#6e9b54" opacity=".75" />
      <path d="M0 190C180 150 340 160 520 185C700 140 900 140 1080 180C1220 155 1340 158 1440 170V260H0Z" fill="#3f7d3a" />
      {[60, 110, 170, 1230, 1290, 1350, 1400].map((x, i) => <SalTree key={x} x={x} y={175 - (i % 2) * 6} s={1.1 + (i % 3) * 0.15} fill="#2c5e2e" />)}
      <path d="M0 222C240 200 480 214 720 220C960 204 1200 206 1440 214V260H0Z" fill="#1f4d2b" />
      {elephants && (
        <>
          <Elephant x={880} y={150} s={0.9} />
          <Elephant x={985} y={170} s={0.55} />
          <Elephant x={1060} y={160} s={0.72} />
        </>
      )}
      {[520, 600, 690].map((x) => <SalTree key={x} x={x} y={205} s={0.9} fill="#173d22" />)}
    </svg>
  );
}

/** One sal leaf, used as a corner ornament. */
export function SalLeaf({ className = "sal-leaf", rotate = 0 }) {
  return (
    <svg className={className} viewBox="0 0 100 60" aria-hidden="true" style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M4 30C24 4 64 0 96 30C64 60 24 56 4 30Z" fill="#5a9a46" />
      <path d="M4 30H92M30 30l14-12M30 30l14 12M54 30l14-12M54 30l14 12" stroke="#2f6b33" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 48 }) {
  return <img src="/logo.svg" width={size} height={size} alt="" className="logo" />;
}
