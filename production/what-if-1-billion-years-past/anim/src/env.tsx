import React from "react";
import { C, W, H, osc, rnd } from "./lib";
import { FxDefs } from "./fx";

export const Defs: React.FC = () => (
  <defs>
    <FxDefs />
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
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0" /></filter>
  </defs>
);

export const Sky: React.FC<{ id?: string }> = ({ id = "sky" }) => <rect width={W} height={H} fill={`url(#${id})`} />;

export const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const bumps: [number, number, number][] = [[-120, 6, 26], [-90, -10, 34], [-50, -22, 40], [-6, -28, 44], [40, -20, 38], [80, -10, 32], [112, 4, 24]];
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <g opacity={0.5} transform="translate(0 6)">{bumps.map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r + 3} fill="#c7d3dc" />)}<rect x={-130} y={0} width={260} height={30} rx={15} fill="#c7d3dc" /></g>
    {bumps.map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={C.cloud} />)}
    <rect x={-130} y={-4} width={260} height={30} rx={15} fill={C.cloud} />
    <path d="M-128 20 Q0 34 128 20" stroke="#dfe6ec" strokeWidth={8} fill="none" />
    {bumps.slice(1, 6).map(([cx, cy, r], k) => <path key={k} d={`M${cx - r * 0.6} ${cy + r * 0.2} Q${cx} ${cy - r * 0.15} ${cx + r * 0.6} ${cy + r * 0.2}`} stroke="#e8eef2" strokeWidth={3} fill="none" />)}
  </g>);
};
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
    <path d={`M${x - w} ${y} L${x} ${y - hh} L${x + w} ${y} Z`} fill={color} /><path d={`M${x} ${y - hh} L${x + w} ${y} L${x + w * 0.15} ${y} Z`} fill="#000" opacity={0.14} /><path d={`M${x} ${y - hh} L${x - w * 0.35} ${y - hh * 0.45} L${x - w * 0.1} ${y - hh * 0.55} Z`} fill="#fff" opacity={0.1} />
    {snow && <path d={`M${x - w * 0.28} ${y - hh * 0.72} L${x} ${y - hh} L${x + w * 0.28} ${y - hh * 0.72} L${x + 20} ${y - hh * 0.66} L${x - 18} ${y - hh * 0.74} Z`} fill="#f4f7fa" />}
  </g>); })}</g>
);
export const Tree: React.FC<{ x: number; y: number; s?: number; c?: string; f?: number }> = ({ x, y, s = 1, c = "#6fb24a", f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${osc(f, 120, 1.2, x)})`}>
    <rect x={-6} y={-150} width={12} height={150} fill="#6b4a32" />
    <circle cx={6} cy={-160} r={62} fill="#000" opacity={0.12} />
    <circle cx={0} cy={-170} r={60} fill={c} /><circle cx={-38} cy={-150} r={38} fill={c} /><circle cx={36} cy={-146} r={34} fill={c} />
    <circle cx={-14} cy={-196} r={30} fill="#fff" opacity={0.12} /><circle cx={24} cy={-140} r={26} fill="#000" opacity={0.1} />
  </g>
);
export const Pine: React.FC<{ x: number; y: number; s?: number; c?: string; snow?: boolean }> = ({ x, y, s = 1, c = "#3f6b4a", snow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-40} width={16} height={40} fill="#5a3e2a" />
    {[0, 1, 2].map((k) => <g key={k}><path d={`M${-70 + k * 14} ${-30 - k * 60} L0 ${-130 - k * 60} L${70 - k * 14} ${-30 - k * 60} Z`} fill={c} /><path d={`M0 ${-130 - k * 60} L${70 - k * 14} ${-30 - k * 60} L${10} ${-30 - k * 60} Z`} fill="#000" opacity={0.15} /></g>)}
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
  const blobs = (dx: number) => (<g transform={`translate(${dx} 0)`} fill={land} stroke={variant === "today" ? C.land2 : "none"} strokeWidth={3} strokeLinejoin="round">
    <path d="M-60 -60 L-20 -80 L30 -78 L60 -60 L90 -66 L110 -40 L120 -10 L150 0 L130 30 L100 60 L80 100 L60 150 L30 180 L10 170 L0 130 L-10 90 L-30 50 L-60 20 L-90 0 L-100 -30 Z" />
    <path d="M-40 -100 L-10 -120 L0 -140 L30 -150 L40 -130 L80 -160 L120 -150 L130 -112 L100 -96 L60 -92 L50 -100 L30 -86 L0 -92 L-30 -88 Z" />
    <path d="M-48 -150 L-30 -170 L-20 -150 L-34 -132 Z" />
    <path d="M95 -62 L140 -52 L172 -22 L150 0 L125 -12 L110 -40 Z" />
    <path d="M130 -150 L230 -170 L280 -110 L262 -50 L222 -24 L196 -50 L168 -62 L140 -60 L132 -110 Z" />
    <ellipse cx={142} cy={110} rx={10} ry={26} transform="rotate(20 142 110)" />
    <path d="M-262 -10 L-204 -24 L-168 16 L-176 50 L-196 90 L-214 150 L-232 120 L-244 60 Z" />
    <path d="M-340 -160 L-250 -176 L-200 -140 L-214 -96 L-246 -64 L-262 -30 L-284 -50 L-300 -90 L-330 -110 Z" />
    <path d="M-220 -200 L-170 -210 L-150 -180 L-190 -170 Z" />
    {variant === "today" && <><path d="M-20 -40 L40 -50 L70 -20 L40 0 L0 -10 Z" fill="#c9b06a" stroke="none" opacity={0.7} /><path d="M100 -40 L140 -36 L150 -14 L120 -16 Z" fill="#c9b06a" stroke="none" opacity={0.7} /></>}
  </g>);
  return (<g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.12} fill="#7fc0ff" opacity={0.12} /><circle r={r * 1.05} fill="#7fc0ff" opacity={0.15} />
    <clipPath id={`ec${Math.round(r)}`}><circle r={r} /></clipPath>
    <circle r={r} fill={sea} />
    <g clipPath={`url(#ec${Math.round(r)})`}><g transform={`scale(${r / 220})`}>{blobs(-off)}{blobs(800 - off)}{blobs(-800 - off)}</g>
      {variant === "today" && <g opacity={0.55}>{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${((k * 210 - f * 0.9) % (r * 3.2)) + r * 1.2} ${-r * 0.6 + k * r * 0.3} q${-r * 0.2} ${-r * 0.06} ${-r * 0.42} 0 q${r * 0.2} ${r * 0.04} ${r * 0.3} ${r * 0.05}`} stroke="#fff" strokeWidth={r * 0.035} fill="none" strokeLinecap="round" />)}</g>}
    </g>
    <circle r={r} fill="url(#earthShade)" />
  </g>);
};

/** Brick room (reference style): dark mortar, varied bricks, two shelves of pastel jars, night window with moon, hanging lamp. */
export const Room: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={W} height={H} fill="#4a2a22" />
    {[...Array(26)].map((_, row) => [...Array(17)].map((__, c) => { const v = rnd(row * 31 + c); return <rect key={row * 20 + c} x={c * 124 - (row % 2) * 62 + 2} y={row * 42 + 2} width={120} height={38} rx={3} fill={v > 0.66 ? "#7c4636" : v > 0.33 ? "#723f31" : "#6a392c"} />; }))}
    {[...Array(60)].map((_, k) => <rect key={k} x={rnd(k * 3) * W} y={rnd(k * 5) * 880} width={20 + rnd(k) * 40} height={3} fill="#000" opacity={0.08} />)}
    <rect width={W} height={H} fill="#1a0a06" opacity={0.28} />
    <ellipse cx={960} cy={60} rx={760} ry={520} fill="#ffcf8a" opacity={0.16} />
    {[300, 470].map((sy, k) => <g key={k}><rect x={0} y={sy} width={760} height={18} fill="#4a2c1c" /><rect x={0} y={sy + 18} width={760} height={6} fill="#000" opacity={0.25} />
      {[...Array(10)].map((_, j) => { const h = 56 + rnd(j + k * 9) * 36, cols = ["#e9c46a", "#e8a0a8", "#8ecae6", "#9cd3b0", "#c5a3ff", "#f4b183", "#7fc8c0"]; const col = cols[(j + k * 3) % cols.length]; return <g key={j}><rect x={40 + j * 70} y={sy - h} width={48} height={h} rx={6} fill={col} /><rect x={40 + j * 70} y={sy - h} width={48} height={10} rx={4} fill="#000" opacity={0.15} /><rect x={46 + j * 70} y={sy - h + 14} width={8} height={h - 22} rx={4} fill="#fff" opacity={0.25} /></g>; })}
    </g>)}
    <g transform="translate(1330 70)">
      <rect x={-20} y={-20} width={460} height={380} fill="#3a2418" />
      <rect width={420} height={340} fill="#2c2f6a" />
      <rect width={420} height={340} fill="url(#night)" opacity={0.6} />
      <Stars f={f} n={40} h={330} seed={4} />
      <circle cx={300} cy={100} r={48} fill="#f3f0dc" /><circle cx={300} cy={100} r={90} fill="#fff" opacity={0.08} />
      <path d="M330 140 Q350 230 300 320" stroke="#cfd6ff" strokeWidth={3} fill="none" opacity={0.4} />
      <line x1={210} y1={0} x2={210} y2={340} stroke="#3a2418" strokeWidth={14} /><line x1={0} y1={170} x2={420} y2={170} stroke="#3a2418" strokeWidth={14} />
      <rect x={-30} y={340} width={480} height={22} fill="#4a2c1c" />
    </g>
    <line x1={980} y1={0} x2={980} y2={30} stroke="#222" strokeWidth={4} />
    <path d="M940 30 L1020 30 L1046 62 L914 62 Z" fill="#4b6b4f" /><ellipse cx={980} cy={64} rx={40} ry={8} fill="#ffe7a8" />
    <path d="M920 64 L860 400 L1100 400 L1040 64 Z" fill="#ffe7a8" opacity={0.05} />
    <rect x={0} y={880} width={W} height={200} fill="#3a2016" /><rect x={0} y={880} width={W} height={10} fill="#2a140c" />
    {[...Array(12)].map((_, k) => <line key={k} x1={k * 170} y1={890} x2={k * 170 - 60} y2={1080} stroke="#000" strokeOpacity={0.15} strokeWidth={3} />)}
  </g>
);

const O = "#16110a";
const Lamp: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={110} ry={130} fill="#ffcf6a" opacity={0.08 + 0.02 * Math.sin(f * 0.2)} />
    <rect x={-44} y={-82} width={88} height={164} rx={40} fill={C.brass2} stroke={O} strokeWidth={5} />
    <rect x={-32} y={-68} width={64} height={136} rx={30} fill="#ffd36a" />
    <rect x={-32} y={-68} width={64} height={136} rx={30} fill="url(#podGlow)" opacity={0.7} />
    {[-40, -14, 14, 40].map((yy, k) => <line key={k} x1={-32} y1={yy} x2={32} y2={yy} stroke={C.brass2} strokeWidth={6} />)}
    <line x1={0} y1={-68} x2={0} y2={68} stroke={C.brass2} strokeWidth={6} />
    <rect x={-50} y={-92} width={100} height={18} rx={6} fill={C.brass} stroke={O} strokeWidth={4} /><rect x={-50} y={74} width={100} height={18} rx={6} fill={C.brass} stroke={O} strokeWidth={4} />
  </g>
);
const Pipe: React.FC<{ d: string; w?: number }> = ({ d, w = 26 }) => (<g><path d={d} stroke={O} strokeWidth={w + 8} fill="none" strokeLinecap="round" /><path d={d} stroke={C.brass} strokeWidth={w} fill="none" strokeLinecap="round" /><path d={d} stroke={C.brass3} strokeWidth={w * 0.25} fill="none" strokeLinecap="round" opacity={0.6} transform={`translate(${-w * 0.2} ${-w * 0.2})`} /></g>);

/** Inside the machine (reference style, outlined): teal riveted plates, brass pipes, caged lamps, big porthole, console with screen, dial, buttons, lever. */
export const Cockpit: React.FC<{ f: number; mode: "day" | "fast" | "blur" | "last" | "dark"; lever?: number; children?: React.ReactNode }> = ({ f, mode, lever = 0, children }) => {
  const sunA = mode === "fast" ? -f * 0.12 : 0;
  const isDay = mode === "fast" ? Math.cos(f * 0.12) > 0 : true;
  const skyCol = mode === "blur" ? "#9aa3ad" : mode === "last" ? "#c9a27a" : mode === "dark" ? "#1b2140" : isDay ? "#7fb2d8" : "#1b2752";
  return (<g>
    <rect width={W} height={H} fill="#2c6e74" />
    {[...Array(7)].map((_, r) => [...Array(8)].map((__, c) => { const x = c * 250 - (r % 2) * 125, y = r * 170; return (<g key={r * 9 + c}>
      <rect x={x + 4} y={y + 4} width={242} height={162} rx={10} fill={rnd(r * 9 + c) > 0.5 ? "#2f767c" : "#2a6a70"} stroke="#173f43" strokeWidth={4} />
      {[[x + 18, y + 18], [x + 232, y + 18], [x + 18, y + 152], [x + 232, y + 152], [x + 125, y + 18], [x + 125, y + 152]].map(([cx, cy], k) => <g key={k}><circle cx={cx} cy={cy} r={5} fill="#5aa8ad" /><circle cx={cx} cy={cy} r={5} fill="none" stroke="#173f43" strokeWidth={2} /></g>)}
    </g>); }))}
    <Pipe d="M0 120 L560 120 Q620 120 620 180 L620 260" />
    <Pipe d="M1920 120 L1360 120 Q1300 120 1300 180 L1300 260" />
    <Pipe d="M520 1080 L520 640 Q520 600 480 600 L0 600" w={22} />
    <Pipe d="M1400 1080 L1400 640 Q1400 600 1440 600 L1920 600" w={22} />
    {[[200, 340], [1720, 340]].map(([px, py], k) => <g key={k}>
      <circle cx={px} cy={py} r={104} fill={C.brass} stroke={O} strokeWidth={6} /><circle cx={px} cy={py} r={80} fill={C.brass2} stroke={O} strokeWidth={4} />
      <circle cx={px} cy={py} r={70} fill={skyCol} /><path d={`M${px - 50} ${py - 30} Q${px - 30} ${py - 55} ${px} ${py - 60}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={8} fill="none" />
      {[...Array(10)].map((_, j) => <circle key={j} cx={px + Math.cos(j * 0.628) * 92} cy={py + Math.sin(j * 0.628) * 92} r={4} fill={C.brass3} stroke={O} strokeWidth={1.5} />)}
    </g>)}
    <Lamp x={430} y={330} f={f} /><Lamp x={1490} y={330} f={f} />
    <circle cx={960} cy={330} r={300} fill={C.brass} stroke={O} strokeWidth={8} />
    <circle cx={960} cy={330} r={268} fill={C.brass2} stroke={O} strokeWidth={5} />
    {[...Array(24)].map((_, j) => <circle key={j} cx={960 + Math.cos(j * 0.2618) * 284} cy={330 + Math.sin(j * 0.2618) * 284} r={6} fill={C.brass3} stroke={O} strokeWidth={2} />)}
    <clipPath id="win"><circle cx={960} cy={330} r={250} /></clipPath>
    <g clipPath="url(#win)">
      <rect x={600} y={60} width={720} height={560} fill={skyCol} />
      <rect x={600} y={60} width={720} height={560} fill="url(#sky)" opacity={isDay && (mode === "day" || mode === "fast") ? 0.6 : 0} />
      {mode === "fast" && <Sun x={960 + Math.cos(sunA) * 300} y={460 - Math.sin(sunA) * 280} r={30} />}
      {mode === "fast" && !isDay && <><Stars f={f} n={40} seed={9} /><circle cx={960 - Math.cos(sunA) * 300} cy={460 + Math.sin(sunA) * 280} r={26} fill="#f3f0dc" /></>}
      {mode === "blur" && [...Array(30)].map((_, k) => <line key={k} x1={960} y1={330} x2={960 + Math.cos(k) * 400} y2={330 + Math.sin(k) * 400} stroke="#fff" strokeOpacity={0.15 + 0.15 * Math.sin(f * 0.5 + k)} strokeWidth={6} />)}
      {mode === "day" && <rect x={600} y={440} width={720} height={200} fill="#4f7a3e" />}
      {mode === "fast" && <rect x={600} y={460} width={720} height={200} fill={isDay ? "#4f7a3e" : "#1c2a18"} />}
      {mode === "last" && <rect x={600} y={460} width={720} height={200} fill="#8f6b4f" />}
      {children}
      <path d="M760 160 Q820 110 900 100" stroke="#fff" strokeOpacity={0.3} strokeWidth={16} fill="none" strokeLinecap="round" />
    </g>
    <circle cx={960} cy={330} r={250} fill="none" stroke={O} strokeWidth={6} />
    {/* console */}
    <path d="M120 1080 L230 700 L1690 700 L1800 1080 Z" fill={C.brass} stroke={O} strokeWidth={8} />
    <path d="M230 700 L1690 700 L1672 760 L248 760 Z" fill={C.brass3} opacity={0.55} stroke={O} strokeWidth={4} />
    {[...Array(14)].map((_, k) => <circle key={k} cx={270 + k * 100} cy={730} r={6} fill={C.brass2} stroke={O} strokeWidth={2} />)}
    <rect x={360} y={800} width={290} height={180} rx={14} fill="#123033" stroke={O} strokeWidth={8} />
    <rect x={376} y={816} width={258} height={148} rx={8} fill="#1d4b4c" />
    {[...Array(5)].map((_, k) => <rect key={k} x={396} y={836 + k * 24} width={50 + ((f * 3 + k * 40) % 150)} height={10} rx={3} fill="#62e0a8" opacity={0.75} />)}
    <rect x={360} y={800} width={290} height={180} rx={14} fill="none" stroke={C.brass2} strokeWidth={3} />
    {[[300, 830], [300, 890], [300, 950], [700, 830], [700, 890], [700, 950]].map(([bx, by], k) => <g key={k}><circle cx={bx} cy={by} r={18} fill={C.brass2} stroke={O} strokeWidth={3} /><circle cx={bx} cy={by} r={11} fill={["#ff8a3c", "#ffb03c", "#ff8a3c"][k % 3]} opacity={0.7 + 0.3 * Math.sin(f * 0.25 + k)} /></g>)}
    <circle cx={960} cy={900} r={136} fill={C.brass2} stroke={O} strokeWidth={8} />
    <circle cx={960} cy={900} r={116} fill="#f2e6c4" stroke={O} strokeWidth={4} />
    {[...Array(24)].map((_, k) => <line key={k} x1={960 + Math.cos(k * 0.2618) * 96} y1={900 + Math.sin(k * 0.2618) * 96} x2={960 + Math.cos(k * 0.2618) * (k % 2 ? 104 : 110)} y2={900 + Math.sin(k * 0.2618) * (k % 2 ? 104 : 110)} stroke="#3a2a1a" strokeWidth={k % 2 ? 2 : 4} />)}
    <path d={`M960 900 L${960 + Math.cos(mode === "fast" || mode === "blur" ? f * 0.5 : -1.57) * 92} ${900 + Math.sin(mode === "fast" || mode === "blur" ? f * 0.5 : -1.57) * 92}`} stroke="#3a2a1a" strokeWidth={9} strokeLinecap="round" />
    <circle cx={960} cy={900} r={14} fill={C.brass} stroke={O} strokeWidth={3} />
    {[1210, 1290, 1370].map((bx, k) => <g key={k}><circle cx={bx} cy={800} r={24} fill={C.brass2} stroke={O} strokeWidth={3} /><circle cx={bx} cy={800} r={15} fill={["#e85d4a", "#f4c84a", "#62d07a"][k]} opacity={0.7 + 0.3 * Math.sin(f * 0.3 + k)} /></g>)}
    {[1190, 1260, 1330, 1400].map((bx, k) => <rect key={k} x={bx} y={870} width={40} height={60} rx={6} fill="#2a2016" stroke={C.brass2} strokeWidth={4} />)}
    <rect x={1490} y={790} width={90} height={60} rx={10} fill={C.brass2} stroke={O} strokeWidth={5} />
    <g transform={`translate(1535 800) rotate(${-30 + lever * 60})`}><rect x={-10} y={-210} width={20} height={210} rx={8} fill="#5a5a5a" stroke={O} strokeWidth={4} /><circle cx={0} cy={-222} r={36} fill="#d33b2b" stroke={O} strokeWidth={5} /><circle cx={-11} cy={-233} r={10} fill="#fff" opacity={0.45} /></g>
  </g>);
};
