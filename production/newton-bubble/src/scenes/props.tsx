// Period props for "Newton vs the Market" (London, 1720)
import React from 'react';
import { interpolate, Easing } from 'remotion';
import { rnd } from '../lib/Person';
import { QPerson, SKINS } from '../lib/QPerson';
import { W, H, FONT, clamp, ease, Hud, slam } from '../lib/World';

export const GOLD = '#f2c14e';
export const GOLD_D = '#b8862a';
export const INK = '#14121d';
export const PAPER = '#efe2c4';
export const RED = '#ff4d3d';
export const GREEN = '#4fd18b';

// ------------------------------------------------------------------ Newton & period people (Квантум Капитал style rig)
export const Newton: React.FC<React.ComponentProps<typeof QPerson>> = (p) => (
  <QPerson body="coat" shirt="#6B2D52" shirtD="#4A1F3A" pants="#2A2232" shoe="#1F1D2B" wig="#EEEAE2" old phase={3} {...p} />
);

const COATS = ['#3d5a80', '#9a4545', '#4f7a3a', '#6b4f8a', '#a8783a', '#2f7f7f', '#b0573a', '#55506a'];
export const Gent: React.FC<{ seed: number; x: number; y: number; f: number; scale?: number } & Partial<React.ComponentProps<typeof QPerson>>> = ({ seed, x, y, f, scale = 0.7, ...p }) => {
  const r = rnd(seed * 3.7);
  const woman = r > 0.72;
  return (
    <QPerson
      x={x}
      y={y}
      frame={f}
      scale={scale}
      phase={seed}
      body={woman ? 'dress' : 'coat'}
      shirt={COATS[seed % COATS.length]}
      pants="#24202e"
      shoe="#1F1D2B"
      skin={SKINS[seed % SKINS.length]}
      hair={woman ? (seed % 2 ? 'bun' : 'curly') : 'short'}
      hairTint={woman ? ['#5a3420', '#2a2535', '#8a3b22'][seed % 3] : ['#3a2418', '#1E1A2E', '#6a4a2a'][seed % 3]}
      wig={!woman && r < 0.45 ? (r < 0.2 ? '#E6E0D4' : '#C9B08C') : undefined}
      tricorn={!woman && r >= 0.45 ? (seed % 2 ? '#1d1a26' : '#3a2a22') : undefined}
      {...p}
    />
  );
};

// ------------------------------------------------------------------ backgrounds
export const NightSky: React.FC<{ f: number; id: string; top?: string; bottom?: string; stars?: number }> = ({ f, id, top = '#0b1030', bottom = '#2b2350', stars = 140 }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id})`} />
    {Array.from({ length: stars }).map((_, i) => (
      <circle key={i} cx={rnd(i * 3.1) * W} cy={rnd(i * 7.3) * H * 0.8} r={0.8 + rnd(i) * 2.2} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / (18 + (i % 9) * 4) + i))} />
    ))}
  </g>
);

export const Parchment: React.FC<{ id?: string }> = ({ id = 'parch' }) => (
  <g>
    <defs>
      <radialGradient id={id} cx="0.5" cy="0.45" r="0.8">
        <stop offset="0" stopColor="#f6ebcf" />
        <stop offset="0.7" stopColor="#e3cf9f" />
        <stop offset="1" stopColor="#b8955a" />
      </radialGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id})`} />
    {Array.from({ length: 40 }).map((_, i) => (
      <circle key={i} cx={rnd(i * 5.3) * W} cy={rnd(i * 2.9) * H} r={20 + rnd(i) * 90} fill="#8a6a3a" opacity={0.035} />
    ))}
  </g>
);

export const Wall: React.FC<{ color?: string; floor?: string }> = ({ color = '#3a2c3f', floor = '#4a3326' }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={1060} fill={color} />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={i * 180 - 40} y={-200} width={6} height={1060} fill="#000" opacity={0.08} />
    ))}
    <rect x={-200} y={720} width={W + 400} height={30} fill="#00000044" />
    <rect x={-200} y={860} width={W + 400} height={420} fill={floor} />
    {Array.from({ length: 14 }).map((_, i) => (
      <line key={i} x1={i * 160 - 100} y1={860} x2={i * 220 - 700} y2={1300} stroke="#000" strokeOpacity={0.15} strokeWidth={3} />
    ))}
  </g>
);

// London skyline 1720: St Paul's dome + spires + houses
export const LondonSkyline: React.FC<{ y: number; color: string; lit?: number; f?: number }> = ({ y, color, lit = 0, f = 0 }) => (
  <g>
    {Array.from({ length: 30 }).map((_, i) => {
      const x = i * 70 - 60;
      const h = 70 + rnd(i * 4.1) * 90;
      return (
        <g key={i}>
          <rect x={x} y={y - h} width={64} height={h + 400} fill={color} />
          <path d={`M ${x - 4} ${y - h} L ${x + 32} ${y - h - 34} L ${x + 68} ${y - h} Z`} fill={color} />
          <rect x={x + 18} y={y - h - 44} width={10} height={24} fill={color} />
          {[0, 1].map((r) =>
            [0, 1].map((c) => (
              <rect key={`${r}${c}`} x={x + 12 + c * 26} y={y - h + 20 + r * 34} width={14} height={18} fill="#ffc96a" opacity={rnd(i * 9 + r * 3 + c) < lit ? 0.75 + 0.25 * Math.sin(f / 20 + i) : 0} />
            ))
          )}
        </g>
      );
    })}
    {/* St Paul's */}
    <g transform={`translate(1180 ${y})`}>
      <rect x={-170} y={-150} width={340} height={560} fill={color} />
      <rect x={-110} y={-230} width={220} height={90} fill={color} />
      <path d="M -120 -230 Q -120 -400 0 -410 Q 120 -400 120 -230 Z" fill={color} />
      <rect x={-14} y={-470} width={28} height={70} fill={color} />
      <circle cx={0} cy={-482} r={14} fill={color} />
      <path d="M -6 -500 L 0 -530 L 6 -500 Z" fill={color} />
      {[-200, 200].map((x) => (
        <g key={x}>
          <rect x={x - 30} y={-260} width={60} height={300} fill={color} />
          <path d={`M ${x - 30} -260 L ${x} -330 L ${x + 30} -260 Z`} fill={color} />
        </g>
      ))}
    </g>
    {/* spires */}
    {[260, 620, 1580, 1800].map((x, i) => (
      <g key={x}>
        <rect x={x - 22} y={y - 220 - i * 10} width={44} height={400} fill={color} />
        <path d={`M ${x - 26} ${y - 220 - i * 10} L ${x} ${y - 380 - i * 14} L ${x + 26} ${y - 220 - i * 10} Z`} fill={color} />
      </g>
    ))}
  </g>
);

// Thames water with reflections
export const River: React.FC<{ y: number; f: number; color?: string }> = ({ y, f, color = '#1d2a48' }) => (
  <g>
    <rect x={-200} y={y} width={W + 400} height={H - y + 300} fill={color} />
    {Array.from({ length: 36 }).map((_, i) => {
      const yy = y + 14 + (i % 9) * 26;
      const x = ((rnd(i) * W + f * (1 + (i % 3))) % (W + 300)) - 150;
      return <rect key={i} x={x} y={yy} width={60 + rnd(i * 2) * 120} height={3} rx={2} fill="#ffd28a" opacity={0.18 + 0.12 * Math.sin(f / 12 + i)} />;
    })}
  </g>
);

// Galleon
export const Ship: React.FC<{ x: number; y: number; s?: number; f: number; flag?: string; dark?: boolean }> = ({ x, y, s = 1, f, flag = '#c8102e', dark: dk }) => {
  const rock = Math.sin(f / 18 + x) * 3;
  const hull = dk ? '#1c1626' : '#5a3a26';
  const sail = dk ? '#2c2538' : '#efe6d0';
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 14 + x) * 4}) scale(${s}) rotate(${rock})`}>
      <path d="M -170 -20 L 170 -20 L 130 50 L -130 50 Z" fill={hull} />
      <path d="M -170 -20 L -200 -60 L -120 -20 Z M 170 -20 L 210 -70 L 140 -20 Z" fill={hull} />
      {!dk && [-110, -60, -10, 40, 90].map((cx) => <rect key={cx} x={cx} y={0} width={18} height={12} fill="#2a1a12" />)}
      {[-80, 30, 120].map((mx, i) => (
        <g key={mx}>
          <rect x={mx - 4} y={-260 + i * 30} width={8} height={240 - i * 30} fill={hull} />
          <path d={`M ${mx - 70 + i * 10} ${-230 + i * 30} Q ${mx + 6} ${-215 + i * 30} ${mx + 70 - i * 10} ${-230 + i * 30} L ${mx + 62 - i * 10} ${-120 + i * 20} Q ${mx + 4} ${-100 + i * 20} ${mx - 62 + i * 10} ${-120 + i * 20} Z`} fill={sail} />
          <path d={`M ${mx - 56 + i * 10} ${-110 + i * 20} Q ${mx + 4} ${-95 + i * 20} ${mx + 56 - i * 10} ${-110 + i * 20} L ${mx + 50 - i * 10} ${-40} Q ${mx + 4} ${-30} ${mx - 50 + i * 10} ${-40} Z`} fill={sail} opacity={0.92} />
          <path d={`M ${mx + 4} ${-262 + i * 30} l 34 ${8 + Math.sin(f / 6 + i) * 4} l -34 10 Z`} fill={flag} />
        </g>
      ))}
    </g>
  );
};

// Gold coin (spins)
export const Coin: React.FC<{ x: number; y: number; r?: number; f: number; spin?: number; label?: string }> = ({ x, y, r = 40, f, spin = 1, label = '£' }) => {
  const sx = Math.abs(Math.cos(f / 10 * spin + x));
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.12, sx)} 1)`}>
      <circle r={r} fill={GOLD_D} />
      <circle r={r * 0.9} fill={GOLD} />
      <circle r={r * 0.72} fill="none" stroke={GOLD_D} strokeWidth={r * 0.06} />
      <text y={r * 0.3} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.9} fill={GOLD_D}>
        {label}
      </text>
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.12} fill="#fff" opacity={0.5} />
    </g>
  );
};

// Raining coins
export const CoinRain: React.FC<{ f: number; n?: number; seed?: number; speed?: number; from?: number }> = ({ f, n = 26, seed = 1, speed = 9, from = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = f - from - rnd(i + seed) * 40;
      if (t < 0) return null;
      const y = -80 + t * (speed + rnd(i * 3 + seed) * 6);
      if (y > H + 100) return null;
      return <Coin key={i} x={rnd(i * 7 + seed) * W} y={y} r={22 + rnd(i * 5) * 22} f={f + i * 5} />;
    })}
  </g>
);

// Share certificate
export const Share: React.FC<{ x: number; y: number; s?: number; rot?: number; label?: string; tint?: string }> = ({ x, y, s = 1, rot = 0, label = 'АКЦИЯ', tint = PAPER }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-95} y={-62} width={190} height={124} rx={6} fill="#00000044" transform="translate(6 8)" />
    <rect x={-95} y={-62} width={190} height={124} rx={6} fill={tint} stroke="#8a6a3a" strokeWidth={3} />
    <rect x={-84} y={-51} width={168} height={102} rx={4} fill="none" stroke="#b8955a" strokeWidth={2} strokeDasharray="6 4" />
    <text y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#5a3a1a">
      {label}
    </text>
    <path d="M -60 10 H 60 M -60 24 H 40" stroke="#8a6a3a" strokeWidth={3} />
    <circle cx={58} cy={36} r={14} fill="#c8102e" />
  </g>
);

// IOU / debt scroll
export const Scroll: React.FC<{ x: number; y: number; s?: number; rot?: number; text?: string }> = ({ x, y, s = 1, rot = 0, text = 'ДОЛГ' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-60} y={-80} width={120} height={160} fill="#e9dcb8" stroke="#8a6a3a" strokeWidth={3} />
    <rect x={-70} y={-92} width={140} height={22} rx={11} fill="#c9b07a" stroke="#8a6a3a" strokeWidth={3} />
    <rect x={-70} y={70} width={140} height={22} rx={11} fill="#c9b07a" stroke="#8a6a3a" strokeWidth={3} />
    <text y={-28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#7a2a1a">
      {text}
    </text>
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-42} y={-8 + i * 18} width={i === 3 ? 50 : 84} height={5} fill="#8a6a3a" opacity={0.6} />)}
  </g>
);

// Candle with flicker light
export const Candle: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const fl = 1 + Math.sin(f / 3) * 0.08 + Math.sin(f / 7.3) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy={-90} r={220 * fl} fill="url(#candleGlow)" />
      <rect x={-14} y={-70} width={28} height={70} rx={4} fill="#efe6d0" />
      <ellipse cy={0} rx={34} ry={8} fill="#8a6a3a" />
      <path d={`M 0 ${-118 * fl + 10} Q 12 -86 0 -72 Q -12 -86 0 ${-118 * fl + 10} Z`} fill="#ffcf5a" />
      <path d="M 0 -96 Q 5 -84 0 -76 Q -5 -84 0 -96 Z" fill="#fff6d0" />
    </g>
  );
};

export const PropDefs: React.FC = () => (
  <defs>
    <radialGradient id="candleGlow">
      <stop offset="0" stopColor="#ffcf7a" stopOpacity={0.55} />
      <stop offset="1" stopColor="#ffcf7a" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="goldGlow">
      <stop offset="0" stopColor={GOLD} stopOpacity={0.7} />
      <stop offset="1" stopColor={GOLD} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="redGlow">
      <stop offset="0" stopColor={RED} stopOpacity={0.6} />
      <stop offset="1" stopColor={RED} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="bubbleG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#bfefff" stopOpacity={0.55} />
      <stop offset="0.5" stopColor="#ff9be0" stopOpacity={0.18} />
      <stop offset="1" stopColor="#9be8ff" stopOpacity={0.45} />
    </linearGradient>
  </defs>
);

// Soap bubble with a label; pops at `popAt`
export const Bubble: React.FC<{ x: number; y: number; r: number; f: number; label?: string; popAt?: number }> = ({ x, y, r, f, label, popAt }) => {
  if (popAt !== undefined && f > popAt + 10) return null;
  const pk = popAt !== undefined && f > popAt ? (f - popAt) / 10 : 0;
  const wob = 1 + Math.sin(f / 9 + x) * 0.03;
  if (pk > 0)
    return (
      <g transform={`translate(${x} ${y})`} opacity={1 - pk}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * r * (0.6 + pk)} y1={Math.sin(a) * r * (0.6 + pk)} x2={Math.cos(a) * r * (0.8 + pk * 1.4)} y2={Math.sin(a) * r * (0.8 + pk * 1.4)} stroke="#cdf4ff" strokeWidth={5} strokeLinecap="round" />;
        })}
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${wob} ${2 - wob})`}>
      <circle r={r} fill="url(#bubbleG)" stroke="#e6fbff" strokeOpacity={0.8} strokeWidth={3} />
      <ellipse cx={-r * 0.4} cy={-r * 0.45} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.75} transform={`rotate(-35 ${-r * 0.4} ${-r * 0.45})`} />
      {label && (
        <text y={r * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={Math.min(34, r * 0.32)} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">
          {label}
        </text>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ HUD text helpers
export const Title: React.FC<{ x?: number; y: number; text: string; f: number; start?: number; size?: number; color?: string; sub?: string; stroke?: string }> = ({ x = 960, y, text, f, start = 0, size = 64, color = '#fff', sub, stroke = INK }) => {
  const k = ease(f, start, start + 10);
  if (k <= 0) return null;
  return (
    <Hud>
      <g transform={`translate(${x} ${y + (1 - k) * 30})`} opacity={k}>
        <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={stroke} strokeWidth={size * 0.12} paintOrder="stroke" letterSpacing={2}>
          {text}
        </text>
        {sub && (
          <text y={size * 0.85} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size * 0.42} fill="#e8dcc0" stroke={INK} strokeWidth={size * 0.06} paintOrder="stroke" letterSpacing={3}>
            {sub}
          </text>
        )}
      </g>
    </Hud>
  );
};

// Stamp that slams onto the screen
export const Stamp: React.FC<{ x: number; y: number; text: string; f: number; start: number; color?: string; rot?: number; size?: number }> = ({ x, y, text, f, start, color = RED, rot = -12, size = 70 }) => {
  if (f < start) return null;
  const s = slam(f, start, 12);
  const big = f - start < 5 ? 2.2 - (1.2 * (f - start)) / 5 : 1;
  const w = text.length * size * 0.68 + 60;
  return (
    <Hud>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.max(0.01, s) * big})`}>
        <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={12} fill="none" stroke={color} strokeWidth={10} />
        <text y={size * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={4}>
          {text}
        </text>
      </g>
    </Hud>
  );
};

// ------------------------------------------------------------------ the South Sea price chart
// month index 0 = Jan 1720 ... 11 = Dec 1720. Cited points: Jan ≈128, Apr ≈350, end-May ≈600, end-Jun 950, peak 1050, Dec 124.
// Intermediate points are interpolated for the drawing only.
export const PRICE: [number, number][] = [
  [0, 128], [0.8, 150], [1.6, 175], [2.4, 200], [3.0, 280], [3.5, 350], [4.0, 420], [4.9, 600], [5.5, 820], [5.9, 950], [6.25, 1050],
  [6.7, 960], [7.3, 820], [7.8, 640], [8.2, 420], [8.6, 220], [9.0, 190], [9.4, 230], [9.9, 200], [10.5, 160], [11, 124],
];
export const priceAt = (m: number) => {
  if (m <= PRICE[0][0]) return PRICE[0][1];
  for (let i = 1; i < PRICE.length; i++) {
    const [x1, y1] = PRICE[i];
    const [x0, y0] = PRICE[i - 1];
    if (m <= x1) return y0 + ((y1 - y0) * (m - x0)) / (x1 - x0);
  }
  return PRICE[PRICE.length - 1][1];
};
const MONTHS = ['ЯНВ', 'ФЕВ', 'МАР', 'АПР', 'МАЙ', 'ИЮН', 'ИЮЛ', 'АВГ', 'СЕН', 'ОКТ', 'НОЯ', 'ДЕК'];

export type Marker = { m: number; label: string; color?: string; at?: number };
export const Chart: React.FC<{ f: number; d: number; from: number; to: number; a?: number; b?: number; markers?: Marker[]; price?: boolean; red?: boolean; big?: string; bigAt?: number }> = ({
  f, d, from, to, a = 0.05, b = 0.75, markers = [], price = true, red, big, bigAt = 0.5,
}) => {
  const X0 = 210, X1 = 1760, Y0 = 900, Y1 = 170;
  const mx = (m: number) => X0 + ((X1 - X0) * m) / 11;
  const py = (p: number) => Y0 - ((Y0 - Y1) * p) / 1100;
  const cur = interpolate(f, [d * a, d * b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts: string[] = [];
  for (let m = 0; m <= cur + 1e-6; m += 0.04) pts.push(`${mx(m).toFixed(1)},${py(priceAt(m)).toFixed(1)}`);
  pts.push(`${mx(cur).toFixed(1)},${py(priceAt(cur)).toFixed(1)}`);
  const falling = priceAt(cur + 0.05) < priceAt(cur) - 1;
  const lineC = red || (falling && cur > 6.3) ? RED : GREEN;
  const tipX = mx(cur), tipY = py(priceAt(cur));
  const area = `M ${mx(0)} ${Y0} L ${pts.join(' L ')} L ${tipX} ${Y0} Z`;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#0f1424" />
      <defs>
        <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lineC} stopOpacity={0.45} />
          <stop offset="1" stopColor={lineC} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* ledger grid */}
      {[0, 200, 400, 600, 800, 1000].map((p) => (
        <g key={p}>
          <line x1={X0} x2={X1} y1={py(p)} y2={py(p)} stroke="#ffffff" strokeOpacity={0.08} strokeWidth={2} />
          <text x={X0 - 24} y={py(p) + 10} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#8f93b0">
            £{p}
          </text>
        </g>
      ))}
      {MONTHS.map((m, i) => (
        <text key={m} x={mx(i)} y={Y0 + 50} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={i <= cur + 0.01 ? '#e8dcc0' : '#4a4e68'}>
          {m}
        </text>
      ))}
      <text x={X1} y={110} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#8f93b0" letterSpacing={4}>
        АКЦИЯ КОМПАНИИ ЮЖНЫХ МОРЕЙ · 1720
      </text>
      <path d={area} fill="url(#areaG)" />
      <polyline points={pts.join(' ')} fill="none" stroke={lineC} strokeWidth={14} strokeOpacity={0.25} strokeLinejoin="round" />
      <polyline points={pts.join(' ')} fill="none" stroke={lineC} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {markers.map((mk, i) => {
        const show = mk.at === undefined ? cur >= mk.m : f >= d * mk.at;
        if (!show) return null;
        const k = ease(f, mk.at !== undefined ? d * mk.at : 0, (mk.at !== undefined ? d * mk.at : 0) + 10);
        const x = mx(mk.m), y = py(priceAt(mk.m));
        const c = mk.color ?? GOLD;
        const up = i % 2 === 0;
        return (
          <g key={i} opacity={k}>
            <line x1={x} x2={x} y1={y} y2={up ? y - 120 : y + 120} stroke={c} strokeWidth={4} strokeDasharray="8 6" />
            <circle cx={x} cy={y} r={14} fill={c} stroke={INK} strokeWidth={4} />
            <g transform={`translate(${x} ${up ? y - 140 : y + 160})`}>
              <rect x={-mk.label.length * 9.5 - 20} y={-34} width={mk.label.length * 19 + 40} height={50} rx={10} fill={INK} stroke={c} strokeWidth={3} />
              <text y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={c}>
                {mk.label}
              </text>
            </g>
          </g>
        );
      })}
      <circle cx={tipX} cy={tipY} r={16 + Math.sin(f / 3) * 3} fill={lineC} />
      <circle cx={tipX} cy={tipY} r={34 + (f % 20)} fill="none" stroke={lineC} strokeOpacity={1 - (f % 20) / 20} strokeWidth={3} />
      {price && (
        <g transform={`translate(${Math.min(tipX + 30, X1 - 220)} ${Math.max(tipY - 70, 150)})`}>
          <rect x={0} y={-48} width={220} height={70} rx={14} fill={INK} stroke={lineC} strokeWidth={4} />
          <text x={110} y={4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={lineC}>
            £{Math.round(priceAt(cur))}
          </text>
        </g>
      )}
      {big && f > d * bigAt && <BigTextLocal f={f} start={d * bigAt} text={big} color={red ? RED : GOLD} />}
    </g>
  );
};

const BigTextLocal: React.FC<{ f: number; start: number; text: string; color: string }> = ({ f, start, text, color }) => {
  const s = slam(f, start, 14);
  return (
    <Hud>
      <g transform={`translate(960 600) scale(${Math.max(0.01, s)}) rotate(-4)`}>
        <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190} fill={color} stroke={INK} strokeWidth={16} paintOrder="stroke" style={{ filter: `drop-shadow(0 0 30px ${color}88)` }}>
          {text}
        </text>
      </g>
    </Hud>
  );
};
