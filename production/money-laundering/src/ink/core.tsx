// Ink-doc style core: palette, ink strokes, hatching, wobble filter, small drawing helpers.
// Design space is always 1920x1080; the composition scales it to the render size.
import React from 'react';

export const W = 1920;
export const H = 1080;

export const INK = '#1d1813';
export const PAL = {
  ink: INK,
  paper: '#e9dfc8',
  cream: '#efe4cc',
  grey: '#8d8a80',
  greyD: '#5e5c56',
  greyL: '#b9b4a6',
  teal: '#4f7a78',
  tealD: '#2f4f50',
  tealL: '#86a8a0',
  olive: '#7d7a4a',
  oliveD: '#545232',
  yellow: '#e2b866',
  warm: '#f3d38e',
  brick: '#9a4a36',
  brickD: '#6e3326',
  wood: '#8a5f3c',
  woodD: '#5c3d25',
  woodL: '#b08358',
  green: '#7fa36a',
  cash: '#9fc08a',
  cashD: '#5f8a55',
  red: '#b8463a',
  navy: '#36475e',
  sky: '#9fb7c0',
  night: '#1e2a3a',
  dusk1: '#3a3550',
  dusk2: '#c98a6a',
  skin: ['#f2c9a0', '#e8b98e', '#c98e62', '#9a6844', '#d9b08a', '#c9c3b8'],
};

export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// stroke props
export const S = (w = 3, c = INK): React.SVGProps<SVGElement> => ({ stroke: c, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' } as never);
export const ink = (w = 3) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

// all shared defs: wobble filter, hatch patterns, textures
export const InkDefs: React.FC = () => (
  <defs>
    <filter id="wob" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="wobS" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="1" seed="9" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="blur20"><feGaussianBlur stdDeviation="20" /></filter>
    <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="9" stroke={INK} strokeWidth="1.6" opacity="0.55" />
    </pattern>
    <pattern id="hatchL" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="12" stroke={INK} strokeWidth="1.1" opacity="0.35" />
    </pattern>
    <pattern id="cross" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <line x1="0" y1="0" x2="0" y2="10" stroke={INK} strokeWidth="1.3" opacity="0.5" />
      <line x1="0" y1="0" x2="10" y2="0" stroke={INK} strokeWidth="1.3" opacity="0.4" />
    </pattern>
    <pattern id="brick" width="80" height="40" patternUnits="userSpaceOnUse">
      <path d="M0 0H80M0 20H80M0 40H80M20 0V20M60 0V20M0 20V40M40 20V40" stroke={INK} strokeWidth="1.6" opacity="0.45" fill="none" />
    </pattern>
    <pattern id="tiles" width="90" height="90" patternUnits="userSpaceOnUse">
      <path d="M0 0H90V90" stroke={INK} strokeWidth="1.4" opacity="0.35" fill="none" />
    </pattern>
    <pattern id="boards" width="400" height="34" patternUnits="userSpaceOnUse">
      <path d="M0 0H400M130 0V34M330 0V34" stroke={INK} strokeWidth="1.5" opacity="0.4" fill="none" />
      <path d="M20 12q40 4 80 0M200 22q50 -3 100 1" stroke={INK} strokeWidth="1" opacity="0.2" fill="none" />
    </pattern>
    <pattern id="plaster" width="160" height="160" patternUnits="userSpaceOnUse">
      <path d="M20 30q6 4 14 1M90 70q8 5 18 0M40 120q5 3 12 0M130 140q6 -3 13 1M120 20l6 10" stroke={INK} strokeWidth="1" opacity="0.22" fill="none" />
      <circle cx="70" cy="40" r="1.4" fill={INK} opacity="0.2" />
      <circle cx="140" cy="95" r="1.2" fill={INK} opacity="0.2" />
      <circle cx="25" cy="85" r="1" fill={INK} opacity="0.2" />
    </pattern>
    <pattern id="panel" width="140" height="300" patternUnits="userSpaceOnUse">
      <rect x="12" y="14" width="116" height="272" fill="none" stroke={INK} strokeWidth="1.6" opacity="0.35" />
    </pattern>
    <pattern id="stripes" width="16" height="16" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="16" stroke="#e8e4dc" strokeWidth="1.6" opacity="0.6" />
    </pattern>
    <radialGradient id="vig" cx="50%" cy="50%" r="75%">
      <stop offset="50%" stopColor="#000" stopOpacity="0" />
      <stop offset="100%" stopColor="#0a0806" stopOpacity="0.72" />
    </radialGradient>
    <linearGradient id="gradeTeal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8fa6a6" />
      <stop offset="45%" stopColor="#f4efe6" />
      <stop offset="100%" stopColor="#7d8f8c" />
    </linearGradient>
    <radialGradient id="gradeWarm" cx="50%" cy="42%" r="70%">
      <stop offset="0%" stopColor="#ffd9a0" stopOpacity="0.55" />
      <stop offset="100%" stopColor="#10202a" stopOpacity="0.7" />
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#ffe9b0" stopOpacity="0.85" />
      <stop offset="100%" stopColor="#ffe9b0" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glowG" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#b8f59a" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#b8f59a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glowB" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#bfe7ff" stopOpacity="0.8" />
      <stop offset="100%" stopColor="#bfe7ff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glowR" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#ff7a5a" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#ff7a5a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="headShade" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
      <stop offset="60%" stopColor="#fff" stopOpacity="0" />
      <stop offset="100%" stopColor="#3a2412" stopOpacity="0.28" />
    </radialGradient>
    <linearGradient id="shadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#000" stopOpacity="0" />
      <stop offset="100%" stopColor="#000" stopOpacity="0.35" />
    </linearGradient>
    <linearGradient id="shadeUp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#000" stopOpacity="0.4" />
      <stop offset="100%" stopColor="#000" stopOpacity="0" />
    </linearGradient>
  </defs>
);

// generic glow blob
export const Glow: React.FC<{ x: number; y: number; r: number; o?: number; id?: string }> = ({ x, y, r, o = 1, id = 'glow' }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r} fill={`url(#${id})`} opacity={o} />
);

// soft contact shadow
export const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.28 }) => (
  <ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill="#000" opacity={o} />
);

// rectangle with ink outline and optional hatched shading on one side
export const Box: React.FC<{ x: number; y: number; w: number; h: number; fill: string; sw?: number; r?: number; hatch?: 'r' | 'b' | 'all' | 'none'; tex?: string; o?: number }> = ({ x, y, w, h, fill, sw = 3, r = 2, hatch = 'none', tex, o = 1 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
    {tex && <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${tex})`} />}
    {hatch === 'r' && <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} fill="url(#hatchL)" />}
    {hatch === 'b' && <rect x={x} y={y + h * 0.7} width={w} height={h * 0.3} fill="url(#hatchL)" />}
    {hatch === 'all' && <rect x={x} y={y} width={w} height={h} fill="url(#hatchL)" />}
    <rect x={x} y={y} width={w} height={h} rx={r} fill="none" {...ink(sw)} />
  </g>
);

// polygon helper
export const Poly: React.FC<{ pts: number[]; fill: string; sw?: number; o?: number; hatch?: boolean }> = ({ pts, fill, sw = 3, o = 1, hatch }) => {
  const d = pts.reduce((s, v, i) => s + (i % 2 === 0 ? `${i === 0 ? 'M' : 'L'}${v} ` : `${v} `), '') + 'Z';
  return (
    <g opacity={o}>
      <path d={d} fill={fill} />
      {hatch && <path d={d} fill="url(#hatchL)" />}
      <path d={d} fill="none" {...ink(sw)} />
    </g>
  );
};

export type SceneCtx = { f: number; d: number; t: number; o: Record<string, unknown> };
