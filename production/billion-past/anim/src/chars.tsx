import React from "react";
import { C, blink, osc } from "./lib";

export type Emo = "neutral" | "worried" | "happy" | "shock" | "gasp" | "cold" | "awe";

/** The explorer: stick figure, round black head, big eyes, red hoodie, backpack, khaki cap.
 *  Origin = between the feet. Height ≈ 400 * s. */
export const Hero: React.FC<{ x: number; y: number; s?: number; f: number; face?: 1 | -1; walk?: number; emo?: Emo; look?: [number, number]; wave?: number; armsUp?: number; run?: boolean; seed?: number }> = ({ x, y, s = 1, f, face = 1, walk = 0, emo = "neutral", look = [0, 0], wave = 0, armsUp = 0, run, seed = 0 }) => {
  const sp = run ? 5 : 9;
  const ph = (f / sp) * Math.PI;
  const sw = walk ? Math.sin(ph) * (run ? 30 : 20) : 0;
  const bob = walk ? Math.abs(Math.sin(ph)) * -8 : osc(f, 70, 2.5, seed * 11);
  const shiver = emo === "cold" ? Math.sin(f * 2.4) * 2.5 : 0;
  const op = blink(f, 110, seed);
  const eyeR = emo === "shock" || emo === "gasp" || emo === "awe" ? 26 : 22;
  const pr = emo === "shock" || emo === "gasp" ? 7 : 9;
  const lx = look[0] * 7, ly = look[1] * 6;
  const legL = sw, legR = -sw;
  const leg = (dx: number, a: number) => {
    const r = (a * Math.PI) / 180;
    const hx = dx, hy = -150, fx = dx + Math.sin(r) * 150, footY = -(150 - Math.cos(r) * 150);
    return (<g>
      <line x1={hx} y1={hy} x2={fx} y2={footY} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={fx + 10} cy={footY - 4} rx={24} ry={13} fill={C.ink} />
    </g>);
  };
  const arm = (side: 1 | -1, swing: number, up = 0) => {
    const sx = side * 40, sy = -258;
    const ang = (side * 12 + swing * side * -1) * (1 - up) + up * side * 150;
    const r = (ang * Math.PI) / 180, len = 108;
    const hx = sx + Math.sin(r) * len, hy = sy + Math.cos(r) * len;
    return (<g><line x1={sx} y1={sy} x2={hx} y2={hy} stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><circle cx={hx} cy={hy} r={13} fill={C.ink} /></g>);
  };
  const waveA = wave ? 130 + Math.sin(f * 0.5) * 25 : 0;
  return (
    <g transform={`translate(${x + shiver} ${y + bob}) scale(${s * face} ${s})`}>
      <ellipse cx={0} cy={6 - bob} rx={70} ry={12} fill="#000" opacity={0.18} />
      {leg(-16, legL)}{leg(16, legR)}
      {/* backpack (behind) */}
      <rect x={-62} y={-262} width={40} height={96} rx={12} fill={C.pack} stroke="#5e3b20" strokeWidth={4} />
      {arm(-1, -sw * 0.9, armsUp)}
      {/* hoodie */}
      <path d="M-46 -270 Q0 -292 46 -270 L50 -150 Q0 -138 -50 -150 Z" fill={C.red} />
      <path d="M-50 -170 Q0 -160 50 -170 L50 -150 Q0 -138 -50 -150 Z" fill={C.red2} />
      <path d="M-24 -205 L24 -205 L20 -178 L-20 -178 Z" fill={C.red2} opacity={0.7} />
      <path d="M-30 -276 Q0 -250 30 -276" stroke={C.red2} strokeWidth={8} fill="none" />
      <line x1={-30} y1={-268} x2={-34} y2={-170} stroke="#5e3b20" strokeWidth={6} />
      {wave ? (() => { const r = (waveA * Math.PI) / 180; const hx = 40 + Math.sin(r) * 108, hy = -258 + Math.cos(r) * 108; return <g><line x1={40} y1={-258} x2={hx} y2={hy} stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><circle cx={hx} cy={hy} r={13} fill={C.ink} /></g>; })() : arm(1, sw * 0.9, armsUp)}
      {/* head */}
      <g transform={`translate(0 ${-338})`}>
        <circle r={64} fill={C.ink} />
        {/* cap */}
        <path d="M-58 -26 Q-54 -72 0 -74 Q54 -72 58 -26 Z" fill={C.cap} />
        <path d="M-58 -26 Q0 -40 58 -26 L84 -20 Q60 -12 -58 -18 Z" fill={C.cap2} />
        <circle cx={0} cy={-73} r={6} fill={C.cap2} />
        {/* eyes */}
        {[-24, 24].map((ex, k) => (
          <g key={k} transform={`translate(${ex + 6} ${2}) scale(1 ${op})`}>
            <circle r={eyeR} fill="#fff" />
            <circle cx={lx + 3} cy={ly} r={pr} fill="#111" />
            <circle cx={lx + 6} cy={ly - 4} r={2.6} fill="#fff" />
          </g>
        ))}
        {emo === "worried" || emo === "cold" ? (<g stroke="#fff" strokeWidth={5} strokeLinecap="round">
          <line x1={-40} y1={-30} x2={-14} y2={-38} /><line x1={14} y1={-38} x2={40} y2={-30} /></g>) : null}
        {emo === "worried" && <path d="M-6 40 Q10 30 26 40" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
        {emo === "cold" && <path d="M-8 40 l6 -5 l6 5 l6 -5 l6 5 l6 -5" stroke="#fff" strokeWidth={4} fill="none" />}
        {emo === "happy" && <path d="M-8 32 Q10 50 28 32" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
        {(emo === "shock" || emo === "awe") && <ellipse cx={10} cy={42} rx={9} ry={12} fill="#fff" />}
        {emo === "gasp" && <ellipse cx={10} cy={42} rx={14} ry={9 + Math.abs(Math.sin(f * 0.6)) * 6} fill="#fff" />}
      </g>
    </g>
  );
};

/** Tiny companion: white drone-cube with one cyan eye and a spinning rotor. */
export const Robot: React.FC<{ x: number; y: number; s?: number; f: number; beep?: number; flash?: number; dive?: number }> = ({ x, y, s = 1, f, beep, flash }) => {
  const fy = osc(f, 46, 7);
  const rot = Math.sin(f * 1.7) * 18;
  const glow = beep !== undefined && f >= beep && f < beep + 14;
  return (
    <g transform={`translate(${x} ${y + fy}) scale(${s})`}>
      <ellipse cx={0} cy={-34} rx={rot} ry={3.5} fill="#9aa4ad" />
      <line x1={0} y1={-30} x2={0} y2={-22} stroke="#7d8790" strokeWidth={4} />
      <rect x={-24} y={-22} width={48} height={42} rx={14} fill="#f4f6f7" stroke="#b9c2c9" strokeWidth={3} />
      <rect x={-16} y={-12} width={32} height={18} rx={9} fill="#20262d" />
      <circle cx={2} cy={-3} r={glow ? 8 : 6} fill={glow ? "#9ff3ff" : "#38d6f0"} />
      <rect x={-27} y={-4} width={6} height={12} rx={3} fill="#c7cfd5" /><rect x={21} y={-4} width={6} height={12} rx={3} fill="#c7cfd5" />
      {flash !== undefined && f >= flash && f < flash + 8 && <circle r={90 - (f - flash) * 8} fill="#fff" opacity={0.85 - (f - flash) * 0.1} />}
      {glow && <g transform="translate(14 -70)"><rect x={-8} y={-26} width={92} height={36} rx={8} fill="#1c1f27" stroke={C.gold} strokeWidth={2} />
        <text x={38} y={-1} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={22} fill={C.gold}>BEEP!</text></g>}
    </g>
  );
};

/** Brass time-machine pod with round amber door, gauge and chimney steam. Origin = bottom center. */
export const Pod: React.FC<{ x: number; y: number; s?: number; f: number; open?: number; steam?: boolean }> = ({ x, y, s = 1, f, open = 0, steam = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={130} ry={16} fill="#000" opacity={0.2} />
    {steam && [0, 1, 2].map((k) => { const t = ((f + k * 22) % 66) / 66; return <circle key={k} cx={58 + Math.sin(t * 6 + k) * 10} cy={-300 - t * 90} r={10 + t * 18} fill="#fff" opacity={0.55 * (1 - t)} />; })}
    <rect x={48} y={-300} width={22} height={50} rx={4} fill={C.brass2} />
    <rect x={44} y={-306} width={30} height={10} rx={3} fill={C.brass} />
    <rect x={-90} y={-30} width={22} height={30} rx={4} fill={C.brass2} /><rect x={68} y={-30} width={22} height={30} rx={4} fill={C.brass2} />
    <path d="M-110 -40 Q-118 -230 0 -262 Q118 -230 110 -40 Q110 -18 0 -18 Q-110 -18 -110 -40 Z" fill={C.brass} stroke={C.brass2} strokeWidth={6} />
    <path d="M-84 -60 Q-92 -210 0 -238 Q-60 -200 -62 -60 Z" fill={C.brass3} opacity={0.45} />
    <path d="M-110 -120 Q0 -100 110 -120" stroke={C.brass2} strokeWidth={5} fill="none" />
    {[...Array(9)].map((_, k) => <circle key={k} cx={-100 + k * 25} cy={-112 + Math.abs(k - 4) * -2.2} r={3.5} fill={C.brass2} />)}
    {/* side teal panel + gauge */}
    <rect x={-104} y={-206} width={50} height={70} rx={8} fill={C.teal} stroke={C.brass2} strokeWidth={4} />
    <circle cx={-79} cy={-180} r={14} fill="#f2ead2" stroke={C.brass2} strokeWidth={3} />
    <line x1={-79} y1={-180} x2={-79 + Math.cos(f * 0.08) * 10} y2={-180 + Math.sin(f * 0.08) * 10} stroke={C.red} strokeWidth={3} />
    <circle cx={-90} cy={-150} r={4} fill={C.red} /><circle cx={-70} cy={-150} r={4} fill="#7fe07f" />
    {/* door */}
    <circle cx={14} cy={-150} r={66} fill={C.brass2} />
    <circle cx={14} cy={-150} r={56} fill={C.glow} />
    <circle cx={14} cy={-150} r={56} fill="url(#podGlow)" />
    <g transform={`translate(${14 - 56} -150) scale(${1 - open} 1) translate(${56} 0)`}>
      <circle r={56} fill={C.glow} opacity={0.0} />
      <circle r={56} fill="none" stroke={C.brass2} strokeWidth={8} />
      <line x1={-56} y1={0} x2={56} y2={0} stroke={C.brass2} strokeWidth={6} opacity={0.6} />
      <line x1={0} y1={-56} x2={0} y2={56} stroke={C.brass2} strokeWidth={6} opacity={0.6} />
    </g>
  </g>
);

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
