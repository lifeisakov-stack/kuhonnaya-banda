import React from 'react';
import { interpolate, Easing } from 'remotion';
import { rnd } from './Person';

const dark = (c: string, k = 0.25) => {
  const h = c.replace('#', '');
  const v = [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k)));
  return '#' + v.map((n) => n.toString(16).padStart(2, '0')).join('');
};

export const W = 1920;
export const H = 1080;
import { SW, SH, KS } from '../format';
export const FONT = 'Montserrat, Arial, sans-serif';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
export const pop = (f: number, start: number, dur = 10) => {
  const k = interpolate(f, [start, start + dur], [0, 1], clamp);
  return k === 0 ? 0 : 1 + Math.sin(k * Math.PI) * 0.18 * (1 - k) + (k - 1) * 0;
};

// ---------- palettes
export const P = {
  nightSky: ['#232046', '#4a3a6b', '#7a4f73'],
  dusk: ['#3a2f5c', '#9a5a6e', '#e59a6a'],
  day: ['#7fb6c9', '#b7d7d6', '#f1dcc0'],
  wallTeal: '#3f6f6c',
  wallWarm: '#b98a62',
  wallPurple: '#5a4a7a',
  floor: '#6b4a3a',
};

// soft cartoon cloud made of overlapping puffs with a flat-ish shaded base
export const Cloud: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number; seed?: number }> = ({ x, y, s = 1, color = '#ffffff', opacity = 0.9, seed = 1 }) => {
  const puffs = [
    [-90, 0, 46], [-40, -26, 60], [20, -34, 66], [80, -14, 52], [120, 6, 38], [-130, 10, 32],
  ].map(([px, py, r], i) => [px, py + (rnd(seed + i) - 0.5) * 10, r * (0.85 + rnd(seed * 3 + i) * 0.3)]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {puffs.map(([px, py, r], i) => <circle key={`s${i}`} cx={px + 6} cy={py + 10} r={r} fill="#000" opacity={0.06} />)}
      {puffs.map(([px, py, r], i) => <circle key={i} cx={px} cy={py} r={r} fill={color} />)}
      <rect x={-160} y={4} width={300} height={44} rx={22} fill={color} />
      {puffs.map(([px, py, r], i) => <circle key={`h${i}`} cx={px - r * 0.25} cy={py - r * 0.3} r={r * 0.55} fill="#fff" opacity={0.25} />)}
      <rect x={-150} y={30} width={280} height={16} rx={8} fill="#000" opacity={0.07} />
    </g>
  );
};

export const Sky: React.FC<{ colors: string[]; id: string; stars?: boolean; frame?: number; clouds?: number }> = ({ colors, id, stars, frame = 0, clouds }) => {
  const nClouds = clouds ?? (stars ? 3 : 5);
  const night = !!stars;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {colors.map((c, i) => (
            <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity={0.14} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      {stars &&
        Array.from({ length: 110 }).map((_, i) => {
          const big = rnd(i + 5) > 0.88;
          const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(frame / (14 + rnd(i) * 18) + i * 1.7));
          const cx = rnd(i) * W;
          const cy = rnd(i + 99) * H * 0.6;
          return big ? (
            <g key={i} opacity={tw}>
              <circle cx={cx} cy={cy} r={6} fill="#fff" opacity={0.12} />
              <path d={`M ${cx - 7} ${cy} L ${cx + 7} ${cy} M ${cx} ${cy - 7} L ${cx} ${cy + 7}`} stroke="#fff" strokeWidth={1.4} strokeLinecap="round" />
              <circle cx={cx} cy={cy} r={2.2} fill="#fff" />
            </g>
          ) : (
            <circle key={i} cx={cx} cy={cy} r={0.8 + rnd(i + 5) * 1.6} fill="#fff" opacity={tw * 0.8} />
          );
        })}
      {Array.from({ length: nClouds }).map((_, i) => {
        const sp = 0.25 + rnd(i + 40) * 0.35;
        const span = W + 700;
        const cx = (((rnd(i + 31) * span + frame * sp) % span) + span) % span - 350;
        const cy = 90 + rnd(i + 17) * 300;
        return (
          <Cloud key={`c${i}`} x={cx} y={cy} s={0.55 + rnd(i + 3) * 0.6} seed={i * 7}
            color={night ? '#8a7fb0' : '#fff6ee'} opacity={night ? 0.16 : 0.55 + rnd(i) * 0.25} />
        );
      })}
    </g>
  );
};

export const Moon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 46 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 3} fill="#fff6d8" opacity={0.05} />
    <circle cx={x} cy={y} r={r * 2} fill="#fff6d8" opacity={0.08} />
    <circle cx={x} cy={y} r={r * 1.35} fill="#fff6d8" opacity={0.12} />
    <circle cx={x} cy={y} r={r} fill="#fff3cf" />
    <circle cx={x + r * 0.2} cy={y + r * 0.15} r={r} fill="#e9d9a8" opacity={0.35} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} fill="#e2cf98" opacity={0.7} />
    <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.16} fill="#e2cf98" opacity={0.7} />
    <circle cx={x + r * 0.1} cy={y - r * 0.45} r={r * 0.1} fill="#e2cf98" opacity={0.7} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.5} fill="#fff" opacity={0.18} />
  </g>
);

export const Sun: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 90 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.6} fill="#ffd39a" opacity={0.08} />
    <circle cx={x} cy={y} r={r * 1.7} fill="#ffd39a" opacity={0.14} />
    <circle cx={x} cy={y} r={r * 1.2} fill="#ffe2b0" opacity={0.22} />
    <circle cx={x} cy={y} r={r} fill="#ffcf86" />
    <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.6} fill="#fff1c8" opacity={0.45} />
  </g>
);

export const Buildings: React.FC<{ y: number; color: string; seed?: number; lit?: number; h?: number; windowColor?: string }> = ({
  y,
  color,
  seed = 1,
  lit = 0.4,
  h = 1,
  windowColor = '#ffd27a',
}) => {
  const els: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < W + 40) {
    const bw = 120 + rnd(seed * 31 + i) * 170;
    const bh = (180 + rnd(seed * 17 + i) * 330) * h;
    const top = y - bh;
    const kind = Math.floor(rnd(seed * 5 + i) * 4);
    // body + right-side shade + roof cap
    els.push(<rect key={`b${i}`} x={x} y={top} width={bw} height={bh + 400} fill={color} />);
    els.push(<rect key={`bs${i}`} x={x + bw - 14} y={top} width={14} height={bh + 400} fill="#000" opacity={0.14} />);
    els.push(<rect key={`bl${i}`} x={x} y={top} width={5} height={bh + 400} fill="#fff" opacity={0.06} />);
    els.push(<rect key={`rc${i}`} x={x - 4} y={top - 8} width={bw + 8} height={10} rx={2} fill={color} />);
    els.push(<rect key={`rch${i}`} x={x - 4} y={top - 8} width={bw + 8} height={3} fill="#fff" opacity={0.1} />);
    if (kind === 0) els.push(<g key={`ant${i}`}><rect x={x + bw * 0.7} y={top - 60} width={4} height={52} fill={color} /><circle cx={x + bw * 0.7 + 2} cy={top - 62} r={4} fill="#ff5a4a" opacity={0.85} /></g>);
    if (kind === 1) els.push(<g key={`wt${i}`} fill={color}><rect x={x + bw * 0.2} y={top - 46} width={44} height={34} rx={4} /><rect x={x + bw * 0.2 + 6} y={top - 14} width={4} height={8} /><rect x={x + bw * 0.2 + 34} y={top - 14} width={4} height={8} /></g>);
    if (kind === 2) els.push(<rect key={`hut${i}`} x={x + bw * 0.55} y={top - 30} width={bw * 0.3} height={24} fill={color} />);
    const cols = Math.floor((bw - 20) / 44);
    const rows = Math.floor((bh - 20) / 60);
    const pad = (bw - cols * 44) / 2 + 12;
    for (let r = 0; r < rows; r++) {
      els.push(<rect key={`lg${i}-${r}`} x={x} y={top + 62 + r * 60} width={bw} height={3} fill="#000" opacity={0.08} />);
      for (let c = 0; c < cols; c++) {
        const on = rnd(seed * 7 + i * 100 + r * 13 + c) < lit;
        const wx = x + pad + c * 44;
        const wy = top + 22 + r * 60;
        els.push(
          <g key={`w${i}-${r}-${c}`}>
            <rect x={wx - 2} y={wy - 2} width={24} height={34} rx={2} fill="#000" opacity={0.18} />
            <rect x={wx} y={wy} width={20} height={30} rx={1.5} fill={on ? windowColor : '#0d0b18'} opacity={on ? 0.9 : 0.35} />
            {on && <rect x={wx} y={wy} width={20} height={11} fill="#fff" opacity={0.18} />}
            {on && rnd(i * 31 + r * 7 + c) > 0.6 && <rect x={wx} y={wy} width={8} height={30} fill="#000" opacity={0.18} />}
            <rect x={wx - 2} y={wy + 30} width={24} height={3} fill="#fff" opacity={0.07} />
          </g>
        );
      }
    }
    x += bw + 6;
    i++;
  }
  return <g>{els}</g>;
};

export const Ground: React.FC<{ y: number; color: string; line?: string }> = ({ y, color, line }) => {
  const id = `gr${Math.round(y)}${color.replace('#', '')}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity={0.35} />
        </linearGradient>
      </defs>
      <rect x={-100} y={y} width={W + 200} height={H - y + 200} fill={color} />
      <rect x={-100} y={y} width={W + 200} height={H - y + 200} fill={`url(#${id})`} opacity={0.6} />
      <rect x={-100} y={y} width={W + 200} height={3} fill="#fff" opacity={0.08} />
      {line && <rect x={-100} y={y} width={W + 200} height={8} fill={line} />}
    </g>
  );
};

// asphalt road with kerbs, edge lines and moving dashed centre line
export const Road: React.FC<{ y: number; h?: number; frame?: number; speed?: number; color?: string; kerb?: string }> = ({ y, h = 180, frame = 0, speed = 14, color = '#3c3446', kerb = '#8a7f8e' }) => {
  const off = ((frame * speed) % 240 + 240) % 240;
  return (
    <g>
      <rect x={-100} y={y - 16} width={W + 200} height={16} fill={kerb} />
      <rect x={-100} y={y - 16} width={W + 200} height={4} fill="#fff" opacity={0.18} />
      <rect x={-100} y={y} width={W + 200} height={h} fill={color} />
      <rect x={-100} y={y} width={W + 200} height={h * 0.35} fill="#000" opacity={0.12} />
      {Array.from({ length: 60 }).map((_, i) => (
        <circle key={i} cx={((rnd(i) * W * 1.2 - off * 0.0) % W)} cy={y + 10 + rnd(i + 3) * (h - 20)} r={1 + rnd(i + 7) * 2} fill="#fff" opacity={0.05} />
      ))}
      <rect x={-100} y={y + 8} width={W + 200} height={4} fill="#f2e3a8" opacity={0.55} />
      <rect x={-100} y={y + h - 12} width={W + 200} height={4} fill="#fff" opacity={0.35} />
      {Array.from({ length: 11 }).map((_, i) => (
        <rect key={`d${i}`} x={i * 240 - off - 60} y={y + h / 2 - 5} width={120} height={10} rx={3} fill="#f2e3a8" opacity={0.9} />
      ))}
      <rect x={-100} y={y + h} width={W + 200} height={10} fill={kerb} />
    </g>
  );
};

export const StreetLamp: React.FC<{ x: number; y: number; on?: boolean }> = ({ x, y, on = true }) => (
  <g>
    {on && <ellipse cx={x + 44} cy={y} rx={170} ry={30} fill="#ffe3a0" opacity={0.16} />}
    {on && <path d={`M ${x + 44} ${y - 300} L ${x - 70} ${y} L ${x + 158} ${y} Z`} fill="#ffe3a0" opacity={0.09} />}
    <rect x={x - 12} y={y - 16} width={24} height={16} rx={3} fill="#1d1a2a" />
    <rect x={x - 5} y={y - 310} width={10} height={300} fill="#1d1a2a" />
    <rect x={x - 3} y={y - 300} width={3} height={280} fill="#fff" opacity={0.08} />
    <path d={`M ${x} ${y - 308} q 22 -24 46 -8`} stroke="#1d1a2a" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d={`M ${x + 28} ${y - 314} L ${x + 62} ${y - 314} L ${x + 56} ${y - 300} L ${x + 34} ${y - 300} Z`} fill="#2a2638" />
    <ellipse cx={x + 45} cy={y - 299} rx={12} ry={4} fill={on ? '#fff3c6' : '#444'} />
    {on && <circle cx={x + 45} cy={y - 298} r={22} fill="#ffe9b0" opacity={0.18} />}
  </g>
);

// ---------- interior
export const Room: React.FC<{ wall: string; floor?: string; trim?: string }> = ({ wall, floor = P.floor, trim = '#00000033' }) => (
  <g>
    <rect width={W} height={H} fill={wall} />
    <rect y={0} width={W} height={H} fill="url(#roomShade)" />
    <defs>
      <radialGradient id="roomShade" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#fff" stopOpacity={0.12} />
        <stop offset="1" stopColor="#000" stopOpacity={0.25} />
      </radialGradient>
    </defs>
    <rect y={820} width={W} height={20} fill={trim} />
    <rect y={840} width={W} height={260} fill={floor} />
  </g>
);

export const Window: React.FC<{ x: number; y: number; w?: number; h?: number; sky?: string; frameColor?: string; moon?: boolean; blinds?: boolean }> = ({
  x,
  y,
  w = 260,
  h = 300,
  sky = '#2a2a55',
  frameColor = '#e9dcc7',
  moon,
  blinds,
}) => {
  const id = `win${x}${y}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={4} fill="#000" opacity={0.12} />
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={3} fill={frameColor} />
      <rect x={x} y={y} width={w} height={h} fill={sky} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} opacity={0.5} />
      {moon && <circle cx={x + w * 0.7} cy={y + h * 0.3} r={30} fill="#fff3cf" opacity={0.25} />}
      {moon && <circle cx={x + w * 0.7} cy={y + h * 0.3} r={22} fill="#fff3cf" />}
      {!moon && <Cloud x={x + w * 0.35} y={y + h * 0.35} s={0.35} opacity={0.6} />}
      <path d={`M ${x + 20} ${y + h - 20} L ${x + w * 0.45} ${y + 20}`} stroke="#fff" strokeOpacity={0.18} strokeWidth={14} />
      <path d={`M ${x + 50} ${y + h - 10} L ${x + w * 0.55} ${y + 40}`} stroke="#fff" strokeOpacity={0.1} strokeWidth={6} />
      {blinds
        ? Array.from({ length: Math.floor(h / 22) }).map((_, i) => <rect key={i} x={x} y={y + i * 22} width={w} height={14} fill="#e8dcc4" opacity={0.95} />)
        : null}
      <rect x={x + w / 2 - 5} y={y} width={10} height={h} fill={frameColor} />
      <rect x={x} y={y + h / 2 - 5} width={w} height={10} fill={frameColor} />
      <rect x={x - 22} y={y + h + 8} width={w + 44} height={14} rx={3} fill={frameColor} />
      <rect x={x - 22} y={y + h + 18} width={w + 44} height={5} fill="#000" opacity={0.15} />
    </g>
  );
};

// wooden bed: headboard (left), mattress, pillow, blanket with folds, footboard (right). x = left edge, y = floor
export const Bed: React.FC<{ x: number; y: number; color?: string; noBlanket?: boolean }> = ({ x, y, color = '#3a7f8c', noBlanket }) => (
  <g>
    <ellipse cx={x + 240} cy={y + 6} rx={260} ry={14} fill="#000" opacity={0.25} />
    {/* headboard */}
    <path d={`M ${x} ${y} L ${x} ${y - 150} Q ${x} ${y - 172} ${x + 22} ${y - 172} L ${x + 30} ${y - 172} Q ${x + 44} ${y - 172} ${x + 44} ${y - 150} L ${x + 44} ${y} Z`} fill="#6b4530" />
    <rect x={x + 8} y={y - 160} width={8} height={150} rx={4} fill="#fff" opacity={0.1} />
    <rect x={x + 30} y={y - 160} width={6} height={150} rx={3} fill="#000" opacity={0.15} />
    {/* frame + legs */}
    <rect x={x + 40} y={y - 40} width={430} height={26} rx={6} fill="#7a5236" />
    <rect x={x + 40} y={y - 40} width={430} height={5} rx={2} fill="#fff" opacity={0.12} />
    <rect x={x + 60} y={y - 16} width={16} height={16} fill="#5b3a2a" />
    <rect x={x + 430} y={y - 16} width={16} height={16} fill="#5b3a2a" />
    {/* mattress */}
    <rect x={x + 42} y={y - 78} width={424} height={42} rx={14} fill="#efe9dc" />
    <rect x={x + 42} y={y - 48} width={424} height={10} rx={5} fill="#000" opacity={0.08} />
    {/* pillow */}
    <path d={`M ${x + 52} ${y - 80} Q ${x + 50} ${y - 112} ${x + 90} ${y - 110} Q ${x + 140} ${y - 112} ${x + 138} ${y - 80} Q ${x + 95} ${y - 72} ${x + 52} ${y - 80} Z`} fill="#ffffff" />
    <path d={`M ${x + 64} ${y - 98} Q ${x + 95} ${y - 106} ${x + 126} ${y - 98}`} stroke="#d9d3c6" strokeWidth={3} fill="none" />
    {!noBlanket && (
      <g>
        <path d={`M ${x + 120} ${y - 86} Q ${x + 300} ${y - 92} ${x + 470} ${y - 84} L ${x + 476} ${y - 30} Q ${x + 300} ${y - 22} ${x + 116} ${y - 30} Z`} fill={color} />
        <path d={`M ${x + 120} ${y - 86} L ${x + 170} ${y - 86} L ${x + 168} ${y - 30} L ${x + 116} ${y - 30} Z`} fill="#fff" opacity={0.22} />
        <path d={`M ${x + 230} ${y - 80} q 20 30 10 48 M ${x + 360} ${y - 82} q 16 26 6 48`} stroke="#000" strokeOpacity={0.15} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    )}
    {/* footboard */}
    <path d={`M ${x + 456} ${y} L ${x + 456} ${y - 104} Q ${x + 456} ${y - 118} ${x + 470} ${y - 118} L ${x + 476} ${y - 118} Q ${x + 490} ${y - 118} ${x + 490} ${y - 104} L ${x + 490} ${y} Z`} fill="#6b4530" />
    <rect x={x + 462} y={y - 110} width={6} height={100} rx={3} fill="#fff" opacity={0.1} />
  </g>
);

export const Lamp: React.FC<{ x: number; y: number; on?: boolean }> = ({ x, y, on = true }) => (
  <g>
    {on && <path d={`M ${x} ${y} L ${x - 260} ${y + 520} L ${x + 260} ${y + 520} Z`} fill="#fff1c2" opacity={0.12} />}
    <line x1={x} y1={0} x2={x} y2={y - 30} stroke="#1d1a2a" strokeWidth={4} />
    <path d={`M ${x - 40} ${y} L ${x - 20} ${y - 34} L ${x + 20} ${y - 34} L ${x + 40} ${y} Z`} fill="#2b2838" />
    <ellipse cx={x} cy={y} rx={22} ry={6} fill={on ? '#fff3c6' : '#555'} />
  </g>
);

export const TV: React.FC<{ x: number; y: number; w?: number; h?: number; children?: React.ReactNode; glow?: boolean }> = ({ x, y, w = 420, h = 260, children, glow = true }) => (
  <g>
    {glow && <rect x={x - 40} y={y - 40} width={w + 80} height={h + 80} rx={40} fill="#9fd8ff" opacity={0.08} />}
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={12} fill="#1b1a24" />
    <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} fill="#20314a" />
      {children}
    </svg>
    <rect x={x + w / 2 - 50} y={y + h + 14} width={100} height={14} fill="#1b1a24" />
  </g>
);

export const Door: React.FC<{ x: number; y: number; color?: string; open?: number }> = ({ x, y, color = '#5a3b2c', open = 0 }) => {
  const dw = 160 * (1 - open * 0.8);
  return (
    <g>
      <rect x={x - 16} y={y - 336} width={192} height={346} rx={3} fill="#e9e2d4" opacity={0.85} />
      <rect x={x - 8} y={y - 328} width={176} height={338} fill="#2a1d18" />
      <rect x={x} y={y - 320} width={dw} height={320} fill={color} />
      <rect x={x + dw * 0.12} y={y - 300} width={dw * 0.76} height={120} rx={4} fill="#000" opacity={0.12} />
      <rect x={x + dw * 0.12} y={y - 160} width={dw * 0.76} height={140} rx={4} fill="#000" opacity={0.12} />
      <rect x={x} y={y - 320} width={6} height={320} fill="#fff" opacity={0.1} />
      <circle cx={x + dw * 0.85} cy={y - 160} r={9} fill="#e2b453" />
      <circle cx={x + dw * 0.85 - 2} cy={y - 162} r={3} fill="#fff" opacity={0.6} />
    </g>
  );
};

export const Table: React.FC<{ x: number; y: number; w?: number; color?: string }> = ({ x, y, w = 300, color = '#7a5236' }) => (
  <g>
    <rect x={x} y={y - 120} width={w} height={20} rx={4} fill={color} />
    <rect x={x + 16} y={y - 100} width={14} height={100} fill={color} />
    <rect x={x + w - 30} y={y - 100} width={14} height={100} fill={color} />
  </g>
);

export const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-40, -15, 10, 35].map((a, i) => (
      <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 50} cy={-110 - Math.cos((a * Math.PI) / 180) * 30} rx={20} ry={60} fill={i % 2 ? '#3f8a5a' : '#4fa36b'} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 50} ${-110})`} />
    ))}
    <path d="M -36 -60 L 36 -60 L 28 0 L -28 0 Z" fill="#c4643f" />
  </g>
);

export const Palm: React.FC<{ x: number; y: number; s?: number; color?: string; frame?: number }> = ({ x, y, s = 1, color = '#2b2440', frame = 0 }) => {
  const sway = Math.sin(frame / 30) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -10 0 Q 10 -200 30 -420 L 48 -420 Q 28 -200 14 0 Z" fill={color} />
      {Array.from({ length: 12 }).map((_, i) => {
        const yy = -i * 34 - 10;
        const xx = 2 + (i * 34 / 420) * 34;
        return <path key={i} d={`M ${xx - 12} ${yy} Q ${xx + 2} ${yy - 8} ${xx + 16} ${yy}`} stroke="#000" strokeOpacity={0.18} strokeWidth={3} fill="none" />;
      })}
      <g transform={`rotate(${sway} 38 -420)`}>
        {[0, 45, 100, 150, 205, 255, 310].map((a, i) => {
          const aa = a + Math.sin(frame / 25 + i) * 4;
          return (
            <g key={i} transform={`rotate(${aa} 38 -420)`}>
              <path d="M 38 -420 Q 120 -470 230 -410 Q 150 -440 38 -414 Z" fill={color} />
              <path d="M 38 -420 Q 120 -462 220 -412" stroke="#fff" strokeOpacity={0.12} strokeWidth={3} fill="none" />
              {[0.3, 0.5, 0.7, 0.85].map((k, j) => (
                <path key={j} d={`M ${38 + k * 180} ${-440 + k * 20} l 8 ${22 - k * 10}`} stroke={color} strokeWidth={6} strokeLinecap="round" />
              ))}
            </g>
          );
        })}
        <circle cx={30} cy={-410} r={11} fill="#6b4a2a" />
        <circle cx={46} cy={-406} r={10} fill="#5b3a1e" />
      </g>
    </g>
  );
};

// ---------- camera context: HUD elements cancel the camera so they stay screen-fixed
export type Cam = { cx: number; cy: number; z: number };
export const CamCtx = React.createContext<Cam>({ cx: W / 2, cy: H / 2, z: 1 });
export const Hud: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const c = React.useContext(CamCtx);
  // HUD children are laid out in output-frame pixels (SW x SH)
  return <g transform={`translate(${c.cx} ${c.cy}) scale(${1 / (c.z * KS)}) translate(${-SW / 2} ${-SH / 2})`}>{children}</g>;
};

// spring-ish slam: 0 -> overshoot -> 1
export const slam = (f: number, start: number, dur = 14) => {
  const k = interpolate(f, [start, start + dur], [0, 1], clamp);
  if (k <= 0) return 0;
  return 1 + Math.exp(-k * 6) * Math.cos(k * 11) * -0.35 * (k < 1 ? 1 : 0) + 0 * k;
};

// ---------- UI
export const Badge: React.FC<{ x: number; y: number; title: string; value?: string; frame: number; start?: number; color?: string; scale?: number; anchor?: 'middle' | 'start' }> = ({
  x,
  y,
  title,
  value,
  frame,
  start = 0,
  color = '#ff6a3d',
  scale = 1,
}) => {
  const k = ease(frame, start, start + 8);
  if (k <= 0) return null;
  const s = slam(frame, start, 16);
  const w = Math.max(title.length * 17 + 80, (value?.length ?? 0) * 40 + 80);
  const h = value ? 140 : 72;
  const shine = interpolate(frame, [start + 6, start + 26], [-w, w * 1.5], clamp);
  const id = `bc${Math.round(x)}${Math.round(y)}${title.length}`;
  return (
    <Hud>
      <g transform={`translate(${x} ${y}) scale(${scale * (0.4 + 0.6 * s)}) rotate(${(1 - k) * -6})`} opacity={Math.min(1, k * 1.5)}>
        <defs>
          <clipPath id={id}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} />
          </clipPath>
        </defs>
        <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={16} fill="#000" opacity={0.35} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="#14121d" opacity={0.94} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={3} />
        <g clipPath={`url(#${id})`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={9} fill={color} />
          <rect x={shine} y={-h} width={60} height={h * 2} fill="#fff" opacity={0.12} transform="skewX(-20)" />
        </g>
        <text x={0} y={value ? -14 : 12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={27} fill={value ? '#cfc8e0' : '#fff'} letterSpacing={3}>
          {title}
        </text>
        {value && (
          <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={color} style={{ filter: `drop-shadow(0 0 12px ${color}88)` }}>
            {value}
          </text>
        )}
      </g>
    </Hud>
  );
};

export const BigText: React.FC<{ x: number; y: number; text: string; frame: number; start?: number; size?: number; color?: string; stroke?: boolean }> = ({
  x,
  y,
  text,
  frame,
  start = 0,
  size = 110,
  color = '#fff',
}) => {
  const k = ease(frame, start, start + 6);
  if (k <= 0) return null;
  const s = slam(frame, start, 14);
  const big = 1.9 - 0.9 * Math.min(1, (frame - start) / 6);
  const shake = frame - start < 10 ? Math.sin(frame * 3.3) * (10 - (frame - start)) * 1.2 : 0;
  const common = { textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 3 };
  return (
    <Hud>
      <g transform={`translate(${x + shake} ${y}) scale(${Math.max(s, 0.01) * (frame - start < 6 ? big : 1)})`} opacity={k}>
        {[10, 8, 6, 4, 2].map((o) => (
          <text key={o} x={o * 0.6} y={o} {...common} fill="#0d0b14" opacity={0.9}>
            {text}
          </text>
        ))}
        <text x={0} y={0} {...common} fill={color} stroke="#0d0b14" strokeWidth={size * 0.06} paintOrder="stroke" style={{ filter: `drop-shadow(0 0 18px ${color}66)` }}>
          {text}
        </text>
        <text x={0} y={-size * 0.04} {...common} fill="#fff" opacity={0.18} style={{ clipPath: 'inset(0 0 55% 0)' }}>
          {text}
        </text>
      </g>
    </Hud>
  );
};

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export const Counter: React.FC<{ x: number; y: number; title: string; from: number; to: number; frame: number; start: number; dur: number; color?: string; suffix?: string; prefix?: string; scale?: number }> = ({
  x,
  y,
  title,
  from,
  to,
  frame,
  start,
  dur,
  color,
  suffix = '',
  prefix = '',
  scale,
}) => {
  const v = interpolate(frame, [start, start + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <Badge x={x} y={y} title={title} value={`${prefix}${fmt(v)}${suffix}`} frame={frame} start={Math.max(0, start - 12)} color={color} scale={scale} />;
};

export const Vignette: React.FC = () => (
  <g pointerEvents="none">
    <defs>
      <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.55} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#vig)" />
  </g>
);

// ---------- Globe
const CONTINENTS = [
  'M 120 180 C 160 120 260 110 300 150 C 340 190 300 240 260 260 C 230 300 250 340 220 380 C 190 360 170 300 150 270 C 110 250 90 220 120 180 Z',
  'M 260 400 C 300 390 330 430 320 480 C 310 540 280 600 260 640 C 240 600 230 540 240 490 C 230 450 235 410 260 400 Z',
  'M 470 160 C 520 130 600 140 640 170 C 700 160 780 180 800 230 C 790 280 720 300 680 290 C 650 330 600 320 570 300 C 530 290 500 250 480 230 C 460 210 450 180 470 160 Z',
  'M 500 330 C 550 310 600 340 610 390 C 620 450 590 520 560 560 C 530 520 520 470 500 440 C 480 400 480 350 500 330 Z',
  'M 720 470 C 760 450 820 460 830 500 C 820 540 770 550 740 530 C 715 515 705 490 720 470 Z',
];
export const Globe: React.FC<{ x: number; y: number; r: number; frame: number; lights?: number; id?: string }> = ({ x, y, r, frame, lights = 0, id = 'g' }) => {
  const shift = (frame * 1.2) % 900;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.18} fill="#7fc8ff" opacity={0.08} />
      <circle cx={x} cy={y} r={r * 1.07} fill="#7fc8ff" opacity={0.12} />
      <defs>
        <clipPath id={`gc-${id}`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
        <radialGradient id={`gs-${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity={0.25} />
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill="#2f6aa3" />
      <g clipPath={`url(#gc-${id})`}>
        <g transform={`translate(${x - r} ${y - r}) scale(${(2 * r) / 760})`}>
          {[-900, 0].map((off) => (
            <g key={off} transform={`translate(${off + shift} 0)`}>
              {CONTINENTS.map((d, i) => (
                <path key={i} d={d} fill="#5fae6e" />
              ))}
              {lights > 0 &&
                Array.from({ length: 60 }).map((_, i) => (
                  <circle key={i} cx={120 + rnd(i) * 700} cy={150 + rnd(i + 50) * 450} r={4} fill="#ffe08a" opacity={lights * (rnd(i + 9) > 0.4 ? 1 : 0)} />
                ))}
            </g>
          ))}
        </g>
      </g>
      <circle cx={x} cy={y} r={r} fill={`url(#gs-${id})`} />
    </g>
  );
};

export const Spot: React.FC<{ x: number; y: number; w?: number; opacity?: number }> = ({ x, y, w = 260, opacity = 0.25 }) => (
  <g>
    <path d={`M ${x - 30} 0 L ${x + 30} 0 L ${x + w} ${y} L ${x - w} ${y} Z`} fill="#fff6d0" opacity={opacity} />
    <ellipse cx={x} cy={y} rx={w} ry={40} fill="#fff6d0" opacity={opacity * 1.2} />
  </g>
);

// vehicles: rounded body, glass with reflections, door seams, lights, rotating wheels (rotation from x position)
const Wheel: React.FC<{ cx: number; cy: number; r: number; rot: number }> = ({ cx, cy, r, rot }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#16151c" />
    <circle cx={cx} cy={cy} r={r * 0.62} fill="#b8b6c2" />
    <circle cx={cx} cy={cy} r={r * 0.5} fill="#8d8b98" />
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x={cx - 2.5} y={cy - r * 0.5} width={5} height={r * 0.5} fill="#cfcdd8" transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
    </g>
    <circle cx={cx} cy={cy} r={r * 0.16} fill="#5a5866" />
    <path d={`M ${cx - r * 0.7} ${cy - r * 0.5} A ${r * 0.86} ${r * 0.86} 0 0 1 ${cx + r * 0.2} ${cy - r * 0.84}`} stroke="#fff" strokeOpacity={0.15} strokeWidth={3} fill="none" />
  </g>
);

export const Car: React.FC<{ x: number; y: number; color?: string; s?: number; truck?: boolean; dir?: 1 | -1 }> = ({ x, y, color = '#d9a441', s = 1, truck, dir = 1 }) => {
  const rot = ((x / (2 * Math.PI * 24)) * 360) % 360;
  const bounce = Math.sin(x / 37) * 1.2;
  const d = dark(color, 0.22);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={truck ? -20 : 5} cy={0} rx={truck ? 210 : 135} ry={9} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${bounce})`}>
        {truck ? (
          <g>
            {/* trailer box */}
            <rect x={-205} y={-175} width={265} height={140} rx={8} fill="#ece6da" />
            <rect x={-205} y={-175} width={265} height={10} rx={5} fill="#fff" opacity={0.6} />
            <rect x={-205} y={-60} width={265} height={25} fill="#000" opacity={0.08} />
            <rect x={-185} y={-140} width={225} height={34} rx={6} fill={color} opacity={0.85} />
            <rect x={-185} y={-140} width={225} height={8} rx={4} fill="#fff" opacity={0.25} />
            {[-150, -95, -40, 15].map((xx) => <rect key={xx} x={xx} y={-172} width={3} height={134} fill="#000" opacity={0.06} />)}
            <rect x={-210} y={-40} width={275} height={10} rx={3} fill="#4a4656" />
            {/* cab */}
            <path d="M 66 -128 L 122 -128 Q 136 -128 144 -114 L 166 -80 Q 172 -70 172 -58 L 172 -36 L 66 -36 Z" fill={color} />
            <path d="M 66 -128 L 122 -128 Q 136 -128 144 -114 L 150 -104 L 66 -104 Z" fill="#fff" opacity={0.15} />
            <path d="M 86 -118 L 124 -118 Q 132 -118 137 -110 L 154 -84 L 86 -84 Z" fill="#9fd0e6" />
            <path d="M 98 -118 L 112 -118 L 98 -84 L 88 -84 Z" fill="#fff" opacity={0.35} />
            <rect x={76} y={-80} width={4} height={36} fill={d} />
            <rect x={98} y={-72} width={16} height={4} rx={2} fill={d} />
            <rect x={160} y={-62} width={14} height={10} rx={3} fill="#fff3b0" />
            <circle cx={172} cy={-57} r={14} fill="#fff3b0" opacity={0.25} />
            <rect x={150} y={-40} width={26} height={10} rx={3} fill="#4a4656" />
            <rect x={56} y={-160} width={8} height={50} rx={3} fill="#4a4656" />
          </g>
        ) : (
          <g>
            <path d="M -122 -40 Q -124 -66 -96 -70 L -70 -74 Q -50 -112 0 -112 Q 44 -112 70 -78 L 108 -70 Q 128 -66 128 -46 L 128 -32 Q 128 -26 120 -26 L -116 -26 Q -122 -26 -122 -32 Z" fill={color} />
            <path d="M -96 -70 L -70 -74 Q -50 -112 0 -112 Q 44 -112 70 -78 L 108 -70 Q 60 -68 -96 -70 Z" fill="#fff" opacity={0.12} />
            <path d="M -60 -76 Q -44 -102 -6 -103 L -6 -76 Z" fill="#9fd0e6" />
            <path d="M 4 -103 Q 40 -102 60 -78 L 4 -76 Z" fill="#9fd0e6" />
            <path d="M -40 -100 L -26 -100 L -44 -76 L -54 -76 Z" fill="#fff" opacity={0.4} />
            <path d="M 22 -102 L 32 -100 L 18 -76 L 10 -76 Z" fill="#fff" opacity={0.3} />
            <path d="M -2 -74 L -2 -30 M -64 -72 Q -70 -50 -66 -30 M 62 -74 Q 66 -50 62 -30" stroke={d} strokeWidth={2.5} fill="none" />
            <rect x={-30} y={-62} width={14} height={4} rx={2} fill={d} />
            <rect x={28} y={-62} width={14} height={4} rx={2} fill={d} />
            <path d="M -122 -48 L 128 -48" stroke="#fff" strokeOpacity={0.18} strokeWidth={3} />
            <rect x={112} y={-60} width={16} height={9} rx={4} fill="#fff3b0" />
            <circle cx={124} cy={-55} r={13} fill="#fff3b0" opacity={0.22} />
            <rect x={-124} y={-62} width={10} height={10} rx={3} fill="#ff4a3a" />
            <rect x={-126} y={-36} width={254} height={10} rx={4} fill="#3a3646" />
          </g>
        )}
        {/* wheel arches */}
        <circle cx={truck ? -140 : -66} cy={-28} r={30} fill="#1f1d26" />
        <circle cx={truck ? -84 : 74} cy={-28} r={truck ? 30 : 30} fill={truck ? '#1f1d26' : '#1f1d26'} />
        {truck && <circle cx={118} cy={-28} r={30} fill="#1f1d26" />}
      </g>
      <Wheel cx={truck ? -140 : -66} cy={-24} r={24} rot={rot} />
      <Wheel cx={truck ? -84 : 74} cy={-24} r={24} rot={rot} />
      {truck && <Wheel cx={118} cy={-24} r={24} rot={rot} />}
    </g>
  );
};

export const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -10 12 L -80 120 L -40 120 L 70 12 Z" fill="#c7c2b8" />
    <path d="M -220 0 Q -200 -32 -120 -32 L 180 -32 Q 246 -28 254 0 Q 244 28 180 30 L -120 30 Q -200 30 -220 0 Z" fill="#f4f1ea" />
    <path d="M -210 8 Q -120 24 180 22 Q 236 20 250 6 Q 244 28 180 30 L -120 30 Q -200 30 -210 8 Z" fill="#000" opacity={0.08} />
    <path d="M -200 -14 L 230 -14" stroke="#e8673a" strokeWidth={6} />
    <path d="M -10 -10 L -90 -140 L -50 -140 L 70 -10 Z" fill="#dcd7cd" />
    <path d="M -90 -140 L -50 -140 L -40 -124 L -78 -124 Z" fill="#e8673a" />
    <path d="M -200 -10 L -232 -94 L -190 -94 L -150 -20 Z" fill="#e8673a" />
    <path d="M -226 -84 L -196 -84 L -190 -74 L -222 -74 Z" fill="#fff" opacity={0.5} />
    <ellipse cx={-20} cy={44} rx={40} ry={14} fill="#c7c2b8" />
    {[-100, -70, -40, -10, 20, 50, 80, 110, 140].map((wx) => (
      <rect key={wx} x={wx - 6} y={-8} width={12} height={14} rx={6} fill="#5f8fae" />
    ))}
    <path d="M 196 -24 Q 236 -18 244 -2 L 200 -2 Z" fill="#20314a" />
    <path d="M 204 -20 L 214 -20 L 210 -6 L 202 -6 Z" fill="#fff" opacity={0.4} />
    <path d="M -200 -26 Q -100 -34 180 -30" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} fill="none" />
  </g>
);

// shared gradients used by characters and FX (identical in every scene svg)
export const GlobalDefs: React.FC = () => (
  <defs>
    <radialGradient id="eyeG" cx="0.4" cy="0.35" r="0.75">
      <stop offset="0.6" stopColor="#ffffff" />
      <stop offset="1" stopColor="#d6dbe8" />
    </radialGradient>
    <linearGradient id="heartG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ff8fb0" />
      <stop offset="1" stopColor="#ff3d6e" />
    </linearGradient>
    <radialGradient id="headG" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#4a4560" stopOpacity={0.45} />
      <stop offset="0.55" stopColor="#15131c" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.5} />
    </radialGradient>
    <radialGradient id="statueG" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#fff6c8" stopOpacity={0.55} />
      <stop offset="0.5" stopColor="#c98a12" stopOpacity={0} />
      <stop offset="1" stopColor="#5a3a08" stopOpacity={0.55} />
    </radialGradient>
    <linearGradient id="shadeV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.12} />
      <stop offset="0.45" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.32} />
    </linearGradient>
    <radialGradient id="dustG">
      <stop offset="0" stopColor="#c9b8e6" stopOpacity={0.6} />
      <stop offset="1" stopColor="#c9b8e6" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="rimL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity={0.18} />
      <stop offset="0.7" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#ffe6c4" stopOpacity={0.28} />
    </linearGradient>
  </defs>
);
