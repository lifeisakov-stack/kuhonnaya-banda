import React from "react";
import { C, W, H, osc, rnd } from "./lib";

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.35} /></radialGradient>
    <radialGradient id="podGlow" cx="40%" cy="40%" r="70%"><stop offset="0%" stopColor="#fff6c8" /><stop offset="100%" stopColor="#f0a020" stopOpacity={0.6} /></radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.sky1} /><stop offset="100%" stopColor={C.sky2} /></linearGradient>
    <linearGradient id="space" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.space1} /><stop offset="100%" stopColor={C.space2} /></linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#050818" /><stop offset="100%" stopColor="#1d2550" /></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3aa7b8" /><stop offset="100%" stopColor="#0d3a55" /></linearGradient>
    <linearGradient id="desert" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f2b27a" /><stop offset="100%" stopColor="#f6dcb0" /></linearGradient>
    <linearGradient id="ancient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c9a27a" /><stop offset="100%" stopColor="#e9cfae" /></linearGradient>
    <linearGradient id="jungle" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b9d8b0" /><stop offset="100%" stopColor="#eef3d9" /></linearGradient>
    <linearGradient id="snowsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#aebfd2" /><stop offset="100%" stopColor="#e6edf2" /></linearGradient>
    <radialGradient id="earthShade" cx="35%" cy="35%" r="75%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.55} /></radialGradient>
    <radialGradient id="sunGlow"><stop offset="0%" stopColor="#fff8dd" stopOpacity={0.9} /><stop offset="100%" stopColor="#fff2b0" stopOpacity={0} /></radialGradient>
    <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="blur14"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.05 0" /></filter>
  </defs>
);

export const Sky: React.FC<{ id?: string }> = ({ id = "sky" }) => <rect width={W} height={H} fill={`url(#${id})`} />;

export const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={120} ry={22} fill={C.cloud2} />
    {[[-80, 0, 34], [-35, -14, 44], [15, -18, 50], [65, -6, 38], [100, 4, 26]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={C.cloud} />)}
  </g>
);
export const Clouds: React.FC<{ f: number; y?: number; n?: number }> = ({ f, y = 130, n = 6 }) => (
  <g>{[...Array(n)].map((_, k) => { const x = ((k * 360 + f * 0.25 + rnd(k) * 200) % (W + 400)) - 200; return <Cloud key={k} x={x} y={y + rnd(k + 3) * 70} s={0.6 + rnd(k + 9) * 0.5} />; })}</g>
);
export const Sun: React.FC<{ x: number; y: number; r?: number; color?: string; glow?: number }> = ({ x, y, r = 60, color = "#fff6d8", glow = 1 }) => (
  <g><circle cx={x} cy={y} r={r * 3} fill="url(#sunGlow)" opacity={glow} /><circle cx={x} cy={y} r={r} fill={color} /></g>
);
export const Stars: React.FC<{ f: number; n?: number; h?: number; seed?: number; bright?: number }> = ({ f, n = 160, h = H, seed = 1, bright = 1 }) => (
  <g>{[...Array(n)].map((_, k) => { const tw = 0.5 + 0.5 * Math.sin(f * 0.08 + k * 1.7); return <circle key={k} cx={rnd(k * 3 + seed) * W} cy={rnd(k * 7 + seed) * h} r={0.8 + rnd(k + seed * 5) * 1.8} fill="#fff" opacity={(0.35 + tw * 0.5) * bright} />; })}</g>
);
export const Ground: React.FC<{ y?: number; color?: string; color2?: string; cracks?: boolean }> = ({ y = 860, color = C.dirt, color2 = C.dirt2, cracks }) => (
  <g><rect x={0} y={y} width={W} height={H - y} fill={color} /><rect x={0} y={y} width={W} height={10} fill={color2} opacity={0.6} />
    {cracks && [...Array(14)].map((_, k) => <path key={k} d={`M${rnd(k) * W} ${y + 40 + rnd(k + 1) * 150} l20 8 l12 -6 l18 10`} stroke={color2} strokeWidth={3} fill="none" />)}
  </g>
);
export const Hills: React.FC<{ y: number; color: string; amp?: number; seed?: number }> = ({ y, color, amp = 60, seed = 0 }) => {
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W; x += 120) d += ` Q${x + 60} ${y - amp * (0.4 + rnd(x + seed))} ${x + 120} ${y - amp * 0.3 * rnd(x + seed + 5)}`;
  return <path d={d + ` L${W} ${H} Z`} fill={color} />;
};
export const Mountains: React.FC<{ y: number; color: string; snow?: boolean; seed?: number; h?: number }> = ({ y, color, snow, seed = 0, h = 260 }) => (
  <g>{[...Array(9)].map((_, k) => { const x = k * 250 - 100 + rnd(k + seed) * 80, hh = h * (0.6 + rnd(k + seed + 2) * 0.6), w = 220 + rnd(k) * 120; return (<g key={k}>
    <path d={`M${x - w} ${y} L${x} ${y - hh} L${x + w} ${y} Z`} fill={color} />
    {snow && <path d={`M${x - w * 0.28} ${y - hh * 0.72} L${x} ${y - hh} L${x + w * 0.28} ${y - hh * 0.72} L${x + 20} ${y - hh * 0.66} L${x - 18} ${y - hh * 0.74} Z`} fill="#f4f7fa" />}
  </g>); })}</g>
);
export const Tree: React.FC<{ x: number; y: number; s?: number; c?: string; f?: number }> = ({ x, y, s = 1, c = "#6fb24a", f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${osc(f, 120, 1.2, x)})`}>
    <rect x={-6} y={-150} width={12} height={150} fill="#6b4a32" />
    <circle cx={0} cy={-170} r={60} fill={c} /><circle cx={-30} cy={-150} r={36} fill={c} opacity={0.9} />
  </g>
);
export const Pine: React.FC<{ x: number; y: number; s?: number; c?: string; snow?: boolean }> = ({ x, y, s = 1, c = "#3f6b4a", snow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-40} width={16} height={40} fill="#5a3e2a" />
    {[0, 1, 2].map((k) => <path key={k} d={`M${-70 + k * 14} ${-30 - k * 60} L0 ${-130 - k * 60} L${70 - k * 14} ${-30 - k * 60} Z`} fill={c} />)}
    {snow && [0, 1, 2].map((k) => <path key={k} d={`M${-30 + k * 6} ${-95 - k * 60} L0 ${-130 - k * 60} L${30 - k * 6} ${-95 - k * 60} Z`} fill="#f2f6f8" />)}
  </g>
);
export const Fern: React.FC<{ x: number; y: number; s?: number; c?: string; f: number }> = ({ x, y, s = 1, c = "#3f8a3a", f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -30, 0, 30, 60].map((a, k) => <g key={k} transform={`rotate(${a + osc(f, 90, 3, k * 10)})`}>
      <path d="M0 0 Q20 -120 0 -240" stroke={c} strokeWidth={8} fill="none" />
      {[...Array(9)].map((_, j) => <ellipse key={j} cx={(j % 2 ? 18 : -18) + (j % 2 ? 1 : -1) * 4} cy={-30 - j * 23} rx={26 - j * 2} ry={8} fill={c} transform={`rotate(${j % 2 ? -25 : 25} ${(j % 2 ? 18 : -18)} ${-30 - j * 23})`} />)}
    </g>)}
  </g>
);
export const Palm: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 Q20 -150 -10 -300" stroke="#7a5a3a" strokeWidth={22} fill="none" />
    {[-150, -110, -60, -20, 30].map((a, k) => <path key={k} d="M0 0 Q60 -40 140 10" stroke="#4f9a4a" strokeWidth={22} strokeLinecap="round" fill="none" transform={`translate(-10 -300) rotate(${a + osc(f, 80, 4, k * 9)})`} />)}
  </g>
);

/** Round Earth with drifting continents (simplified). variant: today | bare | pangaea */
export const Earth: React.FC<{ x: number; y: number; r: number; f: number; variant?: "today" | "bare" | "red" }> = ({ x, y, r, f, variant = "today" }) => {
  const sea = variant === "bare" ? "#5d6f86" : variant === "red" ? "#a3664a" : C.ocean;
  const land = variant === "bare" ? "#9b8a72" : variant === "red" ? "#7a4e3a" : C.land;
  const off = (f * 0.6) % 800;
  const blobs = (dx: number) => (<g transform={`translate(${dx} 0)`}>
    <path d="M-120 -140 Q-60 -170 -20 -120 Q10 -60 -30 -10 Q-10 60 -60 120 Q-100 90 -110 20 Q-160 -20 -150 -80 Z" fill={land} />
    <path d="M40 -170 Q140 -190 220 -140 Q260 -80 200 -40 Q150 -50 120 -10 Q60 -60 30 -110 Z" fill={land} />
    <path d="M150 40 Q200 30 220 80 Q190 110 150 90 Z" fill={land} />
    <path d="M-330 -150 Q-260 -180 -220 -120 Q-240 -60 -290 -40 Q-260 20 -270 90 Q-300 120 -320 60 Q-340 -20 -360 -80 Z" fill={land} />
  </g>);
  return (<g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.12} fill="#7fc0ff" opacity={0.12} /><circle r={r * 1.05} fill="#7fc0ff" opacity={0.15} />
    <clipPath id={`ec${Math.round(r)}`}><circle r={r} /></clipPath>
    <circle r={r} fill={sea} />
    <g clipPath={`url(#ec${Math.round(r)})`}><g transform={`scale(${r / 220})`}>{blobs(-off)}{blobs(800 - off)}{blobs(-800 - off)}</g>
      {variant === "today" && <g opacity={0.5}>{[0, 1, 2].map((k) => <ellipse key={k} cx={((k * 160 - f * 0.9) % (r * 3)) + r} cy={-r * 0.4 + k * r * 0.4} rx={r * 0.35} ry={r * 0.05} fill="#fff" />)}</g>}
    </g>
    <circle r={r} fill="url(#earthShade)" />
  </g>);
};

/** Brick room with shelves of colorful jars and a night window (start/end). */
export const Room: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={W} height={H} fill="#8a4f3c" />
    {[...Array(20)].map((_, row) => [...Array(14)].map((__, c) => <rect key={row * 20 + c} x={c * 150 - (row % 2) * 75} y={row * 50} width={146} height={46} fill={rnd(row * 31 + c) > 0.5 ? "#91573f" : "#83493a"} />))}
    <rect width={W} height={H} fill="#2a120a" opacity={0.25} />
    <ellipse cx={960} cy={0} rx={700} ry={500} fill="#ffd9a0" opacity={0.18} />
    {[260, 440].map((sy, k) => <g key={k}><rect x={170} y={sy} width={620} height={16} fill="#5b3a26" />
      {[...Array(9)].map((_, j) => { const h = 50 + rnd(j + k * 9) * 40, cols = ["#e9c46a", "#f4a261", "#8ecae6", "#90be6d", "#e76f51", "#c5a3ff", "#ffd166"]; return <rect key={j} x={190 + j * 66} y={sy - h} width={44} height={h} rx={8} fill={cols[(j + k * 3) % cols.length]} opacity={0.9} />; })}
    </g>)}
    <g transform="translate(1340 160)">
      <rect width={380} height={300} rx={10} fill="#1a2148" stroke="#5b3a26" strokeWidth={18} />
      <Stars f={f} n={30} h={280} seed={4} />
      <circle cx={270} cy={90} r={46} fill="#f3f0dc" />
      <line x1={190} y1={0} x2={190} y2={300} stroke="#5b3a26" strokeWidth={10} /><line x1={0} y1={150} x2={380} y2={150} stroke="#5b3a26" strokeWidth={10} />
    </g>
    <path d="M940 0 L940 70" stroke="#222" strokeWidth={4} /><path d="M900 70 L980 70 L1000 100 L880 100 Z" fill="#3b3b3b" /><ellipse cx={940} cy={104} rx={30} ry={8} fill="#ffe7a8" />
    <rect x={0} y={880} width={W} height={200} fill="#4a2c1e" /><rect x={0} y={880} width={W} height={12} fill="#3a2016" />
  </g>
);

/** Inside the machine: teal riveted wall, brass portholes, lamps, big window, dial and lever. */
export const Cockpit: React.FC<{ f: number; mode: "day" | "fast" | "blur" | "last" | "dark"; lever?: number; children?: React.ReactNode }> = ({ f, mode, lever = 0, children }) => {
  const sunA = mode === "fast" ? -f * 0.12 : mode === "day" ? 0.5 : 0;
  const skyCol = mode === "blur" ? "#9aa3ad" : mode === "last" ? "#c9a27a" : mode === "dark" ? "#1b2140" : mode === "fast" ? (Math.cos(f * 0.12) > 0 ? "#86b8dc" : "#1b2752") : "#86b8dc";
  return (<g>
    <rect width={W} height={H} fill={C.teal2} />
    {[...Array(12)].map((_, k) => <rect key={k} x={k * 170} y={0} width={4} height={H} fill="#174a50" />)}
    {[...Array(12)].map((_, k) => [...Array(7)].map((__, j) => <circle key={k * 7 + j} cx={k * 170 + 20} cy={60 + j * 150} r={5} fill="#3f8a90" />))}
    {[[300, 300], [1620, 300]].map(([px, py], k) => <g key={k}><circle cx={px} cy={py} r={110} fill={C.brass} stroke={C.brass2} strokeWidth={10} /><circle cx={px} cy={py} r={80} fill={skyCol} /><circle cx={px - 25} cy={py - 25} r={20} fill="#fff" opacity={0.25} /></g>)}
    {[[140, 560], [1780, 560]].map(([lx, ly], k) => <g key={k}><rect x={lx - 34} y={ly - 70} width={68} height={130} rx={30} fill={C.brass2} /><rect x={lx - 24} y={ly - 58} width={48} height={106} rx={22} fill="#ffcf6a" /><ellipse cx={lx} cy={ly} rx={90} ry={110} fill="#ffcf6a" opacity={0.1 + 0.03 * Math.sin(f * 0.2)} /></g>)}
    <circle cx={960} cy={330} r={290} fill={C.brass} stroke={C.brass2} strokeWidth={14} />
    <clipPath id="win"><circle cx={960} cy={330} r={250} /></clipPath>
    <g clipPath="url(#win)">
      <rect x={600} y={60} width={720} height={560} fill={skyCol} />
      {mode === "fast" && <Sun x={960 + Math.cos(sunA) * 300} y={420 - Math.sin(sunA) * 260} r={40} />}
      {mode === "fast" && Math.cos(f * 0.12) <= 0 && <Stars f={f} n={40} seed={9} />}
      {mode === "blur" && [...Array(30)].map((_, k) => <line key={k} x1={960} y1={330} x2={960 + Math.cos(k) * 400} y2={330 + Math.sin(k) * 400} stroke="#fff" strokeOpacity={0.15 + 0.15 * Math.sin(f * 0.5 + k)} strokeWidth={6} />)}
      {mode === "day" && <><Sun x={1060} y={220} r={40} /><rect x={600} y={460} width={720} height={200} fill="#6d8f4a" /></>}
      {mode === "fast" && <rect x={600} y={480} width={720} height={200} fill={Math.cos(f * 0.12) > 0 ? "#5f7f43" : "#24331f"} />}
      {mode === "last" && <rect x={600} y={480} width={720} height={200} fill="#8f6b4f" />}
      {children}
    </g>
    <circle cx={960} cy={330} r={250} fill="none" stroke={C.brass2} strokeWidth={8} />
    {/* console */}
    <path d="M200 1080 L300 720 L1620 720 L1720 1080 Z" fill={C.brass} stroke={C.brass2} strokeWidth={8} />
    <path d="M300 720 L1620 720 L1600 780 L320 780 Z" fill={C.brass3} opacity={0.5} />
    <rect x={430} y={800} width={260} height={170} rx={16} fill="#1e3d40" stroke={C.brass2} strokeWidth={8} />
    {[...Array(5)].map((_, k) => <rect key={k} x={455} y={830 + k * 26} width={60 + ((f * 3 + k * 40) % 150)} height={10} fill="#5fe0a0" opacity={0.7} />)}
    <circle cx={960} cy={900} r={120} fill="#f2ead2" stroke={C.brass2} strokeWidth={12} />
    {[...Array(12)].map((_, k) => <line key={k} x1={960 + Math.cos(k * 0.52) * 96} y1={900 + Math.sin(k * 0.52) * 96} x2={960 + Math.cos(k * 0.52) * 110} y2={900 + Math.sin(k * 0.52) * 110} stroke="#333" strokeWidth={4} />)}
    <line x1={960} y1={900} x2={960 + Math.cos(mode === "fast" || mode === "blur" ? f * 0.5 : -1.2) * 90} y2={900 + Math.sin(mode === "fast" || mode === "blur" ? f * 0.5 : -1.2) * 90} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
    <circle cx={960} cy={900} r={12} fill="#333" />
    {[1240, 1310, 1380].map((bx, k) => <circle key={k} cx={bx} cy={850} r={18} fill={["#e85d4a", "#f4c84a", "#62d07a"][k]} opacity={0.7 + 0.3 * Math.sin(f * 0.3 + k)} />)}
    <g transform={`translate(1480 820) rotate(${-30 + lever * 60})`}><rect x={-10} y={-200} width={20} height={200} rx={8} fill="#555" /><circle cx={0} cy={-210} r={34} fill={C.red} /><circle cx={-10} cy={-220} r={10} fill="#fff" opacity={0.4} /></g>
  </g>);
};
