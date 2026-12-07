// Tech props for "internet" stories: big phone close-up, signal icons, card terminal, ATM, radio,
// antenna, server rack, shop shelves, network map, banknote, wallet, newspaper, chat/notification bubbles.
import React from 'react';
import { interpolate } from 'remotion';
import { FONT, clamp, ease } from './World';
import { rnd } from './Person';

const HAND = '#15131c';

// spinner ring (loading)
export const Spinner: React.FC<{ x: number; y: number; r?: number; f: number; color?: string }> = ({ x, y, r = 40, f, color = '#cfd6e6' }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 12})`}>
    {Array.from({ length: 10 }).map((_, i) => (
      <circle key={i} cx={Math.cos((i / 10) * Math.PI * 2) * r} cy={Math.sin((i / 10) * Math.PI * 2) * r} r={r * 0.13} fill={color} opacity={0.15 + (i / 10) * 0.85} />
    ))}
  </g>
);

// wifi glyph; off = red slash
export const WifiIcon: React.FC<{ x: number; y: number; s?: number; off?: boolean; color?: string }> = ({ x, y, s = 1, off, color = '#fff' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[60, 42, 24].map((r, i) => (
      <path key={i} d={`M ${-r} ${-r * 0.35} Q 0 ${-r * 1.25} ${r} ${-r * 0.35}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={off ? 0.35 : 1} />
    ))}
    <circle cx={0} cy={8} r={8} fill={color} opacity={off ? 0.35 : 1} />
    {off && <line x1={-55} y1={-70} x2={55} y2={20} stroke="#ff3b30" strokeWidth={12} strokeLinecap="round" />}
  </g>
);

export const Bars: React.FC<{ x: number; y: number; s?: number; n?: number; off?: boolean }> = ({ x, y, s = 1, n = 4, off }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={i * 22} y={-20 - i * 16} width={14} height={20 + i * 16} rx={3} fill="#fff" opacity={i < n && !off ? 1 : 0.25} />
    ))}
    {off && <line x1={-10} y1={-80} x2={90} y2={8} stroke="#ff3b30" strokeWidth={10} strokeLinecap="round" />}
  </g>
);

// big phone held up close to camera. children are drawn in screen space (0..w, 0..h)
export const BigPhone: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; f: number; screen?: string; children?: React.ReactNode; hand?: boolean; glow?: boolean }> = ({
  x, y, w = 380, h = 760, rot = 0, f, screen = '#10131f', children, hand = true, glow = true,
}) => {
  const id = `ph${Math.round(x)}${Math.round(y)}${w}`;
  const bob = Math.sin(f / 18) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot})`}>
      {glow && <ellipse cx={0} cy={0} rx={w * 1.1} ry={h * 0.8} fill="#9fd0ff" opacity={0.08} />}
      <rect x={-w / 2 + 10} y={-h / 2 + 16} width={w} height={h} rx={52} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={52} fill="#22202c" />
      <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={h - 6} rx={49} fill="none" stroke="#5a566e" strokeWidth={3} />
      <defs>
        <clipPath id={id}>
          <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={38} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={screen} />
        <g transform={`translate(${-w / 2 + 16} ${-h / 2 + 16})`}>{children}</g>
        <rect x={-w / 2} y={-h / 2} width={w * 0.5} height={h} fill="#fff" opacity={0.04} transform="skewX(-12)" />
      </g>
      <rect x={-50} y={-h / 2 + 28} width={100} height={26} rx={13} fill="#000" />
      {hand && (
        <g>
          <path d={`M ${-w / 2 - 30} ${h * 0.12} C ${-w / 2 - 60} ${h * 0.3} ${-w / 2 - 40} ${h * 0.55} ${-w / 2 + 40} ${h * 0.62} L ${w / 2 - 20} ${h * 0.64} C ${w / 2 + 40} ${h * 0.6} ${w / 2 + 40} ${h * 0.4} ${w / 2 + 6} ${h * 0.3} L ${w / 2 + 6} ${h * 0.75} L ${-w / 2 - 30} ${h * 0.8} Z`} fill={HAND} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={w / 2 - 14} y={-h * 0.05 + i * 70} width={46} height={58} rx={24} fill={HAND} />
          ))}
          <rect x={-w / 2 - 34} y={h * 0.02} width={56} height={150} rx={28} fill={HAND} transform={`rotate(-18 ${-w / 2} ${h * 0.1})`} />
          <rect x={-w / 2 - 60} y={h * 0.6} width={w + 80} height={h} fill={HAND} />
        </g>
      )}
    </g>
  );
};

// phone status bar (in screen space)
export const StatusBar: React.FC<{ w: number; time?: string; off?: boolean }> = ({ w, time = '7:00', off }) => (
  <g>
    <text x={34} y={58} fontFamily={FONT} fontWeight={800} fontSize={26} fill="#fff">{time}</text>
    <g transform={`translate(${w - 150} 56) scale(0.4)`}>
      <Bars x={0} y={0} off={off} />
    </g>
    <g transform={`translate(${w - 60} 58) scale(0.32)`}>
      <WifiIcon x={0} y={0} off={off} />
    </g>
  </g>
);

export const Bubble: React.FC<{ x: number; y: number; w: number; text: string; me?: boolean; f: number; start: number; size?: number; color?: string }> = ({ x, y, w, text, me, f, start, size = 24, color }) => {
  const k = ease(f, start, start + 6);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
      <rect x={me ? -w : 0} y={-34} width={w} height={60} rx={26} fill={color ?? (me ? '#3a7bff' : '#3a3850')} />
      <text x={me ? -w / 2 : w / 2} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill="#fff">{text}</text>
    </g>
  );
};

// notification card (screen space)
export const Notif: React.FC<{ x: number; y: number; w: number; title: string; body: string; f: number; start: number; color?: string }> = ({ x, y, w, title, body, f, start, color = '#3a7bff' }) => {
  const k = ease(f, start, start + 7);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y - (1 - k) * 60})`} opacity={k}>
      <rect x={0} y={0} width={w} height={92} rx={22} fill="#f2f1f7" opacity={0.96} />
      <rect x={14} y={18} width={56} height={56} rx={14} fill={color} />
      <text x={86} y={40} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#1a1824">{title}</text>
      <text x={86} y={72} fontFamily={FONT} fontWeight={600} fontSize={19} fill="#4a4858">{body}</text>
    </g>
  );
};

// card terminal on a counter
export const CardTerminal: React.FC<{ x: number; y: number; s?: number; f: number; err?: boolean; text?: string }> = ({ x, y, s = 1, f, err, text = 'CONNECTION ERROR' }) => {
  const blink = err ? (Math.floor(f / 8) % 2 ? 1 : 0.55) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={-200} width={140} height={210} rx={18} fill="#2b2935" />
      <rect x={-56} y={-186} width={112} height={74} rx={8} fill={err ? '#3a0d10' : '#123a2a'} />
      <text x={0} y={-155} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={13} fill={err ? '#ff5a4f' : '#7dffb0'} opacity={blink}>{text.split(' ')[0]}</text>
      <text x={0} y={-134} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={13} fill={err ? '#ff5a4f' : '#7dffb0'} opacity={blink}>{text.split(' ').slice(1).join(' ')}</text>
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-50 + (i % 3) * 36} y={-96 + Math.floor(i / 3) * 24} width={28} height={18} rx={5} fill={i === 9 ? '#d9452b' : i === 11 ? '#3fae5a' : '#4a4858'} />
      ))}
    </g>
  );
};

export const ATM: React.FC<{ x: number; y: number; s?: number; f: number; out?: boolean }> = ({ x, y, s = 1, f, out }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-420} width={300} height={420} rx={14} fill="#5d6a78" />
    <rect x={-150} y={-420} width={300} height={56} rx={14} fill="#2c6bd1" />
    <text x={0} y={-382} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">ATM</text>
    <rect x={-110} y={-340} width={220} height={140} rx={8} fill={out ? '#1a1a22' : '#1d3b5a'} />
    {out && (
      <g opacity={Math.floor(f / 10) % 2 ? 1 : 0.6}>
        <text x={0} y={-282} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#ff5a4f">OUT OF</text>
        <text x={0} y={-250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#ff5a4f">SERVICE</text>
      </g>
    )}
    {!out && <text x={0} y={-262} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#7dffb0">WELCOME</text>}
    <rect x={-90} y={-170} width={180} height={18} rx={9} fill="#20242c" />
    <rect x={-70} y={-120} width={140} height={60} rx={6} fill="#4a5662" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={-60 + (i % 3) * 42} y={-114 + Math.floor(i / 3) * 18} width={34} height={13} rx={3} fill="#c8ccd4" />
    ))}
  </g>
);

// kitchen / shortwave radio with glowing dial and animated speaker
export const Radio: React.FC<{ x: number; y: number; s?: number; f: number; on?: boolean; ham?: boolean }> = ({ x, y, s = 1, f, on = true, ham }) => {
  const pulse = on ? 0.5 + 0.5 * Math.abs(Math.sin(f / 3)) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-190} y={-150} width={380} height={150} rx={20} fill={ham ? '#2e3138' : '#8a5a3a'} />
      <rect x={-190} y={-150} width={380} height={18} rx={9} fill="#000" opacity={0.15} />
      <circle cx={-90} cy={-72} r={52} fill={ham ? '#1b1d22' : '#e9dcc0'} />
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={i} x1={-130} y1={-100 + i * 11} x2={-50} y2={-100 + i * 11} stroke={ham ? '#3a3e46' : '#b8a888'} strokeWidth={4} />
      ))}
      <rect x={10} y={-120} width={150} height={52} rx={8} fill={on ? '#ffcf6a' : '#3a3a3a'} />
      {on && <rect x={10} y={-120} width={150} height={52} rx={8} fill="#ffcf6a" opacity={0.4} transform="scale(1.02)" />}
      <rect x={30 + ((Math.sin(f / 40) + 1) / 2) * 110} y={-118} width={4} height={48} fill="#d9452b" />
      <circle cx={40} cy={-34} r={18} fill="#3a3a3a" />
      <circle cx={130} cy={-34} r={18} fill="#3a3a3a" />
      <line x1={40} y1={-34} x2={40 + Math.cos(f / 20) * 14} y2={-34 + Math.sin(f / 20) * 14} stroke="#ddd" strokeWidth={4} />
      {ham && <rect x={-40} y={-140} width={30} height={14} rx={3} fill={on ? '#ff5a4f' : '#552'} opacity={Math.floor(f / 6) % 2 ? 1 : 0.4} />}
      {on &&
        [0, 1, 2].map((i) => {
          const k = ((f / 14 + i / 3) % 1);
          return <path key={i} d={`M ${-170 - k * 90} ${-120} Q ${-200 - k * 110} -72 ${-170 - k * 90} -24`} fill="none" stroke="#ffe3a0" strokeWidth={6} opacity={(1 - k) * pulse} strokeLinecap="round" />;
        })}
    </g>
  );
};

// roof antenna mast
export const Antenna: React.FC<{ x: number; y: number; h?: number; f: number; waves?: boolean }> = ({ x, y, h = 360, f, waves = true }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={0} y1={0} x2={0} y2={-h} stroke="#2a2833" strokeWidth={10} />
    {[0.3, 0.55, 0.8].map((k, i) => (
      <line key={i} x1={-120 + i * 30} y1={-h * k} x2={120 - i * 30} y2={-h * k} stroke="#2a2833" strokeWidth={8} />
    ))}
    <line x1={0} y1={-h * 0.4} x2={-140} y2={0} stroke="#2a2833" strokeWidth={3} />
    <line x1={0} y1={-h * 0.4} x2={140} y2={0} stroke="#2a2833" strokeWidth={3} />
    <circle cx={0} cy={-h} r={10} fill="#ff5a4f" opacity={Math.floor(f / 10) % 2 ? 1 : 0.35} />
    {waves &&
      [0, 1, 2].map((i) => {
        const k = ((f / 24 + i / 3) % 1);
        return <circle key={i} cx={0} cy={-h} r={30 + k * 260} fill="none" stroke="#9fe6ff" strokeWidth={6 * (1 - k)} opacity={(1 - k) * 0.8} />;
      })}
  </g>
);

export const ServerRack: React.FC<{ x: number; y: number; s?: number; f: number; dead?: number; seed?: number }> = ({ x, y, s = 1, f, dead = 0, seed = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-560} width={220} height={560} rx={8} fill="#1f2230" />
    {Array.from({ length: 12 }).map((_, i) => (
      <g key={i}>
        <rect x={-96} y={-546 + i * 45} width={192} height={36} rx={4} fill="#2d3142" />
        {Array.from({ length: 5 }).map((__, j) => {
          const on = rnd(i * 7 + j + seed + Math.floor(f / 5)) > 0.4;
          const bad = rnd(i * 3 + j + seed) < dead;
          return <circle key={j} cx={-76 + j * 16} cy={-528 + i * 45} r={4} fill={bad ? '#ff3b30' : '#46e08a'} opacity={on || bad ? 1 : 0.25} />;
        })}
        <rect x={20} y={-536 + i * 45} width={64} height={16} rx={3} fill="#151722" />
      </g>
    ))}
  </g>
);

// shop shelving unit; fill 0..1 = how stocked
export const Shelves: React.FC<{ x: number; y: number; w?: number; fill: number; seed?: number }> = ({ x, y, w = 460, fill, seed = 1 }) => {
  const cols = ['#e8673a', '#f5b82e', '#4fa3a5', '#c95f7d', '#7c6fd6', '#5fb36b', '#e2e2e2'];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-600} width={w} height={600} fill="#c9c2b2" />
      <rect x={0} y={-600} width={w} height={600} fill="#000" opacity={0.06} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          {Array.from({ length: Math.floor(w / 46) }).map((_, i) => {
            const show = rnd(seed * 31 + r * 13 + i) < fill;
            if (!show) return null;
            const hh = 50 + rnd(seed + r * 5 + i) * 40;
            return <rect key={i} x={8 + i * 46} y={-470 + r * 140 - hh} width={38} height={hh} rx={4} fill={cols[Math.floor(rnd(seed * 3 + r + i * 7) * cols.length)]} />;
          })}
          <rect x={0} y={-470 + r * 140} width={w} height={14} fill="#8a8272" />
        </g>
      ))}
    </g>
  );
};

export const Banknote: React.FC<{ x: number; y: number; s?: number; rot?: number; value?: string }> = ({ x, y, s = 1, rot = 0, value = '20' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-160} y={-70} width={320} height={140} rx={8} fill="#8fbf7a" stroke="#4a7a3a" strokeWidth={5} />
    <rect x={-146} y={-56} width={292} height={112} rx={4} fill="none" stroke="#5f8f4f" strokeWidth={3} />
    <ellipse cx={0} cy={0} rx={44} ry={50} fill="#6f9f5f" />
    <circle cx={0} cy={-10} r={18} fill="#4a7a3a" />
    <path d="M -26 30 Q 0 6 26 30" fill="#4a7a3a" />
    <text x={-118} y={-22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#2f5a22">{value}</text>
    <text x={118} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#2f5a22">{value}</text>
  </g>
);

export const CreditCard: React.FC<{ x: number; y: number; s?: number; rot?: number; cracked?: number }> = ({ x, y, s = 1, rot = 0, cracked = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={1 - cracked * 0.5}>
    <rect x={-160} y={-100} width={320} height={200} rx={18} fill="#3a3f8f" />
    <rect x={-160} y={-100} width={320} height={200} rx={18} fill="url(#cardSheen)" opacity={0.3} />
    <rect x={-120} y={-40} width={60} height={46} rx={8} fill="#e8c35a" />
    <text x={-120} y={60} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#dfe2ff" letterSpacing={4}>•••• 4021</text>
    {cracked > 0 && <path d="M -40 -100 L -10 -30 L -50 10 L 0 60 L -20 100" fill="none" stroke="#ff3b30" strokeWidth={8 * cracked} />}
  </g>
);

// network map: nodes with links; `alive` 0..1 fraction of links lit, `wipe` 0..1 fraction of labels erased
export const NetMap: React.FC<{ f: number; alive: number; n?: number; seed?: number; x?: number; y?: number; w?: number; h?: number; color?: string; labels?: boolean }> = ({
  f, alive, n = 34, seed = 3, x = 160, y = 160, w = 1600, h = 760, color = '#69d2ff', labels,
}) => {
  const pts = Array.from({ length: n }).map((_, i) => [x + rnd(seed + i * 3) * w, y + rnd(seed + i * 5 + 1) * h] as [number, number]);
  const links: [number, number][] = [];
  pts.forEach((p, i) => {
    const near = pts.map((q, j) => [j, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2] as [number, number]).filter(([j]) => j > i).sort((a, b) => a[1] - b[1]).slice(0, 2);
    near.forEach(([j]) => links.push([i, j]));
  });
  return (
    <g>
      {links.map(([a, b], k) => {
        const on = rnd(k * 7 + seed) < alive;
        const P = pts[a], Q = pts[b];
        const t = ((f / 30 + rnd(k)) % 1);
        return (
          <g key={k}>
            <line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={on ? color : '#3a3550'} strokeWidth={on ? 4 : 2} opacity={on ? 0.8 : 0.5} strokeDasharray={on ? undefined : '8 10'} />
            {on && <circle cx={P[0] + (Q[0] - P[0]) * t} cy={P[1] + (Q[1] - P[1]) * t} r={6} fill="#fff" />}
          </g>
        );
      })}
      {pts.map((p, i) => {
        const on = rnd(i * 11 + seed) < alive + 0.1;
        return (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={on ? 14 : 10} fill={on ? color : '#4a4560'} />
            {on && <circle cx={p[0]} cy={p[1]} r={26 + Math.sin(f / 8 + i) * 4} fill={color} opacity={0.15} />}
            {labels && <rect x={p[0] + 18} y={p[1] - 8} width={50 + rnd(i) * 40} height={14} rx={7} fill="#cfd6e6" opacity={on ? 0.7 : 0.12} />}
          </g>
        );
      })}
    </g>
  );
};

export const Wallet: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-220} y={-130} width={440} height={260} rx={24} fill="#6b3f2a" />
    <rect x={-200} y={-110} width={400} height={220} rx={16} fill="#7f4c33" />
    <g opacity={open}>
      <rect x={-170} y={-150} width={150} height={100} rx={10} fill="#e9e3d0" transform="rotate(-8)" />
      <text x={-95} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#6a6658" transform="rotate(-8)">RECEIPT</text>
      <text x={-95} y={-64} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={16} fill="#8a8678" transform="rotate(-8)">2019</text>
      <rect x={10} y={-160} width={170} height={110} rx={12} fill="#e8673a" transform="rotate(6)" />
      <text x={95} y={-96} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#fff" transform="rotate(6)">GYM</text>
    </g>
    <rect x={-220} y={-40} width={440} height={170} rx={24} fill="#5a3322" />
    <line x1={-200} y1={-24} x2={200} y2={-24} stroke="#8a5a3a" strokeWidth={4} strokeDasharray="10 8" />
  </g>
);

export const Coin: React.FC<{ x: number; y: number; r?: number; label?: string }> = ({ x, y, r = 40, label = '1' }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#d6b04a" stroke="#9a7a2a" strokeWidth={5} />
    <text x={x} y={y + r * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r} fill="#8a6a1a">{label}</text>
  </g>
);

// hanging shop sign / poster
export const Sign: React.FC<{ x: number; y: number; w: number; h?: number; text: string; color?: string; bg?: string; size?: number; rot?: number }> = ({ x, y, w, h = 90, text, color = '#d9452b', bg = '#f4ecd8', size = 44, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={8} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={bg} stroke="#2a2638" strokeWidth={4} />
    <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}>{text}</text>
  </g>
);

export const Newspaper: React.FC<{ x: number; y: number; s?: number; rot?: number; head?: string }> = ({ x, y, s = 1, rot = 0, head = 'THE DAILY PAGE' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-170} y={-220} width={340} height={440} fill="#efe8d6" stroke="#bcb29a" strokeWidth={3} />
    <text x={0} y={-170} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={34} fill="#2a2638">{head}</text>
    <line x1={-150} y1={-150} x2={150} y2={-150} stroke="#2a2638" strokeWidth={3} />
    <text x={0} y={-108} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#2a2638">NETWORK</text>
    <text x={0} y={-74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#2a2638">STILL DOWN</text>
    <rect x={-150} y={-50} width={140} height={110} fill="#bcb29a" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={i < 5 ? 10 : -150} y={-46 + (i < 5 ? i : i - 5) * 22 + (i < 5 ? 0 : 130)} width={i < 5 ? 140 : 300} height={8} fill="#8a8272" />
    ))}
  </g>
);

// paper note with handwriting lines
export const Note: React.FC<{ x: number; y: number; s?: number; rot?: number; text?: string }> = ({ x, y, s = 1, rot = 0, text }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-60} width={160} height={120} fill="#fff6c8" stroke="#d8cc90" strokeWidth={2} />
    {text ? (
      text.split('|').map((t, i) => (
        <text key={i} x={0} y={-22 + i * 30} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontWeight={700} fontSize={20} fill="#2a3a7a">{t}</text>
      ))
    ) : (
      [0, 1, 2].map((i) => <path key={i} d={`M -60 ${-26 + i * 28} q 20 -8 40 0 t 40 0 t 40 0`} fill="none" stroke="#2a3a7a" strokeWidth={3} />)
    )}
  </g>
);

// grey "no map" screen with blue dot (screen space)
export const BlueDot: React.FC<{ w: number; h: number; f: number }> = ({ w, h, f }) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="#d9d9de" />
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={i} x1={0} y1={i * 90} x2={w} y2={i * 90} stroke="#cfcfd5" strokeWidth={2} />
    ))}
    <circle cx={w / 2} cy={h / 2} r={50 + 20 * ((f / 20) % 1)} fill="#3a7bff" opacity={0.25 * (1 - ((f / 20) % 1))} />
    <circle cx={w / 2} cy={h / 2} r={22} fill="#fff" />
    <circle cx={w / 2} cy={h / 2} r={16} fill="#3a7bff" />
    <text x={w / 2} y={h - 60} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#77778a">Map not available</text>
  </g>
);

// fading speech/thought cloud above a character (world space)
export const Speech: React.FC<{ x: number; y: number; text: string; f: number; start: number; end?: number; w?: number; size?: number; color?: string }> = ({ x, y, text, f, start, end = 1e9, w, size = 34, color = '#1a1824' }) => {
  const k = Math.min(ease(f, start, start + 6), 1 - ease(f, end, end + 6));
  if (k <= 0) return null;
  const lines = text.split('|');
  const ww = w ?? Math.max(...lines.map((l) => l.length)) * size * 0.6 + 60;
  const hh = lines.length * size * 1.25 + 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * k})`} opacity={k}>
      <rect x={-ww / 2} y={-hh} width={ww} height={hh} rx={28} fill="#fff" stroke="#1a1824" strokeWidth={4} />
      <path d="M -18 -2 L 0 34 L 22 -2 Z" fill="#fff" stroke="#1a1824" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-22} y={-8} width={46} height={8} fill="#fff" />
      {lines.map((l, i) => (
        <text key={i} x={0} y={-hh + 17 + size * 1.05 + i * size * 1.25} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={color}>{l}</text>
      ))}
    </g>
  );
};

// a typed headline that types out over time (HUD-free, world space)
export const TypeLine: React.FC<{ x: number; y: number; text: string; f: number; start: number; cps?: number; size?: number; color?: string; anchor?: 'middle' | 'start' }> = ({
  x, y, text, f, start, cps = 1.2, size = 48, color = '#fff', anchor = 'middle',
}) => {
  const n = Math.floor(interpolate(f, [start, start + text.length / cps], [0, text.length], clamp));
  if (n <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={800} fontSize={size} fill={color}>
      {text.slice(0, n)}
      {n < text.length && Math.floor(f / 6) % 2 ? '▌' : ''}
    </text>
  );
};
