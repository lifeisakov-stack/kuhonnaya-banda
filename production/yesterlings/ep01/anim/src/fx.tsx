import React from "react";
import { Easing, interpolate } from "remotion";
import { P, osc, rnd } from "./lib";

/* Emotion / acting FX. All coordinates are in the Bean's local 170×190 box unless noted. */

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = Easing.bezier(0.34, 1.56, 0.64, 1);

/** Text glyph that must not be mirrored when the character faces left. */
const Glyph: React.FC<{ x: number; y: number; facing: number; children: React.ReactNode }> = ({ x, y, facing, children }) => (
  <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>{children}</g>
);

/** "!" pop above the head. t = frames since trigger. */
export const Exclaim: React.FC<{ t: number; facing: number; q?: boolean }> = ({ t, facing, q }) => {
  if (t < 0 || t > 34) return null;
  const s = interpolate(t, [0, 6], [0, 1], { ...C, easing: back });
  const o = interpolate(t, [26, 34], [1, 0], C);
  const wob = osc(t, 10, 6);
  return (<Glyph x={140} y={-6} facing={facing}>
    <g transform={`scale(${s}) rotate(${wob + 10})`} opacity={o}>
      <text x={0} y={0} fontSize={84} textAnchor="middle" fill={q ? P.ink : P.red} stroke="#fff" strokeWidth={6} paintOrder="stroke" style={{ fontFamily: "Anton, Impact, sans-serif" }}>{q ? "?" : "!"}</text>
    </g>
  </Glyph>);
};

/** Radiating speed/shock lines around the head. */
export const ShockLines: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0 || t > 14) return null;
  const o = interpolate(t, [0, 2, 14], [0, 1, 0], C);
  const r0 = 70 + t * 4;
  return (<g opacity={o}>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      return <line key={i} x1={85 + Math.cos(a) * r0} y1={92 + Math.sin(a) * r0} x2={85 + Math.cos(a) * (r0 + 34)} y2={92 + Math.sin(a) * (r0 + 34)} stroke={P.ink} strokeWidth={5} strokeLinecap="round" />;
    })}
  </g>);
};

/** Falling sweat drops (scared). f = frame. */
export const Sweat: React.FC<{ f: number; seed?: number }> = ({ f, seed = 0 }) => (<g>
  {[0, 1].map((i) => {
    const per = 26;
    const t = ((f + seed * 7 + i * 13) % per) / per;
    const x = i ? 128 : 40;
    const y = 62 + t * 70;
    return <path key={i} d={`M${x} ${y - 12} Q${x + 7} ${y} ${x} ${y + 5} Q${x - 7} ${y} ${x} ${y - 12}Z`} fill="#bfe6ff" stroke={P.ink} strokeWidth={2.5} opacity={1 - t * 0.6} />;
  })}
  <path d="M124 58 Q134 74 124 80 Q114 74 124 58Z" fill="#bfe6ff" stroke={P.ink} strokeWidth={3} />
</g>);

/** Tear streams + drops (sad). */
export const Tears: React.FC<{ f: number; seed?: number; amt?: number }> = ({ f, seed = 0, amt = 1 }) => (<g opacity={amt}>
  {[70, 100].map((x, i) => {
    const t = ((f + seed * 5 + i * 9) % 22) / 22;
    return <g key={i}>
      <path d={`M${x} 100 Q${x - 2} 112 ${x} 122`} stroke="#8fd0ff" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={x + (i ? 3 : -3)} cy={118 + t * 60} rx={3.5} ry={5} fill="#8fd0ff" opacity={1 - t} />
    </g>;
  })}
</g>);

/** Anger: pulsing vein mark + steam puffs from the head. */
export const Anger: React.FC<{ f: number; seed?: number }> = ({ f, seed = 0 }) => {
  const p = 1 + Math.abs(osc(f, 10, 0.18, seed));
  return (<g>
    <g transform={`translate(122 52) scale(${p})`}>
      <path d="M-12 -4 Q-4 -4 -4 -12 M4 -12 Q4 -4 12 -4 M12 4 Q4 4 4 12 M-4 12 Q-4 4 -12 4" stroke={P.red} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </g>
    {[0, 1].map((i) => {
      const t = ((f + seed * 3 + i * 18) % 36) / 36;
      const side = i ? 1 : -1;
      return <circle key={i} cx={85 + side * (44 + t * 30)} cy={30 - t * 60} r={8 + t * 16} fill="#fff" opacity={(1 - t) * 0.85} stroke={P.ink} strokeWidth={2} strokeOpacity={(1 - t) * 0.6} />;
    })}
  </g>);
};

/** Sparkles (happy take). */
export const Sparkles: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0 || t > 22) return null;
  return (<g>
    {[[10, 40], [160, 30], [150, 120], [20, 130]].map(([x, y], i) => {
      const s = interpolate(t, [i * 2, i * 2 + 6, 22], [0, 1.1, 0], C);
      return <path key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${t * 8})`} d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4Z" fill="#ffd94a" stroke={P.ink} strokeWidth={2.5} />;
    })}
  </g>);
};

/** Floating Zzz (sleep). */
export const Zzz: React.FC<{ f: number; facing: number }> = ({ f, facing }) => (<g>
  {[0, 1, 2].map((i) => {
    const t = ((f + i * 20) % 60) / 60;
    return <Glyph key={i} x={120 + t * 40} y={40 - t * 80} facing={facing}>
      <text fontSize={26 + t * 22} fill={P.ink} opacity={1 - t} style={{ fontFamily: "Anton, Impact, sans-serif" }}>Z</text>
    </Glyph>;
  })}
</g>);

/** Dust puff at the feet (landing, stomp). t = frames since impact. */
export const Dust: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0 || t > 16) return null;
  const k = t / 16;
  return (<g opacity={1 - k}>
    {[-1, 1].map((side) => [0, 1, 2].map((j) => (
      <circle key={`${side}${j}`} cx={85 + side * (40 + k * (50 + j * 22))} cy={208 - j * 8 - k * 14} r={(10 - j * 2) * (0.6 + k)} fill="#efe4cf" stroke={P.ink} strokeWidth={2.5} />
    )))}
  </g>);
};

/** Small "poof" cloud — used when something vanishes. Screen coords. */
export const Poof: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t < 0 || t > 18) return null;
  const k = t / 18;
  return (<g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k * k}>
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2;
      const r = 20 + k * 70;
      return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.7} r={(26 + rnd(i) * 14) * (0.5 + k * 0.7)} fill="#f3eadb" stroke={P.ink} strokeWidth={4} />;
    })}
  </g>);
};
