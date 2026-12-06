// Money & food props: Pizza, PizzaBox, Coin (bitcoin/dollar), CoinRain, CoinPile, Monitor, Chart, Thought, Cash.
import React from 'react';
import { interpolate } from 'remotion';
import { FONT, clamp } from './World';
import { rnd } from './Person';

const GOLD = '#f7b733';

// whole pizza seen from above (slightly squashed for 3/4 view); `missing` slices removed (of 8)
export const Pizza: React.FC<{ x: number; y: number; r?: number; missing?: number; tilt?: number; spin?: number; glow?: boolean }> = ({ x, y, r = 120, missing = 0, tilt = 0.55, spin = 0, glow }) => {
  const slices = Array.from({ length: 8 }).map((_, i) => i).filter((i) => i >= missing);
  const pep = Array.from({ length: 14 }).map((_, i) => ({ a: rnd(i * 3 + 1) * Math.PI * 2, d: 0.25 + rnd(i * 5 + 2) * 0.55 }));
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${tilt})`}>
      {glow && <circle r={r * 1.6} fill="url(#pizzaGlow)" />}
      <defs>
        <radialGradient id="pizzaGlow">
          <stop offset="0" stopColor="#ffd36a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffd36a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={r * 0.12} rx={r * 1.02} ry={r * 1.02} fill="#000" opacity={0.25} />
      <g transform={`rotate(${spin})`}>
        {slices.map((i) => {
          const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
          const p = (a: number, k: number) => `${Math.cos(a) * r * k} ${Math.sin(a) * r * k}`;
          return (
            <g key={i}>
              <path d={`M 0 0 L ${p(a0, 1)} A ${r} ${r} 0 0 1 ${p(a1, 1)} Z`} fill="#d98a3a" />
              <path d={`M 0 0 L ${p(a0, 0.86)} A ${r * 0.86} ${r * 0.86} 0 0 1 ${p(a1, 0.86)} Z`} fill="#f4c542" stroke="#e7a93a" strokeWidth={2} />
              {pep
                .filter((q) => q.a >= a0 + 0.12 && q.a < a1 - 0.12)
                .map((q, j) => (
                  <g key={j}>
                    <circle cx={Math.cos(q.a) * r * q.d} cy={Math.sin(q.a) * r * q.d} r={r * 0.085} fill="#c2362b" />
                    <circle cx={Math.cos(q.a) * r * q.d - r * 0.02} cy={Math.sin(q.a) * r * q.d - r * 0.02} r={r * 0.03} fill="#fff" opacity={0.25} />
                  </g>
                ))}
            </g>
          );
        })}
        <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.35} ry={r * 0.15} fill="#fff" opacity={0.12} />
      </g>
    </g>
  );
};

// single slice (point up), for hands and close-ups
export const Slice: React.FC<{ x: number; y: number; s?: number; rot?: number; bite?: boolean }> = ({ x, y, s = 1, rot = 0, bite }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -30 0 Q 0 -10 30 0 L 0 -78 Z" fill="#f4c542" stroke="#e7a93a" strokeWidth={2} />
    <path d="M -34 2 Q 0 -12 34 2 Q 36 12 30 14 Q 0 4 -30 14 Q -36 12 -34 2 Z" fill="#d98a3a" />
    <circle cx={-6} cy={-26} r={7} fill="#c2362b" />
    <circle cx={9} cy={-44} r={6} fill="#c2362b" />
    <circle cx={4} cy={-12} r={5.5} fill="#c2362b" />
    <path d="M -8 -6 q 2 10 -3 18" stroke="#f4c542" strokeWidth={4} fill="none" strokeLinecap="round" />
    {bite && <circle cx={0} cy={-80} r={14} fill="#000" opacity={0} />}
  </g>
);

// pizza box: open = 0 (closed) .. 1 (lid fully up); content pizza drawn when open
export const PizzaBox: React.FC<{ x: number; y: number; w?: number; open?: number; missing?: number; glow?: boolean; label?: boolean }> = ({ x, y, w = 260, open = 0, missing = 0, glow, label = true }) => {
  const d = w * 0.5; // depth on screen
  const h = w * 0.12;
  const lidH = d * 1.25 * Math.cos(open * Math.PI * 0.5) ;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={w * 0.62} ry={h * 0.8} fill="#000" opacity={0.28} />
      {/* lid (behind, standing up when open) */}
      {open > 0.05 && (
        <g>
          <path d={`M ${-w / 2} ${-h - d} L ${w / 2} ${-h - d} L ${w / 2 - 6} ${-h - d - d * 0.62 * open} L ${-w / 2 + 6} ${-h - d - d * 0.62 * open} Z`} fill="#e8d2a8" />
          <path d={`M ${-w / 2 + 14} ${-h - d - 10} L ${w / 2 - 14} ${-h - d - 10} L ${w / 2 - 18} ${-h - d - d * 0.62 * open + 12} L ${-w / 2 + 18} ${-h - d - d * 0.62 * open + 12} Z`} fill="#d9bf90" />
        </g>
      )}
      {/* base */}
      <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2} 0 L ${-w / 2} 0 Z`} fill="#c9a874" />
      <path d={`M ${-w / 2} ${-h} L ${-w / 2 + 20} ${-h - d} L ${w / 2 - 20} ${-h - d} L ${w / 2} ${-h} Z`} fill={open > 0.05 ? '#a8865a' : '#e8d2a8'} />
      {open > 0.05 && <Pizza x={0} y={-h - d / 2} r={w * 0.36} tilt={0.42} missing={missing} glow={glow} />}
      {/* closed lid top + label */}
      {open <= 0.05 && (
        <g>
          <path d={`M ${-w / 2} ${-h - 2} L ${-w / 2 + 20} ${-h - d} L ${w / 2 - 20} ${-h - d} L ${w / 2} ${-h - 2} Z`} fill="#efdcb5" />
          {label && (
            <g transform={`translate(0 ${-h - d / 2}) scale(1 0.5)`}>
              <circle r={w * 0.17} fill="#d9452b" />
              <text y={w * 0.05} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.14} fill="#fff">
                PIZZA
              </text>
            </g>
          )}
        </g>
      )}
      <rect x={-w / 2} y={-h} width={w} height={3} fill="#fff" opacity={0.25} />
      {lidH < 0 && null}
    </g>
  );
};

// coin: kind 'btc' (gold, ₿) or 'usd' (green $). spin = 0..1 phase (squashes horizontally)
export const Coin: React.FC<{ x: number; y: number; r?: number; kind?: 'btc' | 'usd'; spin?: number; opacity?: number; rot?: number }> = ({ x, y, r = 40, kind = 'btc', spin = 0, opacity = 1, rot = 0 }) => {
  const sx = Math.max(0.12, Math.abs(Math.cos(spin * Math.PI * 2)));
  const c = kind === 'btc' ? GOLD : '#5fbf6b';
  const dk = kind === 'btc' ? '#c98a12' : '#2f8a45';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} 1)`} opacity={opacity}>
      <circle r={r} fill={dk} cx={r * 0.08} cy={r * 0.08} />
      <circle r={r} fill={c} />
      <circle r={r * 0.8} fill="none" stroke={dk} strokeWidth={r * 0.08} />
      <text y={r * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 1.05} fill={dk}>
        {kind === 'btc' ? '₿' : '$'}
      </text>
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.16} fill="#fff" opacity={0.45} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} />
    </g>
  );
};

// coins falling through the frame (scene space); area x0..x1
export const CoinRain: React.FC<{ f: number; x0?: number; x1?: number; n?: number; start?: number; kind?: 'btc' | 'usd'; speed?: number; r?: number }> = ({ f, x0 = 600, x1 = 1320, n = 22, start = 0, kind = 'btc', speed = 9, r = 26 }) => {
  if (f < start) return null;
  const t = f - start;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + rnd(i * 7 + 3) * (x1 - x0);
        const delay = rnd(i * 13 + 1) * 40;
        const y = -80 + (t - delay) * speed * (0.8 + rnd(i + 9) * 0.5);
        if (t < delay) return null;
        const yy = ((y + 80) % 1300) - 80;
        return <Coin key={i} x={x + Math.sin(t / 9 + i) * 10} y={yy} r={r * (0.7 + rnd(i + 4) * 0.6)} kind={kind} spin={t / 30 + rnd(i)} />;
      })}
    </g>
  );
};

// heap of coins growing with `k` (0..1)
export const CoinPile: React.FC<{ x: number; y: number; k: number; w?: number; kind?: 'btc' | 'usd' }> = ({ x, y, k, w = 220, kind = 'btc' }) => {
  const n = Math.floor(60 * k);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const row = Math.floor(Math.sqrt(i * 1.6));
        const spread = w * (1 - row * 0.09);
        const xx = x + (rnd(i * 3) - 0.5) * spread;
        const yy = y - row * 16 - rnd(i * 5) * 6;
        return <ellipse key={i} cx={xx} cy={yy} rx={22} ry={9} fill={kind === 'btc' ? (i % 3 ? '#f7b733' : '#e09b20') : '#5fbf6b'} stroke="#a86f0e" strokeWidth={1.5} />;
      })}
    </g>
  );
};

// desktop monitor with a screen area for children (children drawn in screen-local coords 0..sw, 0..sh)
export const Monitor: React.FC<{ x: number; y: number; sw?: number; sh?: number; children?: React.ReactNode; glow?: string }> = ({ x, y, sw = 300, sh = 190, children, glow = '#7fd3ff' }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={-6} width={40} height={50} fill="#2a2638" />
    <rect x={-70} y={40} width={140} height={14} rx={6} fill="#2a2638" />
    <g transform={`translate(${-sw / 2} ${-sh - 10})`}>
      <rect x={-14} y={-14} width={sw + 28} height={sh + 28} rx={12} fill="#1f1d29" />
      <rect x={0} y={0} width={sw} height={sh} rx={4} fill="#0f1420" />
      <rect x={0} y={0} width={sw} height={sh} rx={4} fill={glow} opacity={0.08} />
      <clipPath id={`mon${x}${y}`}>
        <rect x={0} y={0} width={sw} height={sh} rx={4} />
      </clipPath>
      <g clipPath={`url(#mon${x}${y})`}>{children}</g>
      <rect x={0} y={0} width={sw} height={sh * 0.4} rx={4} fill="#fff" opacity={0.04} />
    </g>
  </g>
);

// rising price chart, k = 0..1 revealed portion; points normalised 0..1
export const Chart: React.FC<{ x: number; y: number; w: number; h: number; k: number; pts: [number, number][]; color?: string }> = ({ x, y, w, h, k, pts, color = '#46e08a' }) => {
  const P = pts.map(([a, b]) => [x + a * w, y - b * h] as [number, number]);
  // cut polyline at k of x-range
  const xe = x + k * w;
  const vis: [number, number][] = [];
  for (let i = 0; i < P.length; i++) {
    if (P[i][0] <= xe) vis.push(P[i]);
    else {
      const a = P[i - 1];
      if (a) {
        const t = (xe - a[0]) / (P[i][0] - a[0]);
        vis.push([xe, a[1] + (P[i][1] - a[1]) * t]);
      }
      break;
    }
  }
  const d = vis.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const last = vis[vis.length - 1];
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={x} x2={x + w} y1={y - (i * h) / 3} y2={y - (i * h) / 3} stroke="#fff" strokeOpacity={0.08} strokeWidth={2} />
      ))}
      {vis.length > 1 && (
        <>
          <path d={`${d} L ${last[0]} ${y} L ${x} ${y} Z`} fill={color} opacity={0.15} />
          <path d={d} stroke={color} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
          <circle cx={last[0]} cy={last[1]} r={13} fill="#fff" />
          <circle cx={last[0]} cy={last[1]} r={22} fill={color} opacity={0.3} />
        </>
      )}
    </g>
  );
};

// thought bubble above a head, content children centred at (0,0)
export const Thought: React.FC<{ x: number; y: number; f: number; start?: number; r?: number; children?: React.ReactNode }> = ({ x, y, f, start = 0, r = 110, children }) => {
  const k = interpolate(f, [start, start + 12], [0, 1], clamp);
  if (k <= 0) return null;
  const bob = Math.sin(f / 14) * 5;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${0.3 + 0.7 * k})`} opacity={k}>
      <circle cx={-r * 0.55} cy={r * 1.35} r={12} fill="#fff" />
      <circle cx={-r * 0.3} cy={r * 1.05} r={20} fill="#fff" />
      {[[-0.5, -0.1, 0.62], [0.45, -0.15, 0.66], [0, -0.45, 0.66], [0, 0.25, 0.7], [-0.7, 0.25, 0.45], [0.75, 0.25, 0.45]].map(([a, b, c], i) => (
        <circle key={i} cx={a * r} cy={b * r} r={c * r} fill="#fff" />
      ))}
      <g transform={`translate(0 ${-r * 0.08})`}>{children}</g>
    </g>
  );
};

// speech-free sign: a little sticker label in scene space
export const Tag: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; rot?: number }> = ({ x, y, text, color = '#ff6a3d', size = 34, rot = -4 }) => {
  const w = text.length * size * 0.62 + 40;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 5} y={-size + 7} width={w} height={size * 1.6} rx={10} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-size} width={w} height={size * 1.6} rx={10} fill={color} />
      <text y={size * 0.28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill="#fff">
        {text}
      </text>
    </g>
  );
};
