// Cosmos & cold-world kit (first used in sun-gone): Space, Stars, BigSun, Park, NightCity, Snow (N₂/O₂ labels), Thermo, StoryClock, DarkGlobe, ICELAND, Steam, Greenhouse, Mountains, XMark, Check, Label, Photon
import React from 'react';
import { interpolate } from 'remotion';
import { rnd } from './Person';
import { W, H, FONT, clamp, ease, Sky, Sun, Buildings, Ground, Badge, Hud, Globe } from './World';

export type SceneProps = { f: number; d: number };

// ---------- deep space with nebula + twinkling stars
export const Space: React.FC<{ f: number; id: string; tint?: string; drift?: number }> = ({ f, id, tint = '#2a1d5a', drift = 0 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}-neb`} cx="0.3" cy="0.35" r="0.7">
        <stop offset="0" stopColor={tint} stopOpacity={0.9} />
        <stop offset="1" stopColor="#05040c" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-neb2`} cx="0.8" cy="0.75" r="0.5">
        <stop offset="0" stopColor="#5a1d4a" stopOpacity={0.6} />
        <stop offset="1" stopColor="#05040c" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="#05040c" />
    <rect width={W} height={H} fill={`url(#${id}-neb)`} />
    <rect width={W} height={H} fill={`url(#${id}-neb2)`} />
    <Stars f={f} n={220} drift={drift} />
  </g>
);

export const Stars: React.FC<{ f: number; n?: number; drift?: number; maxY?: number; op?: number }> = ({ f, n = 160, drift = 0, maxY = H, op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / (10 + rnd(i) * 20) + i * 1.7));
      const x = (((rnd(i) * W - f * drift * (0.3 + rnd(i + 7))) % W) + W) % W;
      const y = rnd(i + 99) * maxY;
      const r = 0.6 + rnd(i + 5) * 1.8;
      return rnd(i + 5) > 0.93 ? (
        <g key={i} opacity={tw}>
          <circle cx={x} cy={y} r={7} fill="#cfe0ff" opacity={0.12} />
          <path d={`M ${x - 8} ${y} L ${x + 8} ${y} M ${x} ${y - 8} L ${x} ${y + 8}`} stroke="#fff" strokeWidth={1.3} />
          <circle cx={x} cy={y} r={2.2} fill="#fff" />
        </g>
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={tw * 0.85} />
      );
    })}
  </g>
);

// big glowing star (the Sun in space) with animated corona; gone ∈ 0..1 makes it collapse into a dashed outline
export const BigSun: React.FC<{ x: number; y: number; r: number; f: number; gone?: number }> = ({ x, y, r, f, gone = 0 }) => {
  const k = 1 - gone;
  return (
    <g>
      {k > 0 && (
        <g opacity={k} transform={`translate(${x} ${y}) scale(${0.2 + 0.8 * k}) translate(${-x} ${-y})`}>
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2 + f / 120;
            const l = r * (1.35 + 0.18 * Math.sin(f / 9 + i * 2));
            return <path key={i} d={`M ${x + Math.cos(a - 0.08) * r} ${y + Math.sin(a - 0.08) * r} L ${x + Math.cos(a) * l} ${y + Math.sin(a) * l} L ${x + Math.cos(a + 0.08) * r} ${y + Math.sin(a + 0.08) * r} Z`} fill="#ffb347" opacity={0.5} />;
          })}
          <circle cx={x} cy={y} r={r * 2.4} fill="#ff9a3a" opacity={0.07} />
          <circle cx={x} cy={y} r={r * 1.6} fill="#ffb347" opacity={0.15} />
          <circle cx={x} cy={y} r={r * 1.18} fill="#ffcf6a" opacity={0.35} />
          <circle cx={x} cy={y} r={r} fill="#ffc94a" />
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx={x + (rnd(i) - 0.5) * r * 1.2} cy={y + (rnd(i + 3) - 0.5) * r * 1.2} r={r * (0.08 + rnd(i + 8) * 0.1)} fill="#ff9a2a" opacity={0.35 + 0.2 * Math.sin(f / 7 + i)} />
          ))}
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.55} fill="#fff4c0" opacity={0.45} />
        </g>
      )}
      {gone > 0 && <circle cx={x} cy={y} r={r} fill="none" stroke="#ff6a5a" strokeWidth={5} strokeDasharray="18 14" opacity={gone} transform={`rotate(${f} ${x} ${y})`} />}
    </g>
  );
};

// ---------- park at noon (or plunged into darkness: dark 0..1)
const Tree: React.FC<{ x: number; y: number; s?: number; f: number; dark: number; i: number }> = ({ x, y, s = 1, f, dark, i }) => {
  const sway = Math.sin(f / 40 + i) * 3;
  const c = dark > 0.5 ? '#1b2a2a' : '#4f9a5a';
  const c2 = dark > 0.5 ? '#142020' : '#3f8a4a';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.18} />
      <path d="M -14 0 L -10 -150 L 10 -150 L 14 0 Z" fill={dark > 0.5 ? '#1d1714' : '#6b4a32'} />
      <g transform={`rotate(${sway} 0 -150)`}>
        <circle cx={-50} cy={-190} r={70} fill={c2} />
        <circle cx={50} cy={-195} r={72} fill={c2} />
        <circle cx={0} cy={-250} r={85} fill={c} />
        <circle cx={-30} cy={-280} r={40} fill="#fff" opacity={dark > 0.5 ? 0.03 : 0.12} />
      </g>
    </g>
  );
};

export const Park: React.FC<{ f: number; dark?: number; sun?: boolean; sunGone?: boolean; children?: React.ReactNode }> = ({ f, dark = 0, sun = true, sunGone, children }) => (
  <g>
    <Sky colors={['#5fb0e0', '#9fd2ee', '#e6f2e4']} id="parkSky" frame={f} clouds={5} />
    {sun && <Sun x={1560} y={190} r={80} />}
    {sunGone && (
      <g>
        <circle cx={1560} cy={190} r={80} fill="none" stroke="#ff4f4f" strokeWidth={5} strokeDasharray="14 12" opacity={0.9} transform={`rotate(${f} 1560 190)`} />
      </g>
    )}
    <Buildings y={720} color="#8aa3c0" seed={7} lit={0} h={0.8} />
    <Ground y={700} color="#7cc06a" />
    <path d={`M 0 860 Q 600 800 1000 850 T 1920 840 L 1920 920 Q 1200 900 900 930 T 0 950 Z`} fill="#e8d6a8" />
    {[[180, 720, 1.1], [520, 700, 0.8], [1380, 705, 0.9], [1760, 730, 1.15]].map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} f={f} dark={dark} i={i} />)}
    {/* bench */}
    <g transform="translate(960 850)">
      <rect x={-150} y={-70} width={300} height={16} rx={6} fill="#a8683a" />
      <rect x={-150} y={-110} width={300} height={14} rx={6} fill="#b8783a" />
      <rect x={-130} y={-56} width={12} height={56} fill="#3a3446" />
      <rect x={118} y={-56} width={12} height={56} fill="#3a3446" />
    </g>
    {children}
    {dark > 0 && <rect width={W} height={H} fill="#03030a" opacity={dark * 0.86} />}
    {dark > 0 && <Stars f={f} n={120} maxY={600} op={dark} />}
  </g>
);

// ---------- dark city street at night-noon
export const NightCity: React.FC<{ f: number; lights?: number; frost?: number; children?: React.ReactNode; moon?: number }> = ({ f, lights = 0.6, frost = 0, children, moon = 0 }) => (
  <g>
    <rect width={W} height={H} fill="#06060f" />
    <Stars f={f} n={150} maxY={560} />
    {moon > 0 && (
      <g opacity={moon}>
        <circle cx={1500} cy={200} r={60} fill="#fff3cf" />
        <circle cx={1488} cy={190} r={14} fill="#e2cf98" />
        <circle cx={1520} cy={220} r={10} fill="#e2cf98" />
      </g>
    )}
    <circle cx={1500} cy={200} r={60} fill="none" stroke="#3a3a5a" strokeWidth={3} opacity={moon < 1 ? 0.6 : 0} />
    <Buildings y={760} color="#141428" seed={12} lit={lights} windowColor="#ffd27a" />
    <Ground y={760} color={frost > 0.5 ? '#9fb4c8' : '#1d1b2c'} />
    {frost > 0 && <rect x={0} y={760} width={W} height={320} fill="#dff0ff" opacity={frost * 0.35} />}
    {children}
  </g>
);

// falling particles: snow / frost / ash
export const Snow: React.FC<{ f: number; n?: number; color?: string; size?: number; speed?: number; label?: boolean; seed?: number }> = ({ f, n = 80, color = '#eaf4ff', size = 1, speed = 1, label, seed = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const sp = (1.2 + rnd(i + seed) * 2.2) * speed;
      const x = (rnd(i * 3 + seed) * W + Math.sin(f / 30 + i) * 30 + W) % W;
      const y = ((rnd(i * 7 + seed) * H + f * sp) % (H + 40)) - 20;
      const r = (2 + rnd(i + 11) * 5) * size;
      return label && i % 9 === 0 ? (
        <g key={i} transform={`translate(${x} ${y}) rotate(${f + i * 20})`}>
          <path d={`M -${r * 2} 0 L ${r * 2} 0 M 0 -${r * 2} L 0 ${r * 2} M -${r * 1.4} -${r * 1.4} L ${r * 1.4} ${r * 1.4} M -${r * 1.4} ${r * 1.4} L ${r * 1.4} -${r * 1.4}`} stroke="#bfe3ff" strokeWidth={3} strokeLinecap="round" />
          <text y={r * 4.2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#bfe3ff" transform={`rotate(${-(f + i * 20)})`}>{i % 2 ? 'N₂' : 'O₂'}</text>
        </g>
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.75} />
      );
    })}
  </g>
);

// thermometer HUD
export const Thermo: React.FC<{ f: number; from: number; to: number; start?: number; dur?: number; x?: number; y?: number }> = ({ f, from, to, start = 0, dur = 60, x = 1690, y = 175 }) => {
  const v = interpolate(f, [start, start + dur], [from, to], clamp);
  const cold = v < 0;
  const col = v < -40 ? '#8fd8ff' : cold ? '#5fb8ff' : v > 20 ? '#ff7a3d' : '#ffb347';
  const fill = Math.max(0.05, Math.min(1, (v + 80) / 120));
  const k = ease(f, 0, 8);
  return (
    <Hud>
      <g transform={`translate(${x} ${y})`} opacity={k}>
        <rect x={-150} y={-62} width={300} height={124} rx={18} fill="#100e1a" opacity={0.9} />
        <rect x={-150} y={-62} width={300} height={124} rx={18} fill="none" stroke={col} strokeOpacity={0.6} strokeWidth={3} />
        <rect x={-122} y={-40} width={22} height={70} rx={11} fill="#2a2838" />
        <rect x={-118} y={-36 + 62 * (1 - fill)} width={14} height={62 * fill} rx={7} fill={col} />
        <circle cx={-111} cy={36} r={16} fill={col} />
        <text x={30} y={-18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={4} fill="#d8cfe8">AVG TEMP</text>
        <text x={30} y={38} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={col} style={{ filter: `drop-shadow(0 0 10px ${col})` }}>
          {v > 0 ? '+' : ''}{Math.round(v)}°C
        </text>
      </g>
    </Hud>
  );
};

// story clock HUD: "SUN GONE" + value
export const StoryClock: React.FC<{ f: number; title?: string; value: string; color?: string }> = ({ f, title = 'SUN GONE', value, color = '#ff5a4a' }) => (
  <Badge x={250} y={175} title={title} value={value} frame={f} start={2} color={color} scale={0.82} />
);

// frozen Earth / dark globe variants
export const DarkGlobe: React.FC<{ x: number; y: number; r: number; f: number; frost?: number; id: string; glowAt?: [number, number]; glow?: number }> = ({ x, y, r, f, frost = 0, id, glowAt, glow = 0 }) => (
  <g>
    <Globe x={x} y={y} r={r} frame={f} id={id} lights={frost > 0.5 ? 0 : 0.3} />
    <circle cx={x} cy={y} r={r} fill="#dff0ff" opacity={frost * 0.7} />
    <circle cx={x} cy={y} r={r} fill="#05040c" opacity={0.35} />
    {glowAt && glow > 0 && (
      <g opacity={glow}>
        <circle cx={glowAt[0]} cy={glowAt[1]} r={r * 0.22 * (1 + 0.1 * Math.sin(f / 6))} fill="#ff8a3d" opacity={0.3} />
        <circle cx={glowAt[0]} cy={glowAt[1]} r={r * 0.08} fill="#ffb347" />
      </g>
    )}
  </g>
);

// Iceland silhouette (simplified)
export const ICELAND = 'M -160 10 C -170 -30 -130 -60 -90 -55 C -70 -80 -20 -85 10 -70 C 40 -95 100 -90 130 -60 C 170 -55 185 -20 165 10 C 175 40 140 70 90 65 C 50 85 -10 80 -40 65 C -90 75 -140 55 -160 10 Z';

// volcano + steam column
export const Steam: React.FC<{ x: number; y: number; f: number; s?: number; seed?: number; color?: string }> = ({ x, y, f, s = 1, seed = 0, color = '#f2f4f8' }) => (
  <g>
    {Array.from({ length: 9 }).map((_, i) => {
      const p = ((f / 70 + i / 9 + rnd(seed) ) % 1);
      const r = (24 + p * 70) * s;
      return <circle key={i} cx={x + Math.sin(p * 6 + i + seed) * 20 * s} cy={y - p * 360 * s} r={r} fill={color} opacity={(1 - p) * 0.4} />;
    })}
  </g>
);

export const Greenhouse: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; glow?: string }> = ({ x, y, w = 260, h = 130, f, glow = '#ff6ad5' }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-h * 0.4} rx={w * 0.9} ry={h * 0.9} fill={glow} opacity={0.12 + 0.03 * Math.sin(f / 10 + x)} />
    <path d={`M ${-w / 2} 0 L ${-w / 2} ${-h * 0.55} Q 0 ${-h * 1.25} ${w / 2} ${-h * 0.55} L ${w / 2} 0 Z`} fill={glow} opacity={0.55} />
    <path d={`M ${-w / 2} 0 L ${-w / 2} ${-h * 0.55} Q 0 ${-h * 1.25} ${w / 2} ${-h * 0.55} L ${w / 2} 0 Z`} fill="none" stroke="#f6e6ff" strokeWidth={4} />
    {[-0.3, 0, 0.3].map((k) => <line key={k} x1={k * w} y1={0} x2={k * w} y2={-h * (0.95 - Math.abs(k) * 0.9)} stroke="#f6e6ff" strokeWidth={3} opacity={0.7} />)}
    {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={-w / 2 + 25 + i * ((w - 50) / 5)} cy={-18} r={14} fill="#3f9a4a" />)}
  </g>
);

export const Mountains: React.FC<{ y: number; color: string; seed?: number; snow?: boolean }> = ({ y, color, seed = 1, snow = true }) => {
  const pts: string[] = [];
  const peaks: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const x = i * 200 - 50 + (rnd(i + seed) - 0.5) * 60;
    const py = y - 120 - rnd(i * 3 + seed) * 220;
    peaks.push([x, py]);
    pts.push(`${x} ${py}`, `${x + 100} ${y - 40 - rnd(i + 9) * 60}`);
  }
  return (
    <g>
      <path d={`M -100 ${y} L ${pts.join(' L ')} L 2100 ${y} Z`} fill={color} />
      {snow && peaks.map(([x, py], i) => <path key={i} d={`M ${x - 34} ${py + 40} L ${x} ${py} L ${x + 34} ${py + 40} L ${x + 12} ${py + 30} L ${x} ${py + 44} L ${x - 14} ${py + 30} Z`} fill="#eef4ff" opacity={0.85} />)}
    </g>
  );
};

// red X stamp
export const XMark: React.FC<{ x: number; y: number; s?: number; f: number; start: number }> = ({ x, y, s = 1, f, start }) => {
  const k = ease(f, start, start + 6);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1.6 - 0.6 * k)})`} opacity={k}>
      <path d="M -40 -40 L 40 40 M 40 -40 L -40 40" stroke="#ff3b3b" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
};
export const Check: React.FC<{ x: number; y: number; s?: number; f: number; start: number }> = ({ x, y, s = 1, f, start }) => {
  const k = ease(f, start, start + 6);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1.6 - 0.6 * k)})`} opacity={k}>
      <path d="M -36 0 L -10 26 L 40 -30" stroke="#5fe08a" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
};

// a label in scene space (moves with camera)
export const Label: React.FC<{ x: number; y: number; text: string; f: number; start?: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, text, f, start = 0, size = 40, color = '#fff', anchor = 'middle' }) => {
  const k = ease(f, start, start + 8);
  if (k <= 0) return null;
  return (
    <text x={x} y={y + (1 - k) * 20} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} opacity={k} stroke="#0d0b14" strokeWidth={size * 0.12} paintOrder="stroke" letterSpacing={2}>
      {text}
    </text>
  );
};

// glowing light-ray streak travelling from a to b (p = 0..1)
export const Photon: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; color?: string }> = ({ x1, y1, x2, y2, p, color = '#ffd36a' }) => {
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const tx = x1 + (x2 - x1) * Math.max(0, p - 0.12), ty = y1 + (y2 - y1) * Math.max(0, p - 0.12);
  return (
    <g>
      <line x1={tx} y1={ty} x2={x} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
      <line x1={tx} y1={ty} x2={x} y2={y} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14} fill={color} opacity={0.6} />
      <circle cx={x} cy={y} r={6} fill="#fff" />
    </g>
  );
};

export const fmtMS = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
