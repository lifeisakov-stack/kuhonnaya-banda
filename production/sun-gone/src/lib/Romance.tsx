// Dialogue + romance kit: thought/speech bubbles with typed text, hearts, telepathy link, countdown clock, elevator, rooftop railing.
// First used in crush-thoughts. Bubbles live in scene space (they zoom with the camera); Clock lives in the HUD.
import React from 'react';
import { interpolate } from 'remotion';
import { FONT, Hud, clamp, ease, pop } from './World';
import { rnd } from './Person';

const wrap = (text: string, max: number) => {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max) {
      if (cur) lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
};

export const heartPath = (x: number, y: number, s: number) =>
  `M ${x} ${y + 13 * s} C ${x - 22 * s} ${y - 1 * s}, ${x - 11 * s} ${y - 20 * s}, ${x} ${y - 7 * s} C ${x + 11 * s} ${y - 20 * s}, ${x + 22 * s} ${y - 1 * s}, ${x} ${y + 13 * s} Z`;

// Bubble: kind 'thought' (cloud + trailing dots) or 'speech' (rounded + pointer). (x, y) = bubble centre, (tx, ty) = speaker's head.
export const Bubble: React.FC<{
  f: number;
  start: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  text: string;
  kind?: 'thought' | 'speech';
  w?: number;
  size?: number;
  cps?: number; // characters per frame
  fill?: string;
  ink?: string;
  glow?: string;
  end?: number; // frame at which bubble pops away
}> = ({ f, start, x, y, tx, ty, text, kind = 'thought', w = 620, size = 44, cps = 0.9, fill = '#ffffff', ink = '#1a1626', glow, end }) => {
  if (f < start) return null;
  const out = end !== undefined ? ease(f, end, end + 8) : 0;
  if (out >= 1) return null;
  const k = pop(f, start, 12) * (1 - out);
  const maxCh = Math.max(8, Math.floor(w / (size * 0.56)));
  const lines = wrap(text, maxCh);
  const shown = Math.floor((f - start - 4) * cps);
  const h = lines.length * size * 1.22 + size * 1.3;
  const rx = w / 2, ry = h / 2;
  let left = Math.max(0, shown);
  const bob = Math.sin(f / 14) * 4;
  const scallops = kind === 'thought' ? Math.round((w + h) / 70) : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${k}) translate(${-x} ${-y - bob})`} opacity={Math.min(1, k * 1.4)}>
      {glow && <ellipse cx={x} cy={y} rx={rx * 1.25} ry={ry * 1.5} fill={glow} opacity={0.25 + 0.1 * Math.sin(f / 8)} />}
      {kind === 'thought' ? (
        <g>
          {[0.22, 0.45, 0.68].map((p, i) => {
            const bx = tx + (x - tx) * p * 0.75;
            const by = ty + (y + ry * 0.7 - ty) * p;
            const r = 9 + i * 7;
            return <circle key={i} cx={bx} cy={by + bob * p} r={r} fill={fill} stroke={ink} strokeOpacity={0.15} strokeWidth={3} />;
          })}
          {Array.from({ length: scallops }).map((_, i) => {
            const a = (i / scallops) * Math.PI * 2;
            const r = 34 + rnd(i * 3.1) * 22;
            return <circle key={i} cx={x + Math.cos(a) * rx * 0.92} cy={y + Math.sin(a) * ry * 0.88} r={r} fill={fill} />;
          })}
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} />
        </g>
      ) : (
        <g>
          <path d={`M ${x - 40} ${y + ry - 6} L ${tx + (x - tx) * 0.12} ${ty - 10} L ${x + 30} ${y + ry - 6} Z`} fill={fill} />
          <rect x={x - rx} y={y - ry} width={w} height={h} rx={Math.min(46, ry)} fill={fill} />
        </g>
      )}
      {lines.map((ln, i) => {
        const vis = ln.slice(0, Math.max(0, left));
        left -= ln.length + 1;
        return (
          <text key={i} x={x} y={y - ((lines.length - 1) * size * 1.22) / 2 + i * size * 1.22 + size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={ink}>
            {vis}
          </text>
        );
      })}
    </g>
  );
};

// rising, wobbling hearts
export const Hearts: React.FC<{ f: number; x: number; y: number; start?: number; count?: number; spread?: number; size?: number; seed?: number; rise?: number }> = ({
  f,
  x,
  y,
  start = 0,
  count = 10,
  spread = 220,
  size = 1.4,
  seed = 1,
  rise = 3,
}) => {
  if (f < start) return null;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const delay = rnd(i + seed) * 40;
        const life = 70 + rnd(i * 2 + seed) * 50;
        const tt = (f - start - delay) % life;
        if (f - start - delay < 0) return null;
        const p = tt / life;
        const hx = x + (rnd(i * 5 + seed) - 0.5) * spread + Math.sin(tt / 9 + i) * 18;
        const hy = y - tt * rise * (0.7 + rnd(i + 9) * 0.6);
        const s = size * (0.6 + rnd(i * 7 + seed) * 0.8) * (p < 0.15 ? p / 0.15 : 1);
        return <path key={i} d={heartPath(hx, hy, s)} fill={i % 3 ? '#ff4f7b' : '#ff8fb0'} opacity={(1 - p) * 0.95} />;
      })}
    </g>
  );
};

// pink telepathy link between two heads: wavy ribbon with travelling sparks
export const Link: React.FC<{ f: number; x1: number; y1: number; x2: number; y2: number; color?: string; on?: number }> = ({ f, x1, y1, x2, y2, color = '#ff5fa2', on = 1 }) => {
  if (on <= 0) return null;
  const n = 40;
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const pts = (ph: number, amp: number) =>
    Array.from({ length: n + 1 })
      .map((_, i) => {
        const p = i / n;
        const a = Math.sin(p * Math.PI) * amp * Math.sin(p * 14 - f / 4 + ph);
        return `${i ? 'L' : 'M'} ${x1 + dx * p + nx * a} ${y1 + dy * p + ny * a - Math.sin(p * Math.PI) * 60}`;
      })
      .join(' ');
  return (
    <g opacity={on}>
      <path d={pts(0, 22)} stroke={color} strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
      <path d={pts(0, 22)} stroke={color} strokeWidth={4} fill="none" opacity={0.9} strokeLinecap="round" />
      <path d={pts(2, 14)} stroke="#ffd1e6" strokeWidth={2} fill="none" opacity={0.7} strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const p = ((f / 45 + i / 3) % 1);
        return <circle key={i} cx={x1 + dx * p} cy={y1 + dy * p - Math.sin(p * Math.PI) * 60} r={7} fill="#fff" opacity={Math.sin(p * Math.PI)} />;
      })}
    </g>
  );
};

// HUD countdown clock: secs left at scene start, ticking down `rate` story-seconds per frame
export const Clock: React.FC<{ f: number; left: number; rate?: number; x?: number; y?: number; label?: string; to?: number; dur?: number; warn?: boolean }> = ({
  f,
  left,
  rate = 1 / 30,
  x = 1650,
  y = 160,
  label = 'TIME LEFT',
  to,
  dur = 60,
  warn,
}) => {
  const v = to !== undefined ? interpolate(f, [0, dur], [left, to], clamp) : Math.max(0, left - f * rate);
  const s = Math.max(0, Math.floor(v));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  const red = warn || s < 3 * 3600;
  const col = red ? '#ff4f6d' : '#ff8fc0';
  const pulse = red ? 0.5 + 0.5 * Math.sin(f / 5) : 0;
  const k = ease(f, 0, 8);
  return (
    <Hud>
      <g transform={`translate(${x} ${y})`} opacity={k}>
        <rect x={-190} y={-58} width={380} height={116} rx={18} fill="#120e1c" opacity={0.88} />
        <rect x={-190} y={-58} width={380} height={116} rx={18} fill="none" stroke={col} strokeOpacity={0.5 + pulse * 0.5} strokeWidth={3} />
        <text x={0} y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={4} fill="#d8cfe8">
          {label}
        </text>
        <text x={0} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={col} style={{ filter: `drop-shadow(0 0 ${10 + pulse * 10}px ${col})` }}>
          {hh}:{mm}:{ss}
        </text>
      </g>
    </Hud>
  );
};

// Elevator interior seen from the landing. Box x0..x1, floor at y. `open` 0..1 slides the doors apart; draw people between <ElevatorBack/> and <ElevatorDoors/>.
export const ElevatorBack: React.FC<{ x0?: number; x1?: number; top?: number; y?: number; light?: string }> = ({ x0 = 420, x1 = 1500, top = 110, y = 960, light = '#fff1d6' }) => (
  <g>
    <rect x={x0} y={top} width={x1 - x0} height={y - top + 40} fill="#8d95a6" />
    {Array.from({ length: 4 }).map((_, i) => {
      const w = (x1 - x0) / 4;
      return <rect key={i} x={x0 + i * w + 14} y={top + 30} width={w - 28} height={y - top - 120} rx={8} fill="#a7afbf" stroke="#6e7586" strokeWidth={3} />;
    })}
    <rect x={x0} y={top} width={x1 - x0} height={26} fill="#4a5060" />
    <rect x={(x0 + x1) / 2 - 180} y={top + 4} width={360} height={14} rx={7} fill={light} opacity={0.95} />
    <rect x={x0} y={top} width={x1 - x0} height={y - top} fill="url(#elevLight)" />
    <defs>
      <radialGradient id="elevLight" cx="0.5" cy="0" r="1">
        <stop offset="0" stopColor={light} stopOpacity={0.45} />
        <stop offset="0.6" stopColor={light} stopOpacity={0.05} />
        <stop offset="1" stopColor="#000" stopOpacity={0.25} />
      </radialGradient>
    </defs>
    <rect x={x0 + 30} y={y - 330} width={x1 - x0 - 60} height={14} rx={7} fill="#d7dbe4" />
    <rect x={x0} y={y - 10} width={x1 - x0} height={60} fill="#5b5f6b" />
    <rect x={x0} y={y - 10} width={x1 - x0} height={6} fill="#c9ced8" />
  </g>
);

export const ElevatorDoors: React.FC<{ open: number; floor?: number | string; x0?: number; x1?: number; top?: number; y?: number; wall?: string }> = ({
  open,
  floor,
  x0 = 420,
  x1 = 1500,
  top = 110,
  y = 960,
  wall = '#3b3550',
}) => {
  const mid = (x0 + x1) / 2;
  const half = (x1 - x0) / 2;
  const slide = half * Math.min(1, Math.max(0, open));
  return (
    <g>
      <defs>
        <clipPath id="elevDoorClip">
          <rect x={x0} y={top} width={x1 - x0} height={y - top + 40} />
        </clipPath>
      </defs>
      <g clipPath="url(#elevDoorClip)">
        {[-1, 1].map((d) => {
          const dx = d < 0 ? x0 - slide : mid + slide;
          return (
            <g key={d}>
              <rect x={dx} y={top} width={half} height={y - top + 40} fill="#b9c0cc" />
              <rect x={dx} y={top} width={half} height={y - top + 40} fill="url(#doorSheen)" />
              <rect x={d < 0 ? dx + half - 8 : dx} y={top} width={8} height={y - top + 40} fill="#7d8494" />
            </g>
          );
        })}
        <defs>
          <linearGradient id="doorSheen" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.35} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
      </g>
      {/* landing wall + frame */}
      <path d={`M 0 0 H 1920 V 1080 H 0 Z M ${x0} ${top} V ${y + 40} H ${x1} V ${top} Z`} fill={wall} fillRule="evenodd" />
      <rect x={x0 - 22} y={top - 22} width={x1 - x0 + 44} height={y - top + 62} rx={6} fill="none" stroke="#9aa1b0" strokeWidth={22} />
      {floor !== undefined && (
        <g>
          <rect x={mid - 70} y={top - 100} width={140} height={64} rx={10} fill="#0d0b14" stroke="#555" strokeWidth={3} />
          <text x={mid} y={top - 50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#ff5a3a" style={{ filter: 'drop-shadow(0 0 8px #ff5a3a)' }}>
            {floor}
          </text>
        </g>
      )}
      <rect x={0} y={y + 40} width={1920} height={100} fill="#2a2638" />
    </g>
  );
};

// rooftop railing in front of a skyline
export const Railing: React.FC<{ y: number; color?: string }> = ({ y, color = '#2a2438' }) => (
  <g>
    <rect x={0} y={y} width={1920} height={14} rx={7} fill={color} />
    <rect x={0} y={y + 70} width={1920} height={8} fill={color} />
    {Array.from({ length: 25 }).map((_, i) => (
      <rect key={i} x={i * 80} y={y} width={8} height={150} fill={color} />
    ))}
    <rect x={0} y={y + 4} width={1920} height={3} fill="#ffb3d1" opacity={0.35} />
  </g>
);

// rewind effect overlay (HUD): VHS lines + ◀◀ label
export const Rewind: React.FC<{ f: number; start: number; dur?: number }> = ({ f, start, dur = 30 }) => {
  const k = interpolate(f, [start, start + 4, start + dur - 4, start + dur], [0, 1, 1, 0], clamp);
  if (k <= 0) return null;
  return (
    <Hud>
      <g opacity={k}>
        <rect width={1920} height={1080} fill="#1a0f2a" opacity={0.35} />
        {Array.from({ length: 9 }).map((_, i) => {
          const yy = ((i * 137 + f * 41) % 1180) - 50;
          return <rect key={i} x={0} y={yy} width={1920} height={6 + (i % 3) * 5} fill="#fff" opacity={0.12} />;
        })}
        <path d="M 180 90 L 120 125 L 180 160 Z M 250 90 L 190 125 L 250 160 Z" fill="#fff" opacity={0.9} />
        <text x={275} y={155} fontFamily={FONT} fontWeight={900} fontSize={84} fill="#fff" opacity={0.9}>
          REWIND
        </text>
      </g>
    </Hud>
  );
};
