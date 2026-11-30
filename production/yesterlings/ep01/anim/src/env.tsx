import React from "react";
import { useCurrentFrame } from "remotion";
import { P, W, H, osc, rnd, lin, blink } from "./lib";
import { Bean } from "./Bean";

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gNight" cx="55%" cy="60%" r="75%"><stop offset="0" stopColor="#4a3420" /><stop offset=".6" stopColor={P.night2} /><stop offset="1" stopColor={P.night} /></radialGradient>
    <radialGradient id="gWarm" cx="50%" cy="60%" r="75%"><stop offset="0" stopColor="#6b4320" /><stop offset=".55" stopColor="#3a2416" /><stop offset="1" stopColor="#140d08" /></radialGradient>
    <radialGradient id="gParch" cx="45%" cy="40%" r="80%"><stop offset="0" stopColor="#f6ead0" /><stop offset=".6" stopColor={P.parch} /><stop offset="1" stopColor={P.parch2} /></radialGradient>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9c2c6" /><stop offset="1" stopColor="#efe0bd" /></linearGradient>
    <linearGradient id="gSkyGrey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d5355" /><stop offset="1" stopColor="#a59a83" /></linearGradient>
    <linearGradient id="gDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2b4a" /><stop offset=".6" stopColor="#c46a3a" /><stop offset="1" stopColor="#f2b05a" /></linearGradient>
    <radialGradient id="gSunGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff2a0" stopOpacity=".7" /><stop offset="1" stopColor="#ffd94a" stopOpacity="0" /></radialGradient>
    <radialGradient id="gFire" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffd27a" stopOpacity=".95" /><stop offset="1" stopColor="#f2a541" stopOpacity="0" /></radialGradient>
    <radialGradient id="gVig" cx="50%" cy="50%" r="70%"><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={2} stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .08 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <clipPath id="gbclip"><path d={GB} /></clipPath>
  </defs>
);

/* ===================== sky & weather ===================== */
const Sun: React.FC<{ x: number; y: number; r?: number; col?: string }> = ({ x, y, r = 70, col = "#ffd94a" }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y})`}>
    <circle r={r * 3.2} fill="url(#gSunGlow)" opacity={0.8 + osc(f, 60, 0.1)} />
    <g transform={`rotate(${f * 0.4})`}>{Array.from({ length: 14 }, (_, i) => <path key={i} transform={`rotate(${i * (360 / 14)})`} d={`M-9 ${-r - 14} L0 ${-r - 44 - (i % 2) * 18 - osc(f, 20, 6, i * 3)} L9 ${-r - 14}Z`} fill={col} stroke={P.ink} strokeWidth={3} strokeLinejoin="round" />)}</g>
    <circle r={r} fill={col} stroke={P.ink} strokeWidth={5} />
    <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.35} fill="#fff6c0" opacity={0.6} />
  </g>);
};
const Birds: React.FC<{ n?: number; dark?: boolean }> = ({ n = 4, dark }) => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: n }, (_, i) => {
    const x = ((rnd(i + 40) * W + f * (2.2 + rnd(i) * 1.5)) % (W + 300)) - 150;
    const y = 160 + rnd(i + 60) * 220 + osc(f, 50, 14, i * 9);
    const w = osc(f, 7, 1, i * 3);
    return <path key={i} transform={`translate(${x} ${y}) scale(${0.8 + rnd(i + 2) * 0.6})`} d={`M-22 ${-w * 10} Q-10 ${-4 - w * 6} 0 2 Q10 ${-4 - w * 6} 22 ${-w * 10}`} stroke={dark ? "#222" : P.ink} strokeWidth={4} fill="none" strokeLinecap="round" />;
  })}</g>);
};
const Stars: React.FC = () => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={rnd(i + 300) * W} cy={rnd(i + 330) * 520} r={1.5 + rnd(i + 360) * 2.2} fill="#f6efd4" opacity={0.35 + Math.abs(osc(f, 25 + (i % 7) * 6, 0.6, i * 11))} />)}</g>);
};

export const Bg: React.FC<{ v: "sky" | "grey" | "night" | "warm" | "parch" | "dusk" | "black" }> = ({ v }) => {
  const fill = { sky: "url(#gSky)", grey: "url(#gSkyGrey)", night: "url(#gNight)", warm: "url(#gWarm)", parch: "url(#gParch)", dusk: "url(#gDusk)", black: "#0b0907" }[v];
  return (<g>
    <rect width={W} height={H} fill={fill} />
    {v === "sky" && <><Sun x={1640} y={170} /><Birds /></>}
    {v === "dusk" && <><Sun x={1450} y={600} r={120} col="#ff9a3c" /><Birds n={3} dark /></>}
    {v === "night" && <Stars />}
  </g>);
};

/** fluffy shaded clouds drifting with parallax */
export const Clouds: React.FC<{ n?: number; dark?: boolean; speed?: number }> = ({ n = 5, dark = false, speed = 1 }) => {
  const f = useCurrentFrame();
  const top = dark ? "#8a8f90" : "#ffffff", body = dark ? "#6b6f70" : "#f6efe0", shade = dark ? "#4f5354" : "#d9d2c4";
  return (<g>{Array.from({ length: n }, (_, i) => {
    const s = 0.6 + rnd(i + 5) * 0.9;
    const x = ((rnd(i) * W + f * speed * (0.3 + s * 0.5)) % (W + 500)) - 250;
    const y = 70 + rnd(i + 9) * 250;
    const puffs = [[-70, 10, 42], [-30, -18, 52], [20, -30, 60], [70, -8, 48], [105, 14, 36]];
    return <g key={i} transform={`translate(${x} ${y}) scale(${s} ${s * (1 + osc(f, 90, 0.03, i * 20))})`} opacity={dark ? 0.85 : 0.97}>
      {puffs.map(([px, py, r], j) => <circle key={`o${j}`} cx={px} cy={py} r={r + 5} fill={P.ink} />)}
      <rect x={-110} y={10} width={250} height={42} rx={21} fill={P.ink} />
      {puffs.map(([px, py, r], j) => <circle key={`b${j}`} cx={px} cy={py} r={r} fill={body} />)}
      <rect x={-106} y={13} width={242} height={35} rx={17} fill={shade} />
      {puffs.map(([px, py, r], j) => <circle key={`t${j}`} cx={px - r * 0.15} cy={py - r * 0.2} r={r * 0.62} fill={top} opacity={0.8} />)}
    </g>;
  })}</g>);
};

/* ===================== trees ===================== */
export const Spruce: React.FC<{ x: number; y: number; s?: number; seed?: number; col?: string }> = ({ x, y, s = 1, seed = 0, col = "#2f6b3e" }) => {
  const f = useCurrentFrame();
  const sw = osc(f, 80 + (seed % 5) * 7, 1.6, seed * 13);
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${sw})`}>
    <rect x={-9} y={-40} width={18} height={42} fill="#6b4226" stroke={P.ink} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => { const w = 90 - i * 18, yb = -30 - i * 52; return <g key={i}>
      <path d={`M${-w} ${yb} L0 ${yb - 95} L${w} ${yb} Q${w * 0.5} ${yb - 12} 0 ${yb - 4} Q${-w * 0.5} ${yb - 12} ${-w} ${yb}Z`} fill={col} stroke={P.ink} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M${-w * 0.15} ${yb - 80} L${-w * 0.7} ${yb - 6}`} stroke="#5fa36a" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    </g>; })}
  </g>);
};
export const Birch: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const sw = osc(f, 70 + (seed % 4) * 9, 2.2, seed * 7);
  const leaves = [[-55, -250, 52], [10, -290, 60], [65, -240, 50], [-30, -200, 46], [40, -195, 48], [0, -235, 55]];
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 0 Q-6 -120 -4 -200 L8 -200 Q8 -120 12 0Z" fill="#f4f1e8" stroke={P.ink} strokeWidth={4} />
    {[-30, -70, -110, -150].map((yy, i) => <path key={i} d={`M${i % 2 ? -8 : -2} ${yy} h${7 + (i % 3) * 3}`} stroke={P.ink} strokeWidth={4} strokeLinecap="round" />)}
    <g transform={`rotate(${sw} 0 -150)`}>
      {leaves.map(([lx, ly, r], i) => <circle key={`o${i}`} cx={lx} cy={ly} r={r + 4.5} fill={P.ink} />)}
      {leaves.map(([lx, ly, r], i) => <circle key={`f${i}`} cx={lx} cy={ly} r={r} fill={i % 2 ? "#7fb04a" : "#8fc25a"} />)}
      {leaves.map(([lx, ly, r], i) => <circle key={`h${i}`} cx={lx - r * 0.25} cy={ly - r * 0.3} r={r * 0.4} fill="#b6dc7a" opacity={0.7} />)}
      {Array.from({ length: 5 }, (_, i) => { const t = ((f + i * 31 + seed * 17) % 120) / 120; return t < 0.95 ? <ellipse key={i} cx={-60 + rnd(i + seed) * 120 + t * 60} cy={-220 + t * 230} rx={5} ry={3} fill="#9cc860" transform={`rotate(${t * 400})`} opacity={1 - t} /> : null; })}
    </g>
  </g>);
};
export const Oak: React.FC<{ x: number; y: number; s?: number; seed?: number; col?: string }> = ({ x, y, s = 1, seed = 0, col = "#4f8a3a" }) => {
  const f = useCurrentFrame();
  const sw = osc(f, 90 + (seed % 3) * 11, 1.5, seed * 5);
  const leaves = [[-80, -220, 70], [0, -270, 85], [80, -220, 70], [-40, -170, 60], [50, -165, 62]];
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-22 0 Q-14 -90 -26 -150 L-8 -160 Q0 -120 6 -160 L22 -150 Q12 -90 22 0Z" fill="#7a4a2a" stroke={P.ink} strokeWidth={5} />
    <g transform={`rotate(${sw} 0 -150)`}>
      {leaves.map(([lx, ly, r], i) => <circle key={`o${i}`} cx={lx} cy={ly} r={r + 5} fill={P.ink} />)}
      {leaves.map(([lx, ly, r], i) => <circle key={`f${i}`} cx={lx} cy={ly} r={r} fill={col} />)}
      {leaves.map(([lx, ly, r], i) => <circle key={`h${i}`} cx={lx - r * 0.25} cy={ly - r * 0.3} r={r * 0.45} fill="#7cb85a" opacity={0.6} />)}
    </g>
  </g>);
};
/** row of trees peeking from behind a hill line */
const TreeLine: React.FC<{ y: number; grey?: boolean; n?: number; s?: number; seed?: number }> = ({ y, grey, n = 14, s = 0.6, seed = 0 }) => (<g>
  {Array.from({ length: n }, (_, i) => {
    const x = (i / n) * W + rnd(i + seed) * 90 - 20; const sc = s * (0.75 + rnd(i + seed + 7) * 0.5);
    return rnd(i + seed + 3) < 0.6
      ? <Spruce key={i} x={x} y={y + rnd(i + seed + 1) * 40} s={sc} seed={i + seed} col={grey ? "#4d5a4c" : "#2f6b3e"} />
      : <Oak key={i} x={x} y={y + rnd(i + seed + 1) * 40} s={sc * 0.8} seed={i + seed} col={grey ? "#5f6a55" : "#4f8a3a"} />;
  })}
</g>);

export const Ground: React.FC<{ col?: string; y?: number }> = ({ col = P.grass, y = 700 }) => {
  const f = useCurrentFrame();
  const lush = col === P.grass;
  return (<g>
    <path d={`M0 ${y} Q480 ${y - 40} 960 ${y - 5} T1920 ${y - 15} V1080 H0Z`} fill={col} stroke={P.ink} strokeWidth={6} />
    <path d={`M0 ${y + 60} Q480 ${y + 20} 960 ${y + 55} T1920 ${y + 45} V1080 H0Z`} fill="#000" opacity={0.06} />
    {Array.from({ length: 34 }, (_, i) => {
      const x = rnd(i + 70) * W; const yy = y + 30 + rnd(i + 90) * (1080 - y - 40); const sw = osc(f + x * 0.05, 45, 7);
      return <g key={i} transform={`translate(${x} ${yy}) rotate(${sw})`}>
        <path d="M-12 0 Q-14 -18 -20 -30 M0 0 Q0 -22 2 -38 M12 0 Q14 -16 22 -26" stroke="#000" strokeOpacity={0.35} strokeWidth={4} fill="none" strokeLinecap="round" />
        {lush && i % 3 === 0 && <g transform="translate(2 -40)"><circle r={7} fill={["#f2e15a", "#f6f1e8", "#e86a6a"][i % 3 === 0 ? (i / 3) % 3 : 0]} stroke={P.ink} strokeWidth={2.5} /><circle r={2.5} fill="#e2a03c" /></g>}
      </g>;
    })}
  </g>);
};
export const Hills: React.FC<{ col?: string }> = ({ col = "#98a065" }) => {
  const grey = col === "#7d806a" || col === "#6a5a4a";
  const night = parseInt(col.slice(1, 3), 16) < 80;
  return (<g>
    <path d="M0 560 Q240 450 520 520 Q820 430 1120 510 Q1460 420 1920 500 V760 H0Z" fill={night ? "#26292a" : grey ? "#8a8f88" : "#a9c0a6"} stroke={P.ink} strokeWidth={4} opacity={0.75} />
    <TreeLine y={640} grey={grey} n={16} s={0.55} />
    {night && <rect y={380} width={W} height={300} fill="#0a0d18" opacity={0.6} />}
    <path d="M0 640 Q300 520 620 610 Q900 500 1240 600 Q1560 520 1920 590 V940 H0Z" fill={col} stroke={P.ink} strokeWidth={5} />
    <path d="M0 700 Q300 600 620 670 Q900 580 1240 660 Q1560 600 1920 650 V940 H0Z" fill="#000" opacity={0.07} />
  </g>);
};

export const Smoke: React.FC<{ x: number; y: number; dark?: boolean }> = ({ x, y, dark }) => {
  const f = useCurrentFrame();
  return (<g>{[0, 1, 2, 3, 4].map((i) => {
    const t = ((f + i * 15) % 75) / 75;
    return <circle key={i} cx={x + osc(f + i * 15, 40, 14) + t * 40} cy={y - t * 170} r={10 + t * 30} fill={dark ? "#3a3a3a" : "#ece6d8"} stroke={dark ? "#222" : "#b9b2a2"} strokeWidth={2} opacity={(1 - t) * 0.75} />;
  })}</g>);
};

/* ===================== wooden buildings ===================== */
const LOG = ["#c0803f", "#a9682f"];
/** buildings are drawn this much bigger so a house is clearly taller than a character */
const BSC = 1.75;
const Logs: React.FC<{ x0: number; x1: number; y0: number; rows: number; h?: number }> = ({ x0, x1, y0, rows, h = 17 }) => (<g>
  {Array.from({ length: rows }, (_, i) => { const yy = y0 - (i + 1) * h; return <g key={i}>
    <rect x={x0} y={yy} width={x1 - x0} height={h} rx={h / 2} fill={LOG[i % 2]} stroke={P.ink} strokeWidth={3} />
    <path d={`M${x0 + 12} ${yy + h * 0.35} H${x1 - 12}`} stroke="#e0a560" strokeWidth={2} opacity={0.6} />
    <circle cx={x0 - 3} cy={yy + h / 2} r={h / 2 + 1} fill="#e2ad6e" stroke={P.ink} strokeWidth={3} />
    <circle cx={x1 + 3} cy={yy + h / 2} r={h / 2 + 1} fill="#e2ad6e" stroke={P.ink} strokeWidth={3} />
    <circle cx={x0 - 3} cy={yy + h / 2} r={2.5} fill="#a9682f" /><circle cx={x1 + 3} cy={yy + h / 2} r={2.5} fill="#a9682f" />
  </g>; })}
</g>);
/** carved window (nalichnik) with shutters; glow 0..1 lights it from inside */
const CarvedWindow: React.FC<{ x: number; y: number; w?: number; h?: number; shutter?: string; glow?: number }> = ({ x, y, w = 46, h = 54, shutter = "#2f6fa8", glow = 0 }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 22} y={0} width={20} height={h} fill={shutter} stroke={P.ink} strokeWidth={3} />
    <rect x={w / 2 + 2} y={0} width={20} height={h} fill={shutter} stroke={P.ink} strokeWidth={3} />
    <path d={`M${-w / 2 - 18} ${h * 0.5} l6 -6 l6 6 l-6 6Z M${w / 2 + 6} ${h * 0.5} l6 -6 l6 6 l-6 6Z`} fill="#f3e6c6" />
    <rect x={-w / 2} y={0} width={w} height={h} fill={glow > 0 ? "#f2b24a" : "#2b3f55"} stroke={P.ink} strokeWidth={4} opacity={1} />
    {glow > 0 && <rect x={-w / 2} y={0} width={w} height={h} fill="#ffe08a" opacity={glow * (0.5 + osc(f, 9, 0.2))} />}
    {glow === 0 && <path d={`M${-w / 2 + 6} ${h - 8} L${w / 2 - 10} 8`} stroke="#6f8fb0" strokeWidth={4} opacity={0.6} />}
    <path d={`M0 0 V${h} M${-w / 2} ${h / 2} H${w / 2}`} stroke="#f3e6c6" strokeWidth={4} />
    <rect x={-w / 2} y={0} width={w} height={h} fill="none" stroke="#f3e6c6" strokeWidth={6} />
    <path d={`M${-w / 2 - 10} -2 Q${-w / 4} -26 0 -34 Q${w / 4} -26 ${w / 2 + 10} -2Z`} fill="#f3e6c6" stroke={P.ink} strokeWidth={3} />
    <path d={`M${-w / 4} -10 Q0 -24 ${w / 4} -10`} stroke={shutter} strokeWidth={3} fill="none" />
    <circle cx={0} cy={-20} r={3.5} fill={shutter} />
    <rect x={-w / 2 - 12} y={h} width={w + 24} height={9} fill="#f3e6c6" stroke={P.ink} strokeWidth={3} />
    <path d={`M${-w / 2 - 8} ${h + 9} q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0`} fill="#f3e6c6" stroke={P.ink} strokeWidth={2.5} />
  </g>);
};
/** carved gable roof with ridge horse (konyok) */
const Roof: React.FC<{ w: number; y: number; h: number; col?: string }> = ({ w, y, h, col = "#7a4a26" }) => (<g>
  <path d={`M${-w} ${y} L0 ${y - h} L${w} ${y}Z`} fill={col} stroke={P.ink} strokeWidth={5} strokeLinejoin="round" />
  {Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8; return <path key={i} d={`M${-w * t * 0.98} ${y - h * (1 - t) + 2} L${w * t * 0.98} ${y - h * (1 - t) + 2}`} stroke="#5a3418" strokeWidth={3} opacity={0.75} />; })}
  <path d={`M${-w - 6} ${y + 4} L0 ${y - h - 4} L${w + 6} ${y + 4}`} fill="none" stroke="#f3e6c6" strokeWidth={13} strokeLinejoin="round" />
  <path d={`M${-w - 6} ${y + 4} L0 ${y - h - 4} L${w + 6} ${y + 4}`} fill="none" stroke={P.ink} strokeWidth={3} strokeLinejoin="round" strokeDasharray="10 8" />
  <path d={`M-8 ${y - h - 2} Q-4 ${y - h - 30} 10 ${y - h - 34} Q22 ${y - h - 30} 14 ${y - h - 22} L8 ${y - h - 8}Z`} fill="#f3e6c6" stroke={P.ink} strokeWidth={3} />
  <path d={`M-4 ${y - 22} L4 ${y - 22}`} stroke="none" />
</g>);

export const Hut: React.FC<{ x: number; y: number; s?: number; cross?: number; smoke?: boolean; glow?: number; shutter?: string }> = ({ x, y, s = 1, cross = 0, smoke = true, glow = 0, shutter }) => {
  const sh = shutter || ["#2f6fa8", "#b8352a", "#3f8a4a"][Math.abs(Math.round(x / 37)) % 3];
  return (<g transform={`translate(${x} ${y}) scale(${s * BSC})`}>
    <ellipse cx={0} cy={4} rx={130} ry={12} fill="#000" opacity={0.18} />
    {smoke && <Smoke x={48} y={-215} />}
    <rect x={36} y={-232} width={24} height={60} fill="#8a5a3a" stroke={P.ink} strokeWidth={4} />
    <path d="M36 -214 H60 M36 -196 H60" stroke={P.ink} strokeWidth={2} />
    <rect x={-100} y={-128} width={200} height={128} fill="#a9682f" />
    <Logs x0={-100} x1={100} y0={0} rows={7} h={18} />
    <rect x={-84} y={-86} width={40} height={86} rx={3} fill="#6b4226" stroke={P.ink} strokeWidth={4} />
    <path d="M-76 -78 V-6 M-64 -78 V-6 M-52 -78 V-6" stroke="#4a2c18" strokeWidth={2.5} />
    <circle cx={-50} cy={-42} r={3.5} fill={P.ink} />
    {cross > 0 && <path d="M-80 -78 L-48 -10 M-48 -78 L-80 -10" stroke={P.red} strokeWidth={9} strokeLinecap="round" strokeDasharray="80" strokeDashoffset={80 * (1 - cross)} />}
    <CarvedWindow x={34} y={-96} shutter={sh} glow={glow} />
    <Roof w={132} y={-124} h={100} />
    <path d="M-110 2 V-24 M-90 2 V-30 M-70 2 V-22" stroke="#7a5a3a" strokeWidth={0} />
  </g>);
};
export const Church: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y}) scale(${s * BSC})`}>
    <ellipse cx={0} cy={4} rx={120} ry={12} fill="#000" opacity={0.18} />
    <rect x={-80} y={-150} width={160} height={150} fill="#a9682f" />
    <Logs x0={-80} x1={80} y0={0} rows={8} h={19} />
    <path d="M-22 0 V-56 Q0 -82 22 -56 V0Z" fill="#5a3418" stroke={P.ink} strokeWidth={5} />
    <path d="M-100 -146 L0 -200 L100 -146Z" fill="#7a4a26" stroke={P.ink} strokeWidth={5} />
    <rect x={-42} y={-290} width={84} height={110} fill="#a9682f" />
    <Logs x0={-42} x1={42} y0={-180} rows={6} h={18} />
    <rect x={-12} y={-262} width={24} height={34} fill="#2b3f55" stroke="#f3e6c6" strokeWidth={5} />
    <path d="M-56 -286 L0 -400 L56 -286Z" fill="#7a5a3a" stroke={P.ink} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-50 + i * 8.5} ${-292 - i * 18} H${50 - i * 8.5}`} stroke="#5a3418" strokeWidth={3} strokeDasharray="6 4" />)}
    <path d="M0 -398 C-26 -410 -26 -440 0 -462 C26 -440 26 -410 0 -398Z" fill="#c9a24a" stroke={P.ink} strokeWidth={4} />
    <path d="M-6 -446 Q-14 -426 -4 -406" stroke="#fff3b0" strokeWidth={4} fill="none" opacity={0.8} />
    <path d="M0 -462 V-506 M-14 -492 H14 M-10 -474 L10 -480" stroke={P.ink} strokeWidth={6} strokeLinecap="round" />
    <g transform={`translate(0 -232) rotate(${osc(f, 30, 10)})`}><path d="M-10 0 Q0 -14 10 0 L8 12 H-8Z" fill="#c9a24a" stroke={P.ink} strokeWidth={2.5} /></g>
  </g>);
};
export const Manor: React.FC<{ x: number; y: number; s?: number; hl?: boolean }> = ({ x, y, s = 1, hl }) => (
  <g transform={`translate(${x} ${y}) scale(${s * BSC})`}>
    <ellipse cx={0} cy={4} rx={230} ry={14} fill="#000" opacity={0.18} />
    <rect x={-190} y={-240} width={380} height={240} fill="#a9682f" />
    <Logs x0={-190} x1={190} y0={0} rows={12} h={20} />
    <rect x={-200} y={-126} width={400} height={14} fill="#f3e6c6" stroke={P.ink} strokeWidth={3} />
    {[-130, -50, 50, 130].map((a) => <CarvedWindow key={a} x={a} y={-210} w={42} h={50} shutter="#b8352a" glow={0} />)}
    {[-130, 130].map((a) => <CarvedWindow key={a} x={a} y={-92} w={42} h={48} shutter="#b8352a" />)}
    <rect x={-36} y={-104} width={72} height={104} rx={4} fill="#5a3418" stroke={P.ink} strokeWidth={5} />
    <path d="M-48 -104 Q0 -150 48 -104" fill="#f3e6c6" stroke={P.ink} strokeWidth={4} />
    <path d="M-20 -94 V-6 M0 -94 V-6 M20 -94 V-6" stroke="#3a200e" strokeWidth={3} />
    <Roof w={228} y={-236} h={140} col="#6b3a1e" />
    <rect x={-120} y={-420} width={30} height={70} fill="#8a5a3a" stroke={P.ink} strokeWidth={4} />
    {hl && <rect x={-206} y={-390} width={412} height={398} rx={18} fill="none" stroke={P.red} strokeWidth={10} strokeDasharray="30 14" />}
  </g>
);
export const Windmill: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y}) scale(${s * BSC})`}>
    <path d="M-56 0 L-40 -190 L40 -190 L56 0Z" fill="#a9682f" stroke={P.ink} strokeWidth={5} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-56 + i * 1.8} ${-i * 21} H${56 - i * 1.8}`} stroke={P.ink} strokeWidth={3} />)}
    <path d="M-52 -186 L0 -250 L52 -186Z" fill="#7a4a26" stroke={P.ink} strokeWidth={5} />
    <rect x={-16} y={-56} width={32} height={56} fill="#5a3418" stroke={P.ink} strokeWidth={4} />
    <g transform={`translate(0 -205) rotate(${f * 1.6})`}>{[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}>
      <rect x={-5} y={-170} width={10} height={170} fill="#6b4226" stroke={P.ink} strokeWidth={3} />
      <rect x={5} y={-165} width={38} height={130} fill="#efe2c2" stroke={P.ink} strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M5 ${-140 + k * 30} H43`} stroke={P.ink} strokeWidth={2.5} />)}
      <path d="M24 -165 V-35" stroke={P.ink} strokeWidth={2.5} />
    </g>)}<circle r={16} fill="#6b4226" stroke={P.ink} strokeWidth={4} /></g>
  </g>);
};

/** golden wheat with real ears; a wind gust travels across the field */
export const Wheat: React.FC<{ y?: number; col?: string; n?: number; dead?: boolean }> = ({ y = 760, col = "#e8b84a", n = 64, dead }) => {
  const f = useCurrentFrame();
  const items = Array.from({ length: n }, (_, i) => ({ i, x: (i / n) * W + rnd(i) * 40 - 20, d: rnd(i + 2) })).sort((a, b) => a.d - b.d);
  return (<g>{items.map(({ i, x, d }) => {
    const yy = y + 20 + d * 280; const sc = 0.65 + d * 0.75;
    const gust = Math.max(0, osc(f * 1.0 - x * 0.012, 70, 1));
    const sw = osc(f, 40, 4, i * 7) + gust * 14 + (dead ? 18 : 0);
    const stem = dead ? "#7a6a3a" : "#c49a3a", ear = dead ? "#8a7a4a" : col;
    return <g key={i} transform={`translate(${x} ${yy}) scale(${sc})`}>
      <path d={`M0 0 Q${sw * 0.6} -60 ${sw * 1.4} -120`} stroke={P.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M0 0 Q${sw * 0.6} -60 ${sw * 1.4} -120`} stroke={stem} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M${sw * 0.3} -40 Q${18 + sw * 0.4} -62 ${30 + sw} -58`} stroke={dead ? "#6a6a3a" : "#8aa04a"} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform={`translate(${sw * 1.4} -120) rotate(${sw * 1.6 + (dead ? 120 : 0)})`}>
        {[0, 1, 2, 3, 4].map((k) => <g key={k}>
          <ellipse cx={-6} cy={-k * 12} rx={6} ry={9} transform={`rotate(-28 -6 ${-k * 12})`} fill={ear} stroke={P.ink} strokeWidth={2.5} />
          <ellipse cx={6} cy={-k * 12 - 6} rx={6} ry={9} transform={`rotate(28 6 ${-k * 12 - 6})`} fill={ear} stroke={P.ink} strokeWidth={2.5} />
          {!dead && <path d={`M-8 ${-k * 12 - 6} l-12 -14 M8 ${-k * 12 - 12} l12 -14`} stroke="#b08a3a" strokeWidth={1.8} />}
        </g>)}
        <ellipse cx={0} cy={-62} rx={5} ry={8} fill={ear} stroke={P.ink} strokeWidth={2.5} />
      </g>
    </g>;
  })}</g>);
};
export const Rain: React.FC<{ n?: number; op?: number }> = ({ n = 120, op = 0.5 }) => {
  const f = useCurrentFrame();
  return (<g>
    <rect width={W} height={H} fill="#1a2430" opacity={op * 0.35} />
    <g stroke="#dbe6ea" strokeWidth={3} strokeLinecap="round" opacity={Math.min(1, op * 1.8)}>{Array.from({ length: n }, (_, i) => {
      const x = (rnd(i) * W + f * 7) % W; const y = (rnd(i + 50) * H + f * (40 + rnd(i + 9) * 14)) % H;
      return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 30 + rnd(i + 4) * 20} />;
    })}</g>
    <g opacity={Math.min(1, op * 2)}>{Array.from({ length: 24 }, (_, i) => {
      const per = 18; const t = ((f + i * 7) % per) / per; const k = Math.floor((f + i * 7) / per);
      const x = rnd(i * 31 + k) * W; const y = 880 + rnd(i * 17 + k) * 190;
      return <g key={i} opacity={1 - t}><ellipse cx={x} cy={y} rx={4 + t * 22} ry={2 + t * 6} fill="none" stroke="#dbe6ea" strokeWidth={2.5} />
        <circle cx={x - t * 14} cy={y - Math.sin(t * Math.PI) * 18} r={2.5} fill="#dbe6ea" /><circle cx={x + t * 14} cy={y - Math.sin(t * Math.PI) * 16} r={2.5} fill="#dbe6ea" /></g>;
    })}</g>
  </g>);
};
/** river / pond with moving wave highlights and sparkles */
export const Water: React.FC<{ y: number; h?: number; col?: string }> = ({ y, h = 120, col = "#4f8fb8" }) => {
  const f = useCurrentFrame();
  return (<g>
    <path d={`M0 ${y} Q480 ${y - 18} 960 ${y + 4} T1920 ${y - 6} V${y + h} Q1440 ${y + h + 14} 960 ${y + h - 4} T0 ${y + h + 6}Z`} fill={col} stroke={P.ink} strokeWidth={5} />
    <path d={`M0 ${y + h * 0.55} Q480 ${y + h * 0.45} 960 ${y + h * 0.6} T1920 ${y + h * 0.5} V${y + h} H0Z`} fill="#000" opacity={0.12} />
    {Array.from({ length: 16 }, (_, i) => { const x = ((i * 137 + f * (1.5 + (i % 3))) % (W + 200)) - 100; const yy = y + 18 + (i % 4) * (h / 4.5); return <path key={i} d={`M${x} ${yy} q18 -8 36 0 t36 0`} stroke="#d8eef8" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75} />; })}
    {Array.from({ length: 8 }, (_, i) => { const tw = Math.max(0, osc(f, 20, 1, i * 13)); return <path key={i} transform={`translate(${rnd(i + 500) * W} ${y + 14 + rnd(i + 520) * (h - 24)}) scale(${tw})`} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#fff" />; })}
  </g>);
};
export const Embers: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: 14 }, (_, i) => {
    const t = ((f + i * 11) % 80) / 80;
    return <circle key={i} cx={x + (rnd(i) - 0.5) * 120 + osc(f + i * 9, 30, 20)} cy={y - t * 320} r={4 * (1 - t) + 1} fill="#ffcf6a" opacity={1 - t} />;
  })}</g>);
};
export const Fire: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 1 }) => {
  const f = useCurrentFrame();
  const fl = 1 + osc(f, 7, 0.06) + osc(f, 3.3, 0.04);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={380 * fl} fill="url(#gFire)" opacity={0.75 * glow} />
    <path d="M-110 60 L110 60 L95 82 L-95 82Z" fill="#3a2a1c" />
    <path d="M-80 70 L80 50 M-80 50 L80 70" stroke="#5a3a22" strokeWidth={16} strokeLinecap="round" />
    <g transform={`scale(1 ${fl})`}>
      <path d={`M-62 60 C-92 0 -32 -46 -16 ${-120 + osc(f, 5, 10)} C14 -60 46 -76 38 ${-142 + osc(f, 4, 12)} C92 -76 106 0 70 60Z`} fill={P.warm} stroke={P.ink} strokeWidth={6} />
      <path d={`M-24 60 C-38 16 0 -16 8 ${-62 + osc(f, 3, 8)} C30 -16 46 0 24 60Z`} fill="#ffd27a" />
    </g>
    <Embers x={0} y={-40} />
  </g>);
};
export const Cradle: React.FC<{ x: number; y: number; s?: number; baby?: boolean; mood?: "sleep" | "scared" | "happy" }> = ({ x, y, s = 1, baby = true, mood = "sleep" }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${osc(f, 70, 3)})`}>
    {baby && <Bean x={0} y={-20} s={1.5} age="baby" mood={mood} />}
    <path d="M-180 -90 Q0 60 180 -90" fill="#8a5a33" stroke={P.ink} strokeWidth={9} />
    <path d="M-195 -90 H195" stroke={P.ink} strokeWidth={11} strokeLinecap="round" />
  </g>);
};
export const HutInterior: React.FC<{ doctor?: number; fire?: number; win?: "night" | "day" | "dawn"; children?: React.ReactNode; fireX?: number }> = ({ doctor = 0, fire = 1, win = "night", children, fireX = 760 }) => {
  const f = useCurrentFrame();
  return (<g>
    <rect width={W} height={H} fill={win === "day" ? "#5a4030" : "#24180f"} />
    <path d="M0 160 L960 40 L1920 160" fill="none" stroke="#120c07" strokeWidth={26} />
    <rect x={0} y={840} width={W} height={240} fill="#1a110a" />
    <rect x={200} y={360} width={210} height={480} fill="#3e2818" stroke={P.ink} strokeWidth={8} />
    <rect x={1240} y={240} width={290} height={230} fill={win === "day" ? "#c7d3cf" : win === "dawn" ? "#e9a86a" : "#16202d"} stroke={P.ink} strokeWidth={14} />
    {win === "night" && <circle cx={1450} cy={300} r={26} fill="#f6efd4" opacity={0.85} />}
    <path d="M1385 240 V470 M1240 355 H1530" stroke={P.ink} strokeWidth={11} />
    {doctor > 0 && <g opacity={doctor} transform={`translate(${1385 - (1 - doctor) * 80} 470)`}><Bean x={0} y={0} s={0.8} acc="doctor" hood="#111" mood="angry" prop="cane" /></g>}
    <Fire x={fireX} y={800} s={1.05} glow={fire} />
    <rect width={W} height={H} fill="#000" opacity={0.12 + osc(f, 9, 0.03)} />
    {children}
  </g>);
};

export const GB = "M900 105 L945 112 L975 150 L960 195 L1005 225 L982 262 L937 277 L960 322 L997 337 L1035 390 L1050 450 L1072 495 L1102 547 L1140 592 L1162 645 L1200 675 L1245 705 L1260 750 L1230 787 L1185 810 L1140 822 L1095 832 L1050 840 L990 852 L930 862 L885 877 L832 897 L780 918 L735 930 L705 918 L750 892 L795 870 L832 847 L847 817 L817 802 L780 795 L757 772 L780 750 L817 742 L840 720 L817 697 L795 675 L817 645 L855 630 L877 600 L862 570 L840 540 L862 510 L885 480 L862 450 L840 420 L817 382 L840 352 L862 322 L840 292 L817 262 L840 225 L862 187 L870 142Z";
export const GBMap: React.FC<{ stain?: number; second?: boolean; march?: number }> = ({ stain = 0, second, march = 0 }) => {
  const f = useCurrentFrame();
  return (<g>
    <path d="M0 0 H1920 V1080 H0Z" fill="#9fb6bd" opacity={0.35} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${(i * 230 + f * 0.6) % 2100 - 100} ${150 + i * 90} q30 -12 60 0 t60 0`} stroke="#6f8f99" strokeWidth={4} fill="none" opacity={0.6} />)}
    <path d={GB} fill="#e3cfa0" stroke={P.ink} strokeWidth={8} strokeLinejoin="round" />
    {stain > 0 && <g clipPath="url(#gbclip)"><ellipse cx={second ? 1000 : 900} cy={960} rx={180 + stain * 420} ry={90 + stain * 520} fill={P.red} opacity={0.72} />
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={760 + rnd(i) * 520} cy={940 - rnd(i + 4) * stain * 520} r={8 + rnd(i + 8) * 10} fill="#7a1410" opacity={stain * 0.8} />)}</g>}
    <circle cx={1155} cy={780} r={13} fill={P.ink} />
    <text x={1180} y={772} fontSize={30} fill={P.ink} style={{ fontFamily: "system-ui", fontWeight: 900, letterSpacing: 3 }}>LONDON</text>
    {march > 0 && Array.from({ length: 9 }, (_, i) => {
      const t = Math.min(1, march * 1.2 - i * 0.05);
      const x = 1300 - t * 140 + (i % 3) * 18; const y = 650 + t * 120 + Math.floor(i / 3) * 18;
      return <g key={i} transform={`translate(${x} ${y}) scale(2)`}><circle r={9} fill={P.parch} stroke={P.ink} strokeWidth={3} /><path d="M10 -4 L10 -34" stroke={P.ink} strokeWidth={3} /></g>;
    })}
  </g>);
};

export const Scroll: React.FC<{ x: number; y: number; w: number; h: number; title: string; sub?: string; open?: number; seal?: boolean; cross?: number; burn?: number }> = ({ x, y, w, h, title, sub, open = 1, seal = true, cross = 0, burn = 0 }) => {
  const hh = h * open;
  return (<g transform={`translate(${x} ${y})`}>
    <clipPath id={`sc${title.length}${w}`}><rect x={-w / 2} y={-hh / 2} width={w} height={hh} /></clipPath>
    <g clipPath={`url(#sc${title.length}${w})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f3e6c6" stroke={P.ink} strokeWidth={8} />
      <text x={0} y={-h / 2 + 130} fontSize={70} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, Georgia, serif", fontWeight: 900 }}>{title}</text>
      {sub && <text x={0} y={-h / 2 + 200} fontSize={38} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, Georgia, serif", fontStyle: "italic", fontWeight: 700 }}>{sub}</text>}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-w / 2 + 80} ${-h / 2 + 270 + i * 46} H${w / 2 - 80 - (i % 2) * 110}`} stroke={P.ink} strokeWidth={4} opacity={0.3} />)}
      {seal && <g><circle cx={w / 2 - 100} cy={h / 2 - 100} r={54} fill={P.red} stroke="#7a1410" strokeWidth={6} /><circle cx={w / 2 - 100} cy={h / 2 - 100} r={30} fill="none" stroke="#7a1410" strokeWidth={5} /></g>}
      {cross > 0 && <path d={`M${-w / 2 + 60} ${-h / 2 + 60} L${w / 2 - 60} ${h / 2 - 60} M${w / 2 - 60} ${-h / 2 + 60} L${-w / 2 + 60} ${h / 2 - 60}`} stroke={P.red} strokeWidth={26} strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - cross)} />}
      {burn > 0 && <g><rect x={-w / 2} y={h / 2 - burn * h} width={w} height={burn * h} fill="#140d08" /><path d={`M${-w / 2} ${h / 2 - burn * h} Q0 ${h / 2 - burn * h - 40} ${w / 2} ${h / 2 - burn * h}`} stroke={P.warm} strokeWidth={18} fill="none" /></g>}
    </g>
    <rect x={-w / 2 - 30} y={-hh / 2 - 22} width={w + 60} height={44} rx={22} fill="#d9c08c" stroke={P.ink} strokeWidth={8} />
    <rect x={-w / 2 - 30} y={hh / 2 - 22} width={w + 60} height={44} rx={22} fill="#d9c08c" stroke={P.ink} strokeWidth={8} />
  </g>);
};

export const Coin: React.FC<{ x: number; y: number; r?: number; spin?: number }> = ({ x, y, r = 34, spin = 0 }) => {
  const f = useCurrentFrame();
  const sx = Math.abs(Math.cos((f + spin) / 6));
  return (<g transform={`translate(${x} ${y}) scale(${0.25 + sx * 0.75} 1)`}><circle r={r} fill="#e2b33c" stroke={P.ink} strokeWidth={5} /><circle r={r * 0.6} fill="none" stroke="#a87a1a" strokeWidth={4} /></g>);
};
export const CoinArc: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; n?: number }> = ({ from, to, start, dur = 24, n = 5 }) => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: n }, (_, i) => {
    const t = lin(f, start + i * 5, start + i * 5 + dur);
    if (t <= 0 || t >= 1) return null;
    const x = from[0] + (to[0] - from[0]) * t; const y = from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * 220;
    return <Coin key={i} x={x} y={y} r={26} spin={i * 9} />;
  })}</g>);
};

export const Ship: React.FC<{ x: number; rats?: number }> = ({ x, rats = 0 }) => {
  const f = useCurrentFrame();
  const bob = osc(f, 40, 10); const roll = osc(f, 55, 2.5);
  return (<g>
    <Water y={700} h={380} col="#3f7896" />
    <g transform={`translate(${x} ${640 + bob}) rotate(${roll})`}>
      <path d="M-380 0 L380 0 L300 130 L-300 130Z" fill="#6b4a2a" stroke={P.ink} strokeWidth={8} />
      <rect x={-12} y={-440} width={24} height={440} fill="#5a3a22" stroke={P.ink} strokeWidth={4} />
      <path d={`M14 -410 Q${200 + osc(f, 30, 20)} -300 14 -120Z`} fill="#e3cfa0" stroke={P.ink} strokeWidth={6} />
      <path d={`M-14 -380 Q${-170 + osc(f, 30, 16)} -280 -14 -150Z`} fill="#e3cfa0" stroke={P.ink} strokeWidth={6} />
    </g>
    <path d={`M${x + 330} ${660 + bob} L${x + 820} 860`} stroke={P.ink} strokeWidth={8} />
    {Array.from({ length: 4 }, (_, i) => {
      const t = ((rats * 1.4 - i * 0.18) % 1 + 1) % 1; if (rats <= 0) return null;
      const rx = x + 330 + (490 * t); const ry = 660 + bob + (200 - bob) * t;
      return <g key={i} transform={`translate(${rx} ${ry - 18}) rotate(22)`}><ellipse rx={34} ry={15} fill="#2e2e2e" /><circle cx={30} cy={-6} r={11} fill="#2e2e2e" /><circle cx={36} cy={-9} r={3} fill={P.red} /><path d={`M-34 0 Q-60 ${osc(f, 6, 12)} -78 -6`} stroke="#2e2e2e" strokeWidth={5} fill="none" /></g>;
    })}
  </g>);
};

/** leg with hoof that swings from the hip (walk) or shifts weight (idle) */
const Leg: React.FC<{ x: number; y: number; len: number; w: number; a: number; col: string; hoof?: string }> = ({ x, y, len, w, a, col, hoof = "#3a2a1c" }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M${-w / 2} 0 L${-w / 2 + 2} ${len - 14} Q0 ${len - 8} ${w / 2 - 2} ${len - 14} L${w / 2} 0Z`} fill={col} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${-w / 2 - 1} ${len - 16} H${w / 2 + 1} L${w / 2 + 3} ${len} H${-w / 2 - 3}Z`} fill={hoof} stroke={P.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M0 ${len - 15} V${len}`} stroke={P.ink} strokeWidth={3} />
  </g>
);
const AnimalEye: React.FC<{ x: number; y: number; f: number; seed: number; r?: number; look?: number }> = ({ x, y, f, seed, r = 11, look = 0 }) => {
  const eo = blink(f, 80 + seed * 7, seed);
  return (<g>
    <ellipse cx={x} cy={y} rx={r} ry={r * Math.max(0.1, eo)} fill="#fff" stroke={P.ink} strokeWidth={4} />
    {eo > 0.4 && <><circle cx={x + 3 + look * 3} cy={y + 1} r={r * 0.55} fill={P.ink} /><circle cx={x + 1 + look * 3} cy={y - 2} r={r * 0.2} fill="#fff" /></>}
  </g>);
};

export const Pig: React.FC<{ x: number; y: number; s?: number; walk?: boolean }> = ({ x, y, s = 1, walk = false }) => {
  const f = useCurrentFrame();
  const ph = (k: number) => walk ? osc(f, 16, 22, k * 8) : osc(f, 60, 3, k * 15);
  const bob = walk ? Math.abs(osc(f, 8, 6)) : osc(f, 50, 3);
  const breathe = 1 + osc(f, 50, 0.025);
  const pink = "#f6a9ae", dark = "#e8868e";
  const sniff = osc(f, 6, 2) * (Math.floor(f / 40) % 3 === 0 ? 1 : 0);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={170} rx={190} ry={18} fill="#000" opacity={0.18} />
    <Leg x={-120} y={60} len={110} w={38} a={-ph(1)} col={dark} />
    <Leg x={90} y={60} len={110} w={38} a={ph(2)} col={dark} />
    <g transform={`translate(0 ${-bob}) scale(1 ${breathe})`}>
      <g transform={`translate(-196 -30) rotate(${osc(f, 10, 25)})`}><path d="M0 0 C-30 -10 -34 -40 -12 -42 C6 -44 4 -22 -12 -20 C-24 -18 -24 -32 -16 -30" fill="none" stroke={P.ink} strokeWidth={9} strokeLinecap="round" /><path d="M0 0 C-30 -10 -34 -40 -12 -42 C6 -44 4 -22 -12 -20 C-24 -18 -24 -32 -16 -30" fill="none" stroke={pink} strokeWidth={4} strokeLinecap="round" /></g>
      <ellipse rx={205} ry={125} fill={pink} stroke={P.ink} strokeWidth={8} />
      <ellipse cx={-10} cy={55} rx={150} ry={50} fill="#fbc6c8" />
      <path d="M-120 -70 Q-90 -95 -50 -100" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.5} fill="none" />
      <g transform={`translate(170 -40) rotate(${osc(f, 70, 4)})`}>
        <path d={`M-40 -60 L-60 ${-120 + osc(f, 12, 6)} L-8 -80Z`} fill={dark} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M30 -66 L50 ${-126 + osc(f, 12, 6, 4)} L62 -60Z`} fill={dark} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
        <circle r={86} fill={pink} stroke={P.ink} strokeWidth={8} />
        <AnimalEye x={-10} y={-24} f={f} seed={3} />
        <AnimalEye x={34} y={-26} f={f} seed={3} />
        <ellipse cx={-26} cy={20} rx={14} ry={8} fill="#f07a86" opacity={0.6} />
        <g transform={`translate(${62 + sniff} 16)`}><ellipse rx={34} ry={28} fill="#f590a0" stroke={P.ink} strokeWidth={6} /><ellipse cx={-10} cy={0} rx={6} ry={10} fill="#7a2a3a" /><ellipse cx={12} cy={0} rx={6} ry={10} fill="#7a2a3a" /></g>
        <path d="M20 54 Q40 66 58 52" stroke={P.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </g>
    <Leg x={-70} y={70} len={104} w={40} a={ph(3)} col={pink} />
    <Leg x={140} y={66} len={106} w={40} a={-ph(4)} col={pink} />
  </g>);
};
export const Cow: React.FC<{ x: number; y: number; s?: number; walk?: boolean }> = ({ x, y, s = 1, walk = true }) => {
  const f = useCurrentFrame();
  const ph = (k: number) => walk ? osc(f, 20, 20, k * 10) : osc(f, 70, 2, k * 15);
  const bob = walk ? Math.abs(osc(f, 10, 5)) : 0;
  const chew = osc(f, 8, 4);
  const brown = "#5a3a22";
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={160} rx={190} ry={18} fill="#000" opacity={0.18} />
    <Leg x={-120} y={50} len={110} w={34} a={-ph(1)} col="#eae4da" />
    <Leg x={95} y={50} len={110} w={34} a={ph(2)} col="#eae4da" />
    <g transform={`translate(0 ${-bob})`}>
      <g transform={`translate(-180 -50) rotate(${10 + osc(f, 22, 22)})`}><path d="M0 0 Q-20 60 -10 120" stroke={P.ink} strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M-10 112 q-14 10 -8 30 q14 -4 14 -28Z" fill={brown} stroke={P.ink} strokeWidth={4} /></g>
      <ellipse rx={190} ry={108} fill="#fbf8f2" stroke={P.ink} strokeWidth={8} />
      <path d="M-120 -70 C-80 -110 -20 -70 -40 -30 C-60 10 -130 -10 -120 -70Z" fill={brown} />
      <path d="M40 -10 C70 -40 120 -10 100 30 C80 60 30 40 40 -10Z" fill={brown} />
      <ellipse cx={-30} cy={70} rx={20} ry={14} fill={brown} />
      <path d="M-20 94 Q0 130 30 96" fill="#f2b5b5" stroke={P.ink} strokeWidth={5} />
      <g transform={`translate(185 -55) rotate(${osc(f, 60, 5)})`}>
        <path d="M-40 -50 Q-60 -90 -34 -96 M30 -54 Q50 -94 24 -100" stroke="#efe2c2" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M-40 -50 Q-60 -90 -34 -96 M30 -54 Q50 -94 24 -100" stroke={P.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="0" opacity={0.4} />
        <ellipse cx={-70} cy={-30} rx={30} ry={14} transform={`rotate(${-20 + osc(f, 14, 12)} -50 -30)`} fill="#fbf8f2" stroke={P.ink} strokeWidth={5} />
        <ellipse cx={0} cy={0} rx={72} ry={78} fill="#fbf8f2" stroke={P.ink} strokeWidth={8} />
        <path d="M-50 -40 C-30 -70 10 -60 0 -30 C-10 -10 -50 -10 -50 -40Z" fill={brown} />
        <AnimalEye x={-16} y={-14} f={f} seed={5} r={12} />
        <AnimalEye x={26} y={-16} f={f} seed={5} r={12} />
        <ellipse cx={30} cy={44 + chew * 0.3} rx={50} ry={34} fill="#f4b8b0" stroke={P.ink} strokeWidth={6} />
        <ellipse cx={14} cy={40} rx={6} ry={9} fill="#7a3a3a" /><ellipse cx={44} cy={40} rx={6} ry={9} fill="#7a3a3a" />
        <path d={`M10 ${66 + chew} Q30 ${74 + chew} 50 ${66 + chew}`} stroke={P.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-30 70 Q0 90 30 80" stroke="#8a5a33" strokeWidth={8} fill="none" />
        <g transform={`translate(0 90) rotate(${osc(f, 20, 14)})`}><path d="M-14 0 L14 0 L18 26 L-18 26Z" fill="#c9a24a" stroke={P.ink} strokeWidth={4} /><circle cy={30} r={5} fill={P.ink} /></g>
      </g>
    </g>
    <Leg x={-70} y={60} len={104} w={36} a={ph(3)} col="#fbf8f2" />
    <Leg x={135} y={56} len={106} w={36} a={-ph(4)} col="#fbf8f2" />
  </g>);
};
/** waddling goose */
export const Goose: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const step = osc(f, 10, 1, seed * 3);
  const flap = Math.floor((f + seed * 30) / 50) % 3 === 0 ? Math.abs(osc(f, 5, 1)) : 0;
  return (<g transform={`translate(${x} ${y - Math.abs(step) * 6}) scale(${s}) rotate(${step * 4})`}>
    <path d={`M-10 30 L${-14 + step * 12} 64 M10 30 L${14 - step * 12} 64`} stroke="#e8902c" strokeWidth={7} strokeLinecap="round" />
    <path d={`M${-24 + step * 12} 66 h18 M${4 - step * 12} 66 h18`} stroke="#e8902c" strokeWidth={7} strokeLinecap="round" />
    <path d="M-62 -6 C-60 -40 30 -44 46 -10 C56 14 30 40 -10 38 C-44 36 -66 20 -62 -6Z" fill="#fff" stroke={P.ink} strokeWidth={5} />
    <path d={`M-30 -10 C-10 ${-30 - flap * 40} 20 ${-30 - flap * 40} 30 -8 C10 4 -20 4 -30 -10Z`} fill="#eceae4" stroke={P.ink} strokeWidth={4} />
    <path d={`M38 -12 C56 -30 40 -70 ${58 + osc(f, 10, 6, seed)} -88`} stroke={P.ink} strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d={`M38 -12 C56 -30 40 -70 ${58 + osc(f, 10, 6, seed)} -88`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" />
    <g transform={`translate(${58 + osc(f, 10, 6, seed)} -90)`}><circle r={16} fill="#fff" stroke={P.ink} strokeWidth={4} /><path d="M12 -4 L36 2 L12 8Z" fill="#e8902c" stroke={P.ink} strokeWidth={3} strokeLinejoin="round" /><circle cx={4} cy={-5} r={3.5} fill={P.ink} /></g>
  </g>);
};
export const Pot: React.FC<{ x: number; y: number; drop?: number }> = ({ x, y, drop = 1 }) => {
  const f = useCurrentFrame();
  const items = [["#7d8a4a", -100], ["#e8cf8a", -30], ["#9a7a3a", 40], ["#6a9a4a", 110]] as const;
  return (<g transform={`translate(${x} ${y})`}>
    <Fire x={0} y={150} s={0.8} />
    <path d="M-250 -170 C-250 60 250 60 250 -170Z" fill="#3a3a3a" stroke={P.ink} strokeWidth={10} />
    <ellipse cx={0} cy={-170} rx={250} ry={44} fill="#8a7a40" stroke={P.ink} strokeWidth={10} />
    {Array.from({ length: 6 }, (_, i) => { const t = ((f + i * 13) % 40) / 40; return <circle key={i} cx={-160 + i * 64} cy={-175 - t * 20} r={6 + t * 12} fill="none" stroke="#d6c88a" strokeWidth={4} opacity={1 - t} />; })}
    {items.map(([c, xx], i) => { const t = Math.min(1, Math.max(0, drop * 4 - i)); return <circle key={i} cx={xx} cy={-520 + t * 330} r={26} fill={c} stroke={P.ink} strokeWidth={5} opacity={t < 1 ? 1 : 0} />; })}
  </g>);
};
