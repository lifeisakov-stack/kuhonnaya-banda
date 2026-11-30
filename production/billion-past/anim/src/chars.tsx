import React from "react";
import { C, blink, osc } from "./lib";

export type Emo = "neutral" | "worried" | "happy" | "shock" | "gasp" | "cold" | "awe";

/** The explorer (reference style): big round black head with brass goggles on top, boxy red hoodie with short sleeves,
 *  thin black stick arms and very long thin stick legs. Origin = between the feet. Height ≈ 480 * s. */
export const Hero: React.FC<{ x: number; y: number; s?: number; f: number; face?: 1 | -1; walk?: number; emo?: Emo; look?: [number, number]; wave?: number; armsUp?: number; run?: boolean; seed?: number }> = ({ x, y, s = 1, f, face = 1, walk = 0, emo = "neutral", look = [0, 0], wave = 0, armsUp = 0, run, seed = 0 }) => {
  const sp = run ? 5 : 9;
  const ph = (f / sp) * Math.PI;
  const sw = walk ? Math.sin(ph) * (run ? 26 : 16) : 0;
  const bob = walk ? Math.abs(Math.sin(ph)) * -7 : osc(f, 70, 2, seed * 11);
  const shiver = emo === "cold" ? Math.sin(f * 2.4) * 2.5 : 0;
  const op = blink(f, 110, seed);
  const big = emo === "shock" || emo === "gasp" || emo === "awe";
  const lx = look[0] * 7, ly = look[1] * 6;
  const HIP = -262, LEG = 262;
  const leg = (dx: number, a: number) => {
    const r = (a * Math.PI) / 180;
    const fx = dx + Math.sin(r) * LEG, fy = -(LEG - Math.cos(r) * LEG);
    return (<g>
      <line x1={dx} y1={HIP} x2={fx} y2={fy} stroke="#e9d6c4" strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" />
      <line x1={dx} y1={HIP} x2={fx} y2={fy} stroke={C.ink} strokeWidth={6.5} strokeLinecap="round" />
      <path d={`M${fx - 9} ${fy} Q${fx - 8} ${fy - 13} ${fx + 6} ${fy - 12} Q${fx + 22} ${fy - 10} ${fx + 22} ${fy} Z`} fill={C.ink} />
    </g>);
  };
  const arm = (side: 1 | -1, swing: number, up = 0) => {
    const sx = side * 74, sy = -346;
    const ang = (side * 2 + swing * side * -1) * (1 - up) + up * side * 160;
    const r = (ang * Math.PI) / 180, len = 82;
    const hx = sx + Math.sin(r) * len, hy = sy + Math.cos(r) * len;
    return (<g><line x1={sx} y1={sy} x2={hx} y2={hy} stroke={C.ink} strokeWidth={6} strokeLinecap="round" /><circle cx={hx} cy={hy} r={11} fill={C.ink} /><circle cx={hx - 3} cy={hy - 3} r={3} fill="#fff" opacity={0.12} /></g>);
  };
  const waveA = wave ? 150 + Math.sin(f * 0.5) * 22 : 0;
  const lid = emo === "neutral" ? 0 : 0; // reserved
  return (
    <g transform={`translate(${x + shiver} ${y + bob}) scale(${s * face * 0.92} ${s * 0.92})`}>
      <ellipse cx={0} cy={4 - bob} rx={62} ry={10} fill="#000" opacity={0.22} />
      {leg(-20, sw)}{leg(20, -sw)}
      {/* backpack peeking behind */}
      <rect x={-84} y={-410} width={30} height={118} rx={12} fill={C.pack} />
      <rect x={-84} y={-372} width={30} height={10} fill="#5e3b20" />
      {armsUp > 0.5 || wave ? null : arm(-1, -sw * 0.8, armsUp)}
      {armsUp > 0.5 && arm(-1, 0, armsUp)}
      {/* hood behind neck */}
      <path d="M-48 -418 Q0 -440 48 -418 L40 -398 Q0 -410 -40 -398 Z" fill={C.red2} />
      {/* sleeves */}
      <path d="M-62 -412 L-86 -400 Q-92 -372 -86 -344 L-62 -344 Z" fill={C.red} stroke="#9c241a" strokeWidth={2} />
      <path d="M62 -412 L86 -400 Q92 -372 86 -344 L62 -344 Z" fill={C.red} stroke="#9c241a" strokeWidth={2} />
      {/* boxy hoodie */}
      <path d="M-62 -414 Q-66 -416 -66 -404 L-66 -262 Q0 -256 66 -262 L66 -404 Q66 -416 62 -414 Q0 -424 -62 -414 Z" fill={C.red} stroke="#9c241a" strokeWidth={2.5} />
      <path d="M-66 -276 Q0 -270 66 -276 L66 -262 Q0 -256 -66 -262 Z" fill={C.red2} />
      <path d="M-34 -322 L34 -322 L40 -282 L-40 -282 Z" fill="#c53022" />
      <path d="M-34 -322 L34 -322" stroke="#9c241a" strokeWidth={2} />
      <path d="M-58 -404 Q-60 -330 -56 -270" stroke="#fff" strokeOpacity={0.08} strokeWidth={10} fill="none" />
      {/* straps */}
      <path d="M-46 -416 L-50 -360" stroke="#6b4426" strokeWidth={7} strokeLinecap="round" /><path d="M46 -416 L50 -360" stroke="#6b4426" strokeWidth={7} strokeLinecap="round" />
      {wave ? (() => { const r = (waveA * Math.PI) / 180; const hx = 74 + Math.sin(r) * 92, hy = -346 + Math.cos(r) * 92; return <g><line x1={74} y1={-346} x2={hx} y2={hy} stroke={C.ink} strokeWidth={6} strokeLinecap="round" /><circle cx={hx} cy={hy} r={11} fill={C.ink} /></g>; })() : arm(1, sw * 0.8, armsUp)}
      {/* head */}
      <g transform="translate(0 -478)">
        <circle r={66} fill="#e9d6c4" opacity={0.25} />
        <circle r={64} fill="#161616" />
        <ellipse cx={-24} cy={-30} rx={22} ry={12} fill="#fff" opacity={0.05} />
        {/* goggles strap + lenses on top of head */}
        <path d="M-63 -14 Q0 -46 63 -14" stroke="#3a2a1a" strokeWidth={9} fill="none" />
        {[-20, 20].map((gx, k) => (<g key={k} transform={`translate(${gx} -48)`}>
          <circle r={17} fill={C.brass2} /><circle r={13} fill={C.brass} /><circle r={9} fill="#3c5a5e" /><circle cx={-3} cy={-3} r={3} fill="#bfe3e6" opacity={0.7} />
        </g>))}
        <rect x={-4} y={-52} width={8} height={7} fill={C.brass2} />
        {/* eyes */}
        {[-22, 22].map((ex, k) => (
          <g key={k} transform={`translate(${ex + 4} ${4}) scale(1 ${op})`}>
            <ellipse rx={big ? 21 : 19} ry={big ? 24 : 22} fill="#fff" />
            <circle cx={lx + 2} cy={ly + 2} r={big ? 6.5 : 8} fill="#111" />
            {lid ? null : null}
            {(emo === "neutral" && (f + seed * 13) % 400 > 330) && <rect x={-22} y={-26} width={44} height={22} fill="#161616" />}
          </g>
        ))}
        {emo === "worried" || emo === "cold" ? (<g stroke="#fff" strokeWidth={4.5} strokeLinecap="round">
          <line x1={-40} y1={-22} x2={-16} y2={-32} /><line x1={16} y1={-32} x2={40} y2={-22} /></g>) : null}
        {emo === "worried" && <path d="M-12 44 Q4 34 20 44" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        {emo === "cold" && <path d="M-12 44 l6 -5 l6 5 l6 -5 l6 5 l6 -5" stroke="#fff" strokeWidth={4} fill="none" />}
        {emo === "happy" && <path d="M-14 38 Q4 54 22 38" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        {(emo === "shock" || emo === "awe") && <ellipse cx={4} cy={44} rx={8} ry={10} fill="#fff" />}
        {emo === "gasp" && <ellipse cx={4} cy={44} rx={12} ry={8 + Math.abs(Math.sin(f * 0.6)) * 6} fill="#fff" />}
      </g>
    </g>
  );
};

/** Companion robot (reference style): white glossy orb, dark face plate with a glowing cyan eye, two antennae, side nubs, cyan hover glow. */
export const Robot: React.FC<{ x: number; y: number; s?: number; f: number; beep?: number; flash?: number; dive?: number }> = ({ x, y, s = 1, f, beep, flash }) => {
  const fy = osc(f, 46, 7);
  const glow = beep !== undefined && f >= beep && f < beep + 14;
  return (
    <g transform={`translate(${x} ${y + fy}) scale(${s})`}>
      <ellipse cx={0} cy={44 - fy * 0.3} rx={22} ry={6} fill="#5fe6ff" opacity={0.35} />
      <path d="M-4 30 L4 30 L10 46 L-10 46 Z" fill="#5fe6ff" opacity={0.18} />
      {[-12, 12].map((ax, k) => <g key={k}><line x1={ax * 0.6} y1={-24} x2={ax} y2={-40} stroke="#8a949c" strokeWidth={2.5} /><circle cx={ax} cy={-42} r={4} fill={k ? "#f2a541" : "#ffffff"} stroke="#8a949c" strokeWidth={1.5} /></g>)}
      <ellipse cx={-31} cy={2} rx={8} ry={5} fill="#d9dee2" stroke="#9aa4ac" strokeWidth={1.5} /><ellipse cx={31} cy={2} rx={8} ry={5} fill="#d9dee2" stroke="#9aa4ac" strokeWidth={1.5} />
      <circle r={28} fill="#f6f7f8" stroke="#a9b2ba" strokeWidth={2} />
      <path d="M-26 8 Q0 30 26 8 Q24 26 0 28 Q-24 26 -26 8 Z" fill="#c9d0d6" opacity={0.7} />
      <circle r={17} fill="#1e252c" />
      <circle r={glow ? 12 : 10} fill="none" stroke={glow ? "#b8f7ff" : "#3fd8f5"} strokeWidth={4} />
      <circle r={4} fill="#b8f7ff" />
      <ellipse cx={-10} cy={-16} rx={8} ry={4} fill="#fff" opacity={0.9} />
      {flash !== undefined && f >= flash && f < flash + 8 && <circle r={90 - (f - flash) * 8} fill="#fff" opacity={0.85 - (f - flash) * 0.1} />}
      {glow && <g transform="translate(20 -78)"><rect x={-6} y={-24} width={30} height={20} rx={5} fill="#1c1f27" /><text x={9} y={-10} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={11} fill={C.gold}>PIP</text>
        <text x={36} y={-6} fontFamily="Oswald" fontWeight={700} fontSize={30} fill={C.gold}>BEEP!</text></g>}
    </g>
  );
};

/** Steampunk time machine (reference style): teal riveted capsule in brass frame, brass dome + chimney, open door with warm-lit
 *  interior and seat, gauge panel, red-knob lever, curling pipe, stubby legs. Origin = bottom center. */
export const Pod: React.FC<{ x: number; y: number; s?: number; f: number; open?: number; steam?: boolean }> = ({ x, y, s = 1, f, steam = true }) => {
  const O = "#3b2a12";
  return (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={10} cy={4} rx={150} ry={16} fill="#000" opacity={0.22} />
    {steam && [0, 1, 2].map((k) => { const t = ((f + k * 22) % 66) / 66; return <circle key={k} cx={58 + Math.sin(t * 6 + k) * 8} cy={-352 - t * 80} r={8 + t * 16} fill="#fff" opacity={0.6 * (1 - t)} />; })}
    {/* legs */}
    {[-70, 70].map((lx, k) => <g key={k}><path d={`M${lx - 12} -40 L${lx - 18} -6 L${lx + 18} -6 L${lx + 12} -40 Z`} fill={C.brass} stroke={O} strokeWidth={3} /><rect x={lx - 26} y={-10} width={52} height={10} rx={4} fill={C.brass2} stroke={O} strokeWidth={3} /></g>)}
    {/* chimney */}
    <rect x={50} y={-350} width={18} height={44} fill={C.brass2} stroke={O} strokeWidth={3} /><rect x={45} y={-356} width={28} height={9} rx={2} fill={C.brass} stroke={O} strokeWidth={3} />
    {/* curling pipe on the left */}
    <path d="M-60 -300 Q-112 -300 -112 -250 L-112 -120 Q-112 -96 -92 -96" stroke={O} strokeWidth={22} fill="none" />
    <path d="M-60 -300 Q-112 -300 -112 -250 L-112 -120 Q-112 -96 -92 -96" stroke={C.brass} strokeWidth={15} fill="none" />
    <path d="M-62 -304 Q-106 -304 -107 -256" stroke={C.brass3} strokeWidth={4} fill="none" opacity={0.7} />
    {[-262, -200, -140].map((py, k) => <rect key={k} x={-122} y={py} width={20} height={8} rx={2} fill={C.brass2} stroke={O} strokeWidth={2} />)}
    {/* body */}
    <path d="M-96 -60 L-96 -230 Q-96 -300 0 -304 Q96 -300 96 -230 L96 -60 Q96 -40 0 -38 Q-96 -40 -96 -60 Z" fill={C.teal} stroke={O} strokeWidth={4} />
    <path d="M-86 -70 L-86 -228 Q-86 -284 -30 -292 Q-70 -270 -72 -220 L-72 -70 Z" fill="#4aa3a6" opacity={0.5} />
    {/* brass frame bands */}
    <path d="M-96 -232 Q0 -246 96 -232" stroke={O} strokeWidth={14} fill="none" /><path d="M-96 -232 Q0 -246 96 -232" stroke={C.brass} strokeWidth={9} fill="none" />
    <path d="M-96 -62 Q0 -50 96 -62" stroke={O} strokeWidth={16} fill="none" /><path d="M-96 -62 Q0 -50 96 -62" stroke={C.brass} strokeWidth={11} fill="none" />
    {[...Array(9)].map((_, k) => <circle key={k} cx={-84 + k * 21} cy={-238 + Math.abs(k - 4) * 1.4} r={2.6} fill={C.brass3} stroke={O} strokeWidth={1} />)}
    {/* dome */}
    <path d="M-50 -296 Q-48 -340 0 -342 Q48 -340 50 -296 Z" fill={C.brass} stroke={O} strokeWidth={4} />
    <path d="M-38 -300 Q-36 -332 -6 -336" stroke={C.brass3} strokeWidth={5} fill="none" opacity={0.7} />
    {[-30, -10, 10, 30].map((dx, k) => <line key={k} x1={dx} y1={-298} x2={dx * 0.8} y2={-336} stroke={O} strokeWidth={2} opacity={0.6} />)}
    <rect x={-14} y={-356} width={28} height={16} rx={4} fill={C.brass2} stroke={O} strokeWidth={3} /><circle cx={0} cy={-362} r={7} fill={C.brass} stroke={O} strokeWidth={3} />
    {/* gauge panel (left) */}
    <rect x={-86} y={-206} width={64} height={78} rx={6} fill="#2a2016" stroke={C.brass} strokeWidth={5} />
    <circle cx={-54} cy={-176} r={22} fill="#1d1a16" stroke={C.brass2} strokeWidth={3} />
    {[...Array(10)].map((_, k) => <line key={k} x1={-54 + Math.cos(k * 0.63) * 15} y1={-176 + Math.sin(k * 0.63) * 15} x2={-54 + Math.cos(k * 0.63) * 19} y2={-176 + Math.sin(k * 0.63) * 19} stroke="#e8dcc0" strokeWidth={2} />)}
    <line x1={-54} y1={-176} x2={-54 + Math.cos(f * 0.06 - 1) * 15} y2={-176 + Math.sin(f * 0.06 - 1) * 15} stroke="#f2ead2" strokeWidth={3} strokeLinecap="round" />
    <rect x={-80} y={-146} width={52} height={12} rx={2} fill={C.brass2} />
    {[0, 1, 2, 3].map((k) => <rect key={k} x={-77 + k * 12} y={-144} width={9} height={8} fill="#2a2016" />)}
    {[-70, -48].map((bx, k) => <circle key={k} cx={bx} cy={-222} r={8} fill="#e9e1cc" stroke={O} strokeWidth={2.5} />)}
    {/* oval brass lamp */}
    <ellipse cx={-50} cy={-104} rx={10} ry={16} fill="#ffd36a" stroke={C.brass2} strokeWidth={4} />
    {/* red-knob lever */}
    <line x1={-104} y1={-96} x2={-122} y2={-152} stroke="#555" strokeWidth={7} strokeLinecap="round" /><circle cx={-124} cy={-160} r={11} fill="#d33b2b" stroke={O} strokeWidth={2.5} /><circle cx={-127} cy={-163} r={3.5} fill="#fff" opacity={0.5} />
    {/* doorway with lit interior */}
    <path d="M-6 -60 L-6 -222 Q-6 -264 38 -264 Q82 -264 82 -222 L82 -60 Z" fill={C.brass2} stroke={O} strokeWidth={4} />
    <path d="M4 -66 L4 -218 Q4 -254 38 -254 Q72 -254 72 -218 L72 -66 Z" fill="#f6b440" />
    <path d="M4 -66 L4 -218 Q4 -254 38 -254 Q72 -254 72 -218 L72 -66 Z" fill="url(#podGlow)" opacity={0.8} />
    <path d="M18 -110 L18 -170 Q18 -186 38 -186 Q58 -186 58 -170 L58 -110 Z" fill="#a8641c" opacity={0.75} />
    <rect x={14} y={-112} width={48} height={14} rx={4} fill="#8a4f16" opacity={0.85} />
    <rect x={14} y={-98} width={8} height={30} fill="#8a4f16" opacity={0.7} /><rect x={54} y={-98} width={8} height={30} fill="#8a4f16" opacity={0.7} />
    <line x1={10} y1={-240} x2={66} y2={-240} stroke="#ffe7a8" strokeWidth={3} opacity={0.8} />
    {/* swung-open door */}
    <path d="M84 -64 L84 -224 Q84 -262 112 -270 L124 -262 L124 -70 Z" fill={C.brass} stroke={O} strokeWidth={4} />
    <path d="M90 -80 L90 -220 Q92 -250 112 -258" stroke={C.brass3} strokeWidth={4} fill="none" opacity={0.6} />
    <ellipse cx={106} cy={-172} rx={10} ry={22} fill="#1d4a7a" stroke={C.brass2} strokeWidth={4} />
    <ellipse cx={104} cy={-180} rx={3} ry={6} fill="#9fd0ff" opacity={0.7} />
    {/* vent grille */}
    {[0, 1, 2].map((k) => <line key={k} x1={-40} y1={-84 + k * 7} x2={-20} y2={-84 + k * 7} stroke={O} strokeWidth={3} />)}
  </g>);
};

/** Ancient human (Neanderthal / Homo erectus): rounder, stockier, skin + hair, fur wrap. */
export const Ancient: React.FC<{ x: number; y: number; s?: number; f: number; face?: 1 | -1; walk?: number; kind?: "neander" | "erectus"; torch?: boolean; seed?: number; peek?: number }> = ({ x, y, s = 1, f, face = 1, walk = 0, kind = "neander", torch, seed = 0 }) => {
  const ph = ((f + seed * 7) / 10) * Math.PI;
  const sw = walk ? Math.sin(ph) * 18 : 0;
  const bob = walk ? Math.abs(Math.sin(ph)) * -6 : osc(f, 80, 2, seed * 13);
  const skin = kind === "neander" ? "#c58c5f" : "#8a5a3c", hair = kind === "neander" ? "#5a3a24" : "#2b1d14", fur = kind === "neander" ? "#8a6a48" : "#a07a4a";
  const op = blink(f, 120, seed + 3);
  const leg = (dx: number, a: number) => { const r = (a * Math.PI) / 180; const fx = dx + Math.sin(r) * 120; return <g><line x1={dx} y1={-120} x2={fx} y2={0} stroke={skin} strokeWidth={22} strokeLinecap="round" /><ellipse cx={fx + 8} cy={-4} rx={22} ry={10} fill={skin} /></g>; };
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s * face} ${s})`}>
      <ellipse cx={0} cy={6} rx={70} ry={12} fill="#000" opacity={0.18} />
      {leg(-18, sw)}{leg(18, -sw)}
      <line x1={-44} y1={-235} x2={-58 - sw * 0.6} y2={-130} stroke={skin} strokeWidth={20} strokeLinecap="round" />
      <path d="M-52 -250 Q0 -275 52 -250 L58 -110 Q0 -96 -58 -110 Z" fill={skin} />
      <path d="M-58 -170 L58 -190 L60 -110 Q0 -96 -60 -110 Z" fill={fur} />
      <path d="M-58 -170 L58 -190" stroke="#5e4630" strokeWidth={4} />
      {torch ? (<g><line x1={44} y1={-235} x2={88} y2={-170} stroke={skin} strokeWidth={20} strokeLinecap="round" />
        <line x1={84} y1={-150} x2={96} y2={-260} stroke="#5a3a24" strokeWidth={10} strokeLinecap="round" />
        <Flame x={98} y={-262} s={0.8} f={f} /></g>) : <line x1={44} y1={-235} x2={58 + sw * 0.6} y2={-130} stroke={skin} strokeWidth={20} strokeLinecap="round" />}
      <g transform="translate(0 -305)">
        <ellipse rx={58} ry={62} fill={skin} />
        <path d={kind === "neander" ? "M-60 -6 Q-66 -70 0 -72 Q66 -70 60 -6 Q50 -40 0 -44 Q-50 -40 -60 -6 Z" : "M-58 -14 Q-60 -66 0 -68 Q60 -66 58 -14 Q40 -44 0 -46 Q-40 -44 -58 -14 Z"} fill={hair} />
        <path d="M-46 -16 Q0 -34 50 -16" stroke={hair} strokeWidth={kind === "neander" ? 16 : 11} strokeLinecap="round" fill="none" />
        {[-20, 22].map((ex, k) => <g key={k} transform={`translate(${ex + 8} -2) scale(1 ${op})`}><circle r={11} fill="#fff" /><circle cx={3} r={6} fill="#111" /></g>)}
        <ellipse cx={14} cy={20} rx={kind === "neander" ? 15 : 11} ry={11} fill="#a8714a" />
        <path d="M-4 40 Q12 46 28 40" stroke="#5a3a24" strokeWidth={4} fill="none" strokeLinecap="round" />
        {kind === "neander" && <path d="M-40 30 Q0 72 46 30 Q40 60 0 64 Q-40 60 -40 30 Z" fill={hair} opacity={0.9} />}
      </g>
    </g>
  );
};

export const Flame: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const a = osc(f, 7, 6), b = osc(f, 5, 5, 2);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70} fill="#ffb347" opacity={0.18} />
    <path d={`M-30 0 Q-40 -40 ${-6 + a} -90 Q0 -50 12 -60 Q${20 + b} -30 30 -50 Q42 -20 30 0 Q0 14 -30 0 Z`} fill="#f2762e" />
    <path d={`M-16 0 Q-22 -30 ${-2 + b} -58 Q8 -30 16 -36 Q26 -14 16 0 Q0 8 -16 0 Z`} fill="#ffd25a" />
  </g>);
};

export const Mammoth: React.FC<{ x: number; y: number; s?: number; f: number; walk?: number; face?: 1 | -1 }> = ({ x, y, s = 1, f, walk = 1, face = 1 }) => {
  const ph = (f / 14) * Math.PI, sw = walk ? Math.sin(ph) * 10 : 0;
  const leg = (lx: number, a: number, k: number) => <rect key={k} x={lx - 22} y={-150} width={46} height={150} rx={18} fill="#6b4329" transform={`rotate(${a} ${lx} -150)`} />;
  return (<g transform={`translate(${x} ${y + (walk ? Math.abs(Math.sin(ph)) * -4 : 0)}) scale(${s * face} ${s})`}>
    <ellipse cx={0} cy={6} rx={200} ry={20} fill="#000" opacity={0.16} />
    {leg(-110, sw, 0)}{leg(80, -sw, 1)}
    <path d="M-190 -170 Q-200 -330 -40 -350 Q60 -380 150 -300 Q200 -250 190 -150 Q120 -110 0 -112 Q-150 -110 -190 -170 Z" fill="#7a4d2f" />
    {[...Array(14)].map((_, k) => <path key={k} d={`M${-180 + k * 26} -130 l8 34 l8 -30`} fill="#7a4d2f" />)}
    {leg(-60, -sw, 2)}{leg(130, sw, 3)}
    <g transform="translate(170 -270)">
      <ellipse rx={90} ry={95} fill="#7a4d2f" />
      <path d="M-30 -90 Q10 -150 40 -88" fill="#6b4329" />
      <path d="M60 30 Q110 120 70 210 Q60 230 48 214 Q80 140 30 60 Z" fill="#6b4329" />
      <path d="M40 40 Q160 60 170 -30 Q176 -50 160 -46 Q150 30 40 20 Z" fill="#f2ead6" stroke="#c9bfa4" strokeWidth={3} />
      <circle cx={30} cy={-20} r={10} fill="#111" /><circle cx={33} cy={-23} r={3} fill="#fff" />
      <ellipse cx={-50} cy={0} rx={30} ry={50} fill="#6b4329" />
    </g>
  </g>);
};

export const TRex: React.FC<{ x: number; y: number; s?: number; f: number; roar?: number }> = ({ x, y, s = 1, f, roar = 0 }) => {
  const br = osc(f, 50, 4);
  const jaw = roar ? 12 + Math.abs(Math.sin(f * 0.2)) * 18 : 4;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={240} ry={22} fill="#000" opacity={0.16} />
    <path d="M-60 -200 Q-260 -230 -420 -170 Q-260 -150 -80 -130 Z" fill="#4f7a3a" />
    <path d="M-40 -150 L-70 0 L-20 0 L10 -140 Z" fill="#456b32" /><path d="M60 -150 L50 0 L100 0 L110 -150 Z" fill="#4f7a3a" />
    <ellipse cx={20} cy={-200 + br} rx={150} ry={95} fill="#5b8a43" />
    <path d="M-60 -250 Q20 -300 120 -260" stroke="#4a7236" strokeWidth={10} fill="none" />
    <path d="M110 -230 Q150 -320 180 -340 L200 -300 Q170 -230 150 -180 Z" fill="#5b8a43" />
    <path d="M120 -170 l30 30 l10 -4" stroke="#456b32" strokeWidth={10} fill="none" strokeLinecap="round" />
    <g transform={`translate(190 ${-350 + br})`}>
      <path d={`M-30 20 L170 ${30 + jaw} Q180 ${50 + jaw} 160 ${60 + jaw} L-20 60 Z`} fill="#4f7a3a" />
      {[...Array(7)].map((_, k) => <path key={k} d={`M${10 + k * 22} ${34 + jaw * (k / 7)} l8 -16 l8 16`} fill="#f4efdc" />)}
      <path d="M-40 -40 Q60 -70 190 -20 Q200 10 180 24 L-30 20 Z" fill="#5b8a43" />
      {[...Array(7)].map((_, k) => <path key={k} d={`M${14 + k * 23} 21 l8 18 l8 -18`} fill="#f4efdc" />)}
      <circle cx={40} cy={-24} r={11} fill="#fff7c2" /><circle cx={43} cy={-24} r={6} fill="#111" />
      <path d="M20 -42 Q40 -50 62 -40" stroke="#3b5c2b" strokeWidth={6} strokeLinecap="round" fill="none" />
    </g>
  </g>);
};

export const Lystro: React.FC<{ x: number; y: number; s?: number; f: number; walk?: number }> = ({ x, y, s = 1, f, walk = 1 }) => {
  const ph = (f / 8) * Math.PI, sw = walk ? Math.sin(ph) * 14 : 0, wob = walk ? Math.sin(ph) * 4 : 0;
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${wob * 0.6})`}>
    <ellipse cx={0} cy={6} rx={110} ry={12} fill="#000" opacity={0.16} />
    {[-60, -30, 40, 70].map((lx, k) => <rect key={k} x={lx - 12} y={-50} width={24} height={52} rx={10} fill="#8a6a4a" transform={`rotate(${(k % 2 ? sw : -sw)} ${lx} -50)`} />)}
    <ellipse cx={0} cy={-80} rx={100} ry={52} fill="#a8845c" />
    <path d="M-90 -100 Q0 -140 90 -100" stroke="#8a6a4a" strokeWidth={8} fill="none" />
    <g transform="translate(100 -96)">
      <path d="M-20 -30 Q40 -50 70 -10 Q80 20 60 40 Q20 50 -20 30 Z" fill="#a8845c" />
      <path d="M50 26 Q56 60 44 70" stroke="#f2ead6" strokeWidth={9} strokeLinecap="round" fill="none" />
      <circle cx={30} cy={-12} r={8} fill="#111" /><circle cx={32} cy={-14} r={2.5} fill="#fff" />
    </g>
    <path d="M-100 -80 q-24 6 -30 20" stroke="#a8845c" strokeWidth={12} strokeLinecap="round" fill="none" />
  </g>);
};

export const Trilobite: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number }> = ({ x, y, s = 1, f, seed = 0 }) => (
  <g transform={`translate(${x + osc(f, 90, 16, seed * 20)} ${y}) scale(${s}) rotate(${osc(f, 90, 4, seed * 20)})`}>
    <ellipse rx={56} ry={36} fill="#8e7a62" />
    <path d="M-56 0 Q-50 -40 0 -40 Q50 -40 56 0" fill="#a8927a" />
    {[...Array(6)].map((_, k) => <path key={k} d={`M-48 ${-18 + k * 8} Q0 ${-12 + k * 8} 48 ${-18 + k * 8}`} stroke="#6f5d48" strokeWidth={3} fill="none" />)}
    <path d="M-14 -36 L-14 34 M14 -36 L14 34" stroke="#6f5d48" strokeWidth={3} />
    <circle cx={-20} cy={-26} r={5} fill="#222" /><circle cx={20} cy={-26} r={5} fill="#222" />
  </g>
);

export const Anomalo: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const w = osc(f, 16, 8);
  return (<g transform={`translate(${x} ${y + osc(f, 60, 10)}) scale(${s})`}>
    {[...Array(9)].map((_, k) => <ellipse key={k} cx={-120 + k * 26} cy={0} rx={18} ry={46 + Math.sin(f * 0.3 + k) * 8} fill="#c46a4a" opacity={0.85} />)}
    <ellipse cx={0} cy={0} rx={140} ry={34} fill="#d9825f" />
    <path d="M-140 0 l-50 -30 l10 30 l-10 30 Z" fill="#c46a4a" />
    <g transform="translate(140 0)">
      <circle cx={-10} cy={-30} r={14} fill="#222" /><circle cx={-6} cy={-34} r={4} fill="#fff" />
      <path d={`M10 10 Q60 ${30 + w} 80 ${70 + w} Q60 ${74 + w} 50 ${60 + w} Q40 ${40 + w} 4 26`} fill="#e39a72" stroke="#b25a3c" strokeWidth={3} />
      <path d={`M10 -6 Q70 ${-10 - w} 96 ${30 - w} Q76 ${36 - w} 66 ${24 - w} Q44 ${6 - w} 4 6`} fill="#e39a72" stroke="#b25a3c" strokeWidth={3} />
    </g>
  </g>);
};

export const TinyFish: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x + osc(f, 50, 40)} ${y + osc(f, 33, 12)}) scale(${s * (Math.cos(((f) / 50) * Math.PI * 2) >= 0 ? 1 : -1)} ${s})`}>
    <path d={`M-40 0 Q-10 -16 30 -4 Q40 0 30 4 Q-10 16 -40 0 Z`} fill="#e9e2c9" />
    <path d={`M-40 0 l-18 ${-10 + osc(f, 6, 4)} l4 10 l-4 10 Z`} fill="#d6ccb0" />
    <circle cx={22} cy={-2} r={3} fill="#222" />
  </g>
);
