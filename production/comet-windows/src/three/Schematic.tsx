// "Blueprint" insert on a cream grid (v11 style): force lines flowing through a plate with a hole/notch.
// Streamlines of potential flow around a superellipse hole: psi = y * (1 - a^2 / r^2), r = (|x|^p + |y|^p)^(1/p)
// p=2 round hole, p=7 square hole, mode 'notch' = V-notch on the top edge.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

type Mode = 'round' | 'square' | 'notch';
const U = 105; // px per unit
const CX = 540;
const CY = 720;

const rNorm = (x: number, y: number, p: number) => Math.pow(Math.pow(Math.abs(x), p) + Math.pow(Math.abs(y), p), 1 / p);

function streamline(c: number, p: number, a: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let x = -4.6; x <= 4.6; x += 0.05) {
    // find y > 0 outside the hole with y(1-a²/r²) = c
    let lo = 0.0001;
    // start lo just outside the hole boundary at this x
    if (Math.abs(x) < a) {
      let l = 0, h = a * 1.5;
      for (let i = 0; i < 30; i++) {
        const m = (l + h) / 2;
        if (rNorm(x, m, p) < a) l = m;
        else h = m;
      }
      lo = h + 1e-4;
    }
    const g = (y: number) => y * (1 - (a * a) / Math.pow(rNorm(x, y, p), 2)) - c;
    let hi = 8;
    if (g(lo) > 0) {
      pts.push([x, lo]);
      continue;
    }
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (g(m) < 0) lo = m;
      else hi = m;
    }
    pts.push([x, (lo + hi) / 2]);
  }
  return pts;
}

const path = (pts: [number, number][], sy: number, oy = 0) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(CX + x * U).toFixed(1)},${(CY - sy * (y + oy) * U).toFixed(1)}`).join(' ');

export const Schematic: React.FC<{ mode: Mode; d: number; label?: string }> = ({ mode, d, label }) => {
  const f = useCurrentFrame();
  const p = mode === 'round' ? 2 : mode === 'square' ? 7 : 1.15;
  const a = mode === 'notch' ? 1.25 : 1.15;
  const draw = interpolate(f, [0, Math.min(24, d * 0.5)], [0, 1], { extrapolateRight: 'clamp' });
  const hot = mode === 'round' ? '#f0a03c' : '#ff2d2d';
  const pulse = 0.6 + 0.4 * Math.sin(f / 3.5);
  const levels = mode === 'notch' ? [0.06, 0.25, 0.5, 0.8, 1.15, 1.55, 2.0, 2.5] : [0.05, 0.22, 0.45, 0.75, 1.1, 1.5, 2.0];
  const top = 3.0; // plate top edge (units) for notch mode
  const lines: string[] = [];
  levels.forEach((c) => {
    const pts = streamline(c, p, a);
    if (mode === 'notch') {
      // flow below a hole centred on the top edge: mirror downward
      lines.push(path(pts.map(([x, y]) => [x, top - y] as [number, number]).filter(([, y]) => y > -3.0), 1));
    } else {
      lines.push(path(pts, 1));
      lines.push(path(pts, -1));
    }
  });
  const holeShape = () => {
    if (mode === 'round') return <circle cx={CX} cy={CY} r={a * U} />;
    if (mode === 'square') {
      const s = a * Math.pow(2, -1 / p) * U * 1.02;
      return <rect x={CX - s} y={CY - s} width={2 * s} height={2 * s} rx={6} />;
    }
    const tipY = CY - (top - a * 0.97) * U;
    return <polygon points={`${CX - a * U * 0.9},${CY - top * U - 4} ${CX + a * U * 0.9},${CY - top * U - 4} ${CX},${tipY}`} />;
  };
  const hots: [number, number][] =
    mode === 'round'
      ? [
          [CX, CY - a * U],
          [CX, CY + a * U],
        ]
      : mode === 'square'
        ? [-1, 1].flatMap((sx) => [-1, 1].map((sy) => [CX + sx * a * Math.pow(2, -1 / p) * U, CY + sy * a * Math.pow(2, -1 / p) * U] as [number, number]))
        : [[CX, CY - (top - a * 0.97) * U]];
  const plateTop = CY - 3.0 * U;
  return (
    <AbsoluteFill style={{ background: '#f4ecd9' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse">
            <path d="M54 0H0V54" fill="none" stroke="#e2d5b8" strokeWidth="2" />
          </pattern>
          <radialGradient id="hot">
            <stop offset="0" stopColor={hot} stopOpacity="0.95" />
            <stop offset="1" stopColor={hot} stopOpacity="0" />
          </radialGradient>
          <clipPath id="plate">
            <rect x={CX - 4.6 * U} y={plateTop} width={9.2 * U} height={CY + 3.0 * U - plateTop} />
          </clipPath>
        </defs>
        <rect width="1080" height="1920" fill="url(#grid)" />
        {/* plate */}
        <rect x={CX - 4.6 * U} y={plateTop} width={9.2 * U} height={CY + 3.0 * U - plateTop} rx="10" fill="#cfd8e3" stroke="#17161c" strokeWidth="8" />
        <g fill="#f4ecd9" stroke="#17161c" strokeWidth="8">{holeShape()}</g>
        {/* force lines */}
        <g clipPath="url(#plate)" fill="none" strokeLinecap="round">
          {lines.map((dp, i) => (
            <path key={i} d={dp} stroke="#2b5fb8" strokeWidth="7" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={0.9} />
          ))}
          {lines.map((dp, i) => (
            <path key={`m${i}`} d={dp} stroke="#ffffff" strokeWidth="5" pathLength={100} strokeDasharray="2 10" strokeDashoffset={-f * 0.9} opacity={draw} />
          ))}
        </g>
        {/* stress hot spots */}
        {hots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={(mode === 'round' ? 55 : 95) * pulse * draw} fill="url(#hot)" />
        ))}
        {/* pull arrows */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${CX + s * 4.62 * U},${(plateTop + CY + 3.0 * U) / 2})`}>
            <path d={`M${-s * 30},0 L${s * 10},0`} stroke="#17161c" strokeWidth="12" />
            <path d={`M${s * 34},0 L${s * 4},-26 L${s * 4},26 Z`} fill="#17161c" />
          </g>
        ))}
        {label && (
          <text x={CX} y={plateTop - 60} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={70} fill="#17161c">
            {label}
          </text>
        )}
      </svg>
    </AbsoluteFill>
  );
};
