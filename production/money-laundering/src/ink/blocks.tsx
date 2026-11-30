// Building blocks for ink sets: skies, walls, floors, windows, furniture, vehicles, buildings.
import React from 'react';
import { INK, PAL, ink, rnd, Box, Glow, W, H } from './core';
import { CashStack } from './props';

export const SKIES: Record<string, [string, string, string]> = {
  day: ['#a9c2c6', '#cfd8cf', '#e9e0c8'],
  dusk: ['#2f3450', '#8a6a7a', '#d99a6c'],
  night: ['#0f1624', '#1e2a3a', '#2c3a48'],
  sepia: ['#8a7658', '#b49a72', '#d6c29a'],
  fog: ['#9aa3a2', '#b7bcb6', '#c9c9bf'],
  storm: ['#3a4048', '#56606a', '#7a8088'],
};

export const Sky: React.FC<{ kind?: string; y1?: number; f?: number; stars?: boolean; clouds?: boolean; moon?: boolean }> = ({ kind = 'day', y1 = H, f = 0, stars, clouds = true, moon }) => {
  const [a, b, c] = SKIES[kind] ?? SKIES.day;
  const id = `sky-${kind}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="60%" stopColor={b} />
          <stop offset="100%" stopColor={c} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={y1 + 200} fill={`url(#${id})`} />
      {stars && Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 99) * y1 * 0.7} r={1 + rnd(i + 3) * 1.6} fill="#fff8e0" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
      {moon && <g><Glow x={1550} y={170} r={160} o={0.5} /><circle cx={1550} cy={170} r={52} fill="#f2ead0" {...ink(3)} /><circle cx={1530} cy={160} r={9} fill="#d8ceb0" /></g>}
      {clouds && kind !== 'night' && Array.from({ length: 5 }).map((_, i) => {
        const cx = ((rnd(i * 3) * W * 1.3 + f * (0.3 + rnd(i) * 0.3)) % (W + 400)) - 200;
        const cy = 80 + rnd(i * 7) * y1 * 0.35;
        const sc = 0.7 + rnd(i + 11) * 0.8;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${sc})`} opacity={0.8}>
            <path d="M-120 20 Q-120 -20 -70 -18 Q-60 -60 -10 -50 Q30 -80 70 -40 Q130 -40 120 20 Z" fill={kind === 'dusk' ? '#c49088' : kind === 'sepia' ? '#d8c8a4' : '#eef0e8'} {...ink(2.4)} />
            <path d="M-100 14 Q0 2 100 14" stroke={INK} strokeWidth={1.2} opacity={0.3} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

export const Wall: React.FC<{ y0?: number; y1: number; color: string; tex?: string; x0?: number; x1?: number; base?: boolean }> = ({ y0 = -100, y1, color, tex = 'plaster', x0 = -100, x1 = W + 100, base = true }) => (
  <g>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={color} />
    {tex !== 'none' && <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${tex})`} />}
    {/* stains and grime */}
    {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={x0 + rnd(i * 5 + y1) * (x1 - x0)} cy={y0 + 60 + rnd(i * 9 + y1) * (y1 - y0 - 80)} rx={40 + rnd(i) * 90} ry={20 + rnd(i + 2) * 50} fill="#2a1f14" opacity={0.05} />)}
    <rect x={x0} y={y1 - 220} width={x1 - x0} height={220} fill="url(#shadeDown)" opacity={0.35} />
    {base && <g><rect x={x0} y={y1 - 26} width={x1 - x0} height={26} fill="#3e3128" opacity={0.75} /><path d={`M${x0} ${y1 - 26} H${x1}`} {...ink(2.5)} /></g>}
  </g>
);

export const Floor: React.FC<{ y: number; color: string; tex?: string; y1?: number }> = ({ y, color, tex = 'boards', y1 = H + 100 }) => (
  <g>
    <rect x={-100} y={y} width={W + 200} height={y1 - y} fill={color} />
    {tex !== 'none' && <rect x={-100} y={y} width={W + 200} height={y1 - y} fill={`url(#${tex})`} />}
    <rect x={-100} y={y} width={W + 200} height={60} fill="url(#shadeUp)" opacity={0.6} />
    <path d={`M-100 ${y} H${W + 100}`} {...ink(3)} />
  </g>
);

export const Window: React.FC<{ x: number; y: number; w: number; h: number; view?: string; arch?: boolean; blinds?: boolean; bars?: boolean; f?: number; frame?: string }> = ({ x, y, w, h, view = 'day', arch, blinds, bars, f = 0, frame = '#5c4a3a' }) => {
  const id = `win${Math.round(x)}${Math.round(y)}`;
  const [a, , c] = SKIES[view] ?? SKIES.day;
  const shape = arch ? `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z` : `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
  return (
    <g>
      <defs>
        <clipPath id={id}><path d={shape} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={c} /></linearGradient>
      </defs>
      <path d={shape} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id})`}>
        {(view === 'night' || view === 'dusk') && Array.from({ length: 6 }).map((_, i) => {
          const bw = w / 4, bh = h * (0.3 + rnd(i + x) * 0.5);
          return <g key={i}><rect x={x + i * bw * 0.8 - 10} y={y + h - bh} width={bw} height={bh} fill={view === 'night' ? '#141c28' : '#3a3448'} {...ink(1.5)} />{Array.from({ length: 6 }).map((__, j) => rnd(i * 7 + j + x) > 0.5 ? <rect key={j} x={x + i * bw * 0.8 - 2 + (j % 2) * bw * 0.4} y={y + h - bh + 10 + Math.floor(j / 2) * 22} width={8} height={10} fill="#f2cf7a" opacity={0.8} /> : null)}</g>;
        })}
        {view === 'day' && <path d={`M${x} ${y + h * 0.75} q${w * 0.3} -30 ${w * 0.6} -6 t${w * 0.6} 0 V${y + h} H${x} Z`} fill="#8aa08a" opacity={0.7} />}
        <path d={`M${x + w * 0.15} ${y} L${x + w * 0.45} ${y} L${x + w * 0.05} ${y + h} L${x - w * 0.25} ${y + h} Z`} fill="#fff" opacity={0.12} />
        {blinds && Array.from({ length: Math.floor(h / 16) }).map((_, i) => <rect key={i} x={x} y={y + i * 16} width={w} height={9} fill="#d8cfb4" opacity={0.85} {...ink(1)} />)}
      </g>
      <path d={shape} fill="none" stroke={frame} strokeWidth={14} />
      <path d={shape} fill="none" {...ink(3)} />
      {!blinds && <path d={`M${x + w / 2} ${y + (arch ? 0 : 0)} V${y + h} M${x} ${y + h * 0.55} H${x + w}`} stroke={frame} strokeWidth={7} />}
      {bars && Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${x + (i + 1) * w / 6} ${y} V${y + h}`} {...ink(6)} />)}
      <rect x={x - 14} y={y + h} width={w + 28} height={14} fill={frame} {...ink(2.5)} />
      {f >= 0 && <path d={`M${x} ${y + h + 14} L${x - w * 0.4} ${y + h + 300} L${x + w * 1.1} ${y + h + 300} L${x + w} ${y + h + 14} Z`} fill="#fff6d0" opacity={view === 'night' ? 0 : 0.07} />}
    </g>
  );
};

export const Shelf: React.FC<{ x: number; y: number; w: number; h: number; fill?: 'boxes' | 'books' | 'files' | 'bottles' | 'cash' | 'jars'; seed?: number }> = ({ x, y, w, h, fill = 'books', seed = 1 }) => {
  const rows = Math.max(2, Math.round(h / 90));
  const rh = h / rows;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={PAL.woodD} {...ink(3)} />
      {Array.from({ length: rows }).map((_, r) => {
        const yy = y + r * rh;
        const items: React.ReactNode[] = [];
        let cx = x + 8;
        let i = 0;
        while (cx < x + w - 20) {
          const sd = seed * 31 + r * 17 + i;
          if (fill === 'books') {
            const bw = 12 + rnd(sd) * 14, bh = rh * (0.55 + rnd(sd + 1) * 0.35);
            items.push(<rect key={i} x={cx} y={yy + rh - 6 - bh} width={bw} height={bh} fill={['#7a3a2a', '#2f4f50', '#7d7a4a', '#5c3d25', '#9a7a4a', '#3a3a4a'][Math.floor(rnd(sd + 2) * 6)]} {...ink(1.6)} />);
            cx += bw + 1;
          } else if (fill === 'boxes' || fill === 'files') {
            const bw = 50 + rnd(sd) * 40, bh = rh * (0.5 + rnd(sd + 1) * 0.4);
            items.push(<g key={i}><rect x={cx} y={yy + rh - 6 - bh} width={bw} height={bh} fill={fill === 'files' ? '#c9b88a' : '#b8915e'} {...ink(2)} />{fill === 'files' && <rect x={cx + bw * 0.3} y={yy + rh - 6 - bh * 0.7} width={bw * 0.4} height={12} fill="#efe7cf" {...ink(1)} />}</g>);
            cx += bw + 6;
          } else if (fill === 'cash') {
            items.push(<CashStack key={i} x={cx + 40} y={yy + rh - 6} s={0.5} rows={3} seed={sd} />);
            cx += 90;
          } else {
            const bw = 16 + rnd(sd) * 10, bh = rh * (0.4 + rnd(sd + 1) * 0.35);
            items.push(<path key={i} d={`M${cx} ${yy + rh - 6} v${-bh * 0.7} q${bw / 2} ${-bh * 0.5} ${bw} 0 v${bh * 0.7} z`} fill={['#4f7a50', '#7a3a2a', '#c9b88a', '#5f6a7a'][Math.floor(rnd(sd + 2) * 4)]} {...ink(1.6)} />);
            cx += bw + 6;
          }
          i++;
        }
        return <g key={r}>{items}<rect x={x} y={yy + rh - 8} width={w} height={8} fill={PAL.wood} {...ink(2)} /></g>;
      })}
      <rect x={x} y={y} width={w} height={h} fill="url(#hatchL)" opacity={0.4} />
    </g>
  );
};

export const Frame: React.FC<{ x: number; y: number; w: number; h: number; art?: string; gold?: boolean }> = ({ x, y, w, h, art = '#7d8a6a', gold }) => (
  <g>
    <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill={gold ? '#c9a24a' : PAL.woodD} {...ink(3)} />
    <rect x={x} y={y} width={w} height={h} fill={art} {...ink(2)} />
    <path d={`M${x} ${y + h * 0.7} q${w * 0.3} ${-h * 0.3} ${w * 0.6} ${-h * 0.1} t${w * 0.4} ${-h * 0.2} V${y + h} H${x} Z`} fill="#000" opacity={0.18} />
    <circle cx={x + w * 0.7} cy={y + h * 0.3} r={Math.min(w, h) * 0.12} fill="#f2d38a" opacity={0.8} />
  </g>
);

export const Door: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; num?: string; open?: boolean; glow?: boolean }> = ({ x, y, w = 150, h = 320, color = '#6e5038', num, open, glow }) => (
  <g>
    <rect x={x - 10} y={y - 10} width={w + 20} height={h + 10} fill="#3a2a1e" {...ink(3)} />
    {open ? <rect x={x} y={y} width={w} height={h} fill={glow ? '#f6dc9a' : '#141210'} /> : <Box x={x} y={y} w={w} h={h} fill={color} tex="panel" hatch="r" />}
    {glow && <Glow x={x + w / 2} y={y + h / 2} r={w * 1.4} o={0.6} />}
    {!open && <circle cx={x + w - 22} cy={y + h * 0.55} r={7} fill="#c9a24a" {...ink(2)} />}
    {num && <text x={x + w / 2} y={y + 70} textAnchor="middle" fontSize={54} fontWeight={800} fill="#e9dfc8" stroke={INK} strokeWidth={2} fontFamily="Georgia, serif">{num}</text>}
  </g>
);

export const HangLamp: React.FC<{ x: number; y: number; len?: number; f?: number; o?: number; bare?: boolean }> = ({ x, y, len = 120, f = 0, o = 0.9, bare }) => {
  const sw = Math.sin(f / 30 + x) * 2;
  return (
    <g transform={`rotate(${sw} ${x} ${y - len})`}>
      <path d={`M${x} ${y - len} V${y}`} {...ink(2.5)} />
      <Glow x={x} y={y + 30} r={260} o={o * 0.7} />
      {bare ? <circle cx={x} cy={y + 14} r={14} fill="#fff2c0" {...ink(2)} /> : <g><path d={`M${x - 44} ${y + 34} L${x - 18} ${y} H${x + 18} L${x + 44} ${y + 34} Z`} fill="#2f4f50" {...ink(3)} /><ellipse cx={x} cy={y + 36} rx={18} ry={7} fill="#fff2c0" /></g>}
      <path d={`M${x - 46} ${y + 36} L${x - 260} ${y + 700} L${x + 260} ${y + 700} L${x + 46} ${y + 36} Z`} fill="#fff1c4" opacity={o * 0.07} />
    </g>
  );
};

export const DeskLamp: React.FC<{ x: number; y: number; face?: number }> = ({ x, y, face = 1 }) => (
  <g>
    <Glow x={x + face * 50} y={y - 20} r={220} o={0.75} />
    <ellipse cx={x} cy={y} rx={30} ry={8} fill="#2f4a3a" {...ink(2.5)} />
    <path d={`M${x} ${y} L${x - face * 20} ${y - 70} L${x + face * 30} ${y - 110}`} fill="none" {...ink(5)} />
    <path d={`M${x + face * 10} ${y - 120} L${x + face * 70} ${y - 100} L${x + face * 48} ${y - 70} Z`} fill="#2f6a4a" {...ink(3)} />
  </g>
);

export const Desk: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string }> = ({ x, y, w = 520, h = 150, color = PAL.wood }) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={22} fill={PAL.woodL} {...ink(3)} />
    <Box x={x - w / 2 + 10} y={y + 22} w={w - 20} h={h} fill={color} hatch="b" tex="boards" />
    <path d={`M${x - w / 2 + 40} ${y + 60} h120 M${x + w / 2 - 160} ${y + 60} h120`} {...ink(2)} />
  </g>
);

export const Plant: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(f / 40 + i) * 0.03;
      const l = 90 + rnd(i) * 70;
      return <path key={i} d={`M0 -50 Q${Math.cos(a) * l * 0.4} ${-50 + Math.sin(a) * l * 0.6} ${Math.cos(a) * l} ${-50 + Math.sin(a) * l} Q${Math.cos(a) * l * 0.6 + 20} ${-50 + Math.sin(a) * l * 0.5} 0 -50`} fill={i % 2 ? '#5f7a4a' : '#4a6a3e'} {...ink(2)} />;
    })}
    <path d="M-34 -54 H34 L26 0 H-26 Z" fill="#9a5a3a" {...ink(3)} />
  </g>
);

export const Column: React.FC<{ x: number; y0: number; y1: number; w?: number }> = ({ x, y0, y1, w = 90 }) => (
  <g>
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="#d8d0bc" />
    {[0.2, 0.4, 0.6, 0.8].map((k) => <path key={k} d={`M${x - w / 2 + w * k} ${y0 + 30} V${y1 - 30}`} stroke={INK} strokeWidth={1.4} opacity={0.4} />)}
    <rect x={x + w * 0.15} y={y0} width={w * 0.35} height={y1 - y0} fill="url(#hatchL)" />
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="none" {...ink(3)} />
    <rect x={x - w / 2 - 16} y={y0 - 30} width={w + 32} height={30} fill="#cfc6b0" {...ink(3)} />
    <rect x={x - w / 2 - 16} y={y1} width={w + 32} height={30} fill="#cfc6b0" {...ink(3)} />
  </g>
);

export const Counter: React.FC<{ y: number; h?: number; color?: string; x0?: number; x1?: number }> = ({ y, h = 220, color = PAL.woodD, x0 = -100, x1 = W + 100 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={24} fill="#b8a888" {...ink(3)} />
    <rect x={x0} y={y + 24} width={x1 - x0} height={h} fill={color} />
    <rect x={x0} y={y + 24} width={x1 - x0} height={h} fill="url(#panel)" />
    <rect x={x0} y={y + 24} width={x1 - x0} height={h} fill="url(#shadeDown)" />
    <path d={`M${x0} ${y + 24} H${x1}`} {...ink(3)} />
  </g>
);

export const Monitor: React.FC<{ x: number; y: number; w?: number; h?: number; screen?: string; f?: number; content?: 'graph' | 'cam' | 'code' | 'alarm' | 'blank'; seed?: number }> = ({ x, y, w = 200, h = 140, screen = '#2f4a4a', f = 0, content = 'graph', seed = 1 }) => (
  <g>
    <rect x={x - w / 2 - 12} y={y - h / 2 - 12} width={w + 24} height={h + 24} rx={8} fill="#2a2a2a" {...ink(3)} />
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={content === 'alarm' && Math.floor(f / 8) % 2 ? '#6a2a24' : screen} />
    <Glow x={x} y={y} r={w * 0.9} o={0.25} id={content === 'alarm' ? 'glowR' : 'glowB'} />
    {content === 'graph' && <path d={Array.from({ length: 10 }).map((_, i) => `${i ? 'L' : 'M'}${x - w / 2 + 10 + i * (w - 20) / 9} ${y + h / 3 - rnd(i + seed) * h * 0.6}`).join(' ')} fill="none" stroke="#9fe39a" strokeWidth={3} />}
    {content === 'code' && Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${x - w / 2 + 12} ${y - h / 2 + 16 + i * 16} h${30 + rnd(i + seed + Math.floor(f / 10)) * (w - 60)}`} stroke="#9fe39a" strokeWidth={4} />)}
    {content === 'cam' && <g><rect x={x - w / 2 + 6} y={y - h / 2 + 6} width={w - 12} height={h - 12} fill="#3a4a3a" /><circle cx={x - w / 4} cy={y + 6} r={14} fill="#9a9a7a" /><circle cx={x + w / 5} cy={y + 10} r={14} fill="#9a9a7a" /><path d={`M${x - w / 2} ${y + h / 4} H${x + w / 2}`} stroke="#7a8a6a" strokeWidth={3} /></g>}
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="none" {...ink(2)} />
    <path d={`M${x - 20} ${y + h / 2 + 12} L${x - 30} ${y + h / 2 + 44} H${x + 30} L${x + 20} ${y + h / 2 + 12}`} fill="#2a2a2a" {...ink(2.5)} />
  </g>
);

export const Car: React.FC<{ x: number; y: number; s?: number; color?: string; face?: number; kind?: 'sedan' | 'sport' | 'vintage' | 'truck'; f?: number }> = ({ x, y, s = 1, color = '#a83a32', face = 1, kind = 'sedan', f = 0 }) => {
  const wr = f * 0.2;
  const wheel = (wx: number) => <g transform={`translate(${wx} -30)`}><circle r={30} fill="#1e1c1a" {...ink(3)} /><circle r={12} fill="#9a9a9a" {...ink(2)} /><path d={`M${Math.cos(wr) * 12} ${Math.sin(wr) * 12} L${-Math.cos(wr) * 12} ${-Math.sin(wr) * 12}`} {...ink(2)} /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * face} ${s})`}>
      <ellipse cx={0} cy={0} rx={160} ry={14} fill="#000" opacity={0.3} />
      {kind === 'sport' && <g><path d="M-160 -30 Q-160 -70 -110 -76 L-50 -110 Q20 -120 70 -84 L150 -70 Q170 -60 166 -30 Z" fill={color} {...ink(3.5)} /><path d="M-40 -100 L60 -86 L-60 -80 Z" fill="#2f3a40" {...ink(2)} /></g>}
      {kind === 'sedan' && <g><path d="M-170 -30 V-70 Q-160 -86 -120 -88 L-80 -140 H70 L120 -90 Q170 -86 172 -60 V-30 Z" fill={color} {...ink(3.5)} /><path d="M-66 -130 H-10 V-92 H-100 Z M4 -130 H62 L100 -92 H4 Z" fill="#a8c0c4" {...ink(2.5)} /></g>}
      {kind === 'vintage' && <g><path d="M-170 -30 Q-180 -80 -120 -84 L-80 -150 H60 L90 -86 Q170 -86 170 -40 V-30 Z" fill={color} {...ink(3.5)} /><path d="M-70 -140 H-10 V-92 H-96 Z M4 -140 H50 L74 -92 H4 Z" fill="#7a8a8a" {...ink(2.5)} /><path d="M-170 -50 q-20 0 -20 20" fill="none" {...ink(3)} /></g>}
      {kind === 'truck' && <g><rect x={-200} y={-180} width={250} height={150} fill="#d8cfb4" {...ink(3.5)} /><path d="M50 -30 V-130 H130 L170 -80 V-30 Z" fill={color} {...ink(3.5)} /><path d="M70 -120 H125 L150 -86 H70 Z" fill="#a8c0c4" {...ink(2.5)} /></g>}
      <rect x={-160} y={-58} width={320} height={6} fill="#000" opacity={0.15} />
      {wheel(-100)}{wheel(105)}
      <circle cx={160} cy={-58} r={8} fill="#f2e2a0" {...ink(2)} />
    </g>
  );
};

export const Building: React.FC<{ x: number; y: number; w: number; h: number; color?: string; lit?: number; seed?: number; roof?: boolean }> = ({ x, y, w, h, color = '#6a6458', lit = 0.4, seed = 1, roof }) => {
  const cols = Math.max(2, Math.floor(w / 46));
  const rows = Math.max(2, Math.floor(h / 60));
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={color} {...ink(3)} />
      <rect x={x + w * 0.75} y={y - h} width={w * 0.25} height={h} fill="url(#hatchL)" />
      {Array.from({ length: rows }).map((_, r) => Array.from({ length: cols }).map((__, c) => {
        const on = rnd(seed * 131 + r * 17 + c) < lit;
        return <rect key={`${r}-${c}`} x={x + 12 + c * ((w - 24) / cols)} y={y - h + 16 + r * ((h - 30) / rows)} width={(w - 24) / cols - 12} height={(h - 30) / rows - 22} fill={on ? '#f2cf7a' : '#3a4048'} opacity={on ? 0.9 : 0.7} {...ink(1.3)} />;
      }))}
      {roof && <path d={`M${x - 10} ${y - h} H${x + w + 10} V${y - h - 14} H${x - 10} Z`} fill="#4a443a" {...ink(2.5)} />}
    </g>
  );
};

export const Skyline: React.FC<{ y: number; n?: number; seed?: number; lit?: number; color?: string; hmin?: number; hmax?: number }> = ({ y, n = 14, seed = 1, lit = 0.35, color = '#5a5a5a', hmin = 160, hmax = 420 }) => {
  let x = -60;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n && x < W + 60; i++) {
    const w = 110 + rnd(seed + i * 3) * 120;
    const h = hmin + rnd(seed + i * 7) * (hmax - hmin);
    out.push(<Building key={i} x={x} y={y} w={w} h={h} color={color} lit={lit} seed={seed + i} roof />);
    x += w - 6;
  }
  return <g>{out}</g>;
};

export const Shop: React.FC<{ x: number; y: number; w?: number; h?: number; kind: 'carwash' | 'pizza' | 'laundry' | 'cafe' | 'bank' | 'shop'; lit?: boolean; flag?: boolean; f?: number }> = ({ x, y, w = 420, h = 420, kind, lit, flag, f = 0 }) => {
  const col = { carwash: '#5f7a8a', pizza: '#9a4a36', laundry: '#4f7a78', cafe: '#7d7a4a', bank: '#8d8a80', shop: '#7a6a5a' }[kind];
  const awn = { carwash: '#2f6a8a', pizza: '#b8463a', laundry: '#e6dfcc', cafe: '#c08a4a', bank: '#5e5c56', shop: '#4f7a78' }[kind];
  return (
    <g>
      <Box x={x} y={y - h} w={w} h={h} fill={col} tex="brick" hatch="r" />
      <rect x={x + 30} y={y - h * 0.62} width={w - 60} height={h * 0.62 - 10} fill={lit ? '#f2d38a' : '#3a4a52'} {...ink(3)} />
      {lit && <Glow x={x + w / 2} y={y - h * 0.3} r={w * 0.7} o={0.5} />}
      <path d={`M${x + 20} ${y - h * 0.68} H${x + w - 20} L${x + w} ${y - h * 0.56} H${x} Z`} fill={awn} {...ink(3)} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${x + 20 + i * (w - 40) / 6} ${y - h * 0.68} L${x + i * w / 6} ${y - h * 0.56}`} stroke="#fff" strokeWidth={10} opacity={0.35} />)}
      <rect x={x + w * 0.2} y={y - h * 0.92} width={w * 0.6} height={h * 0.16} rx={6} fill="#e9dfc8" {...ink(3)} />
      {kind === 'pizza' && <g transform={`translate(${x + w / 2} ${y - h * 0.84})`}><path d="M-24 18 L0 -24 L24 18 Z" fill="#e8b84a" {...ink(2.5)} /><circle cx={-4} cy={4} r={5} fill="#b8463a" /></g>}
      {kind === 'carwash' && <g transform={`translate(${x + w / 2} ${y - h * 0.84})`}><path d="M-40 10 q0 -18 18 -20 l10 -12 h28 l12 12 q14 2 12 20 z" fill="#5f8aa0" {...ink(2.5)} />{[0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 30} cy={-26 - (f / 2 + i * 10) % 20} r={6} fill="#cfe6ea" {...ink(1.5)} />)}</g>}
      {kind === 'laundry' && <g transform={`translate(${x + w / 2} ${y - h * 0.84})`}><rect x={-22} y={-22} width={44} height={44} rx={4} fill="#efe7cf" {...ink(2.5)} /><circle cx={0} cy={2} r={13} fill="#86a8a0" {...ink(2)} /></g>}
      {kind === 'cafe' && <g transform={`translate(${x + w / 2} ${y - h * 0.84})`}><path d="M-18 -14 H18 V8 Q18 18 0 18 Q-18 18 -18 8 Z" fill="#efe7cf" {...ink(2.5)} /><path d="M18 -6 q12 0 12 8 q0 8 -12 8" fill="none" {...ink(2.5)} /></g>}
      {kind === 'bank' && <g transform={`translate(${x + w / 2} ${y - h * 0.84})`}><path d="M-30 14 H30 M-26 14 V-6 M-10 14 V-6 M10 14 V-6 M26 14 V-6 M-34 -6 H34 L0 -24 Z" fill="none" {...ink(3)} /></g>}
      {flag && <g transform={`translate(${x + w - 40} ${y - h})`}><path d="M0 0 V-150" {...ink(5)} /><path d={`M0 -150 q40 ${-10 + Math.sin(f / 4) * 8} 80 0 q-10 20 0 40 q-40 ${10 + Math.sin(f / 4) * 8} -80 0 Z`} fill="#c4402e" {...ink(3)} /></g>}
    </g>
  );
};

export const StreetLamp: React.FC<{ x: number; y: number; on?: boolean; h?: number }> = ({ x, y, on = true, h = 420 }) => (
  <g>
    {on && <Glow x={x + 40} y={y - h + 20} r={260} o={0.7} />}
    {on && <path d={`M${x + 20} ${y - h + 30} L${x - 120} ${y} L${x + 200} ${y} L${x + 60} ${y - h + 30} Z`} fill="#fff1c4" opacity={0.08} />}
    <path d={`M${x} ${y} V${y - h} q0 -30 40 -30`} fill="none" {...ink(7)} stroke="#2a2a2a" />
    <path d={`M${x} ${y} V${y - h} q0 -30 40 -30`} fill="none" {...ink(2)} />
    <path d={`M${x + 20} ${y - h - 20} h44 l-8 30 h-28 z`} fill="#3a3a3a" {...ink(2.5)} />
    <ellipse cx={x + 42} cy={y - h + 12} rx={14} ry={6} fill={on ? '#fff2c0' : '#777'} />
  </g>
);

export const Container: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string }> = ({ x, y, w = 300, h = 130, color = '#9a4a36' }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={color} {...ink(3)} />
    {Array.from({ length: Math.floor(w / 18) }).map((_, i) => <path key={i} d={`M${x + 9 + i * 18} ${y - h + 8} V${y - 8}`} stroke={INK} strokeWidth={1.4} opacity={0.4} />)}
    <rect x={x} y={y - h} width={w} height={h} fill="url(#shadeDown)" opacity={0.5} />
  </g>
);

export const Crane: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 0 L-20 -420 L20 -420 L40 0 M-30 -100 L30 -200 M30 -100 L-30 -200 M-26 -260 L26 -340 M26 -260 L-26 -340" fill="none" stroke="#c9a24a" strokeWidth={9} />
    <path d="M-40 0 L-20 -420 L20 -420 L40 0" fill="none" {...ink(2.5)} />
    <path d="M-160 -420 H360 V-450 H-160 Z" fill="#c9a24a" {...ink(3)} />
    <path d="M300 -420 V-260" {...ink(2)} />
    <rect x={280} y={-260} width={40} height={20} fill="#555" {...ink(2)} />
  </g>
);

export const Water: React.FC<{ y: number; color?: string; f?: number; y1?: number }> = ({ y, color = '#3f6a70', f = 0, y1 = H + 100 }) => (
  <g>
    <rect x={-100} y={y} width={W + 200} height={y1 - y} fill={color} />
    {Array.from({ length: 40 }).map((_, i) => {
      const xx = ((rnd(i) * W + f * (0.5 + rnd(i + 1))) % (W + 200)) - 100;
      const yy = y + 20 + rnd(i + 7) * (y1 - y - 40);
      return <path key={i} d={`M${xx} ${yy} q20 -8 40 0 t40 0`} fill="none" stroke="#d8e6e0" strokeWidth={2} opacity={0.35} />;
    })}
    <path d={`M-100 ${y} H${W + 100}`} {...ink(3)} />
  </g>
);

export const Ship: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-520 -120 H560 L500 20 H-470 Z" fill="#3a3a40" {...ink(4)} />
    <rect x={-520} y={-120} width={1080} height={22} fill="#9a3a32" />
    {Array.from({ length: 24 }).map((_, i) => <Container key={i} x={-440 + (i % 8) * 110} y={-120 - Math.floor(i / 8) * 60} w={108} h={60} color={['#9a4a36', '#4f7a78', '#c9a24a', '#5f6a7a', '#7d7a4a', '#a8463a'][Math.floor(rnd(i * 5) * 6)]} />)}
    <rect x={430} y={-330} width={110} height={210} fill="#e6dfcc" {...ink(3)} />
    {[0, 1, 2].map((i) => <rect key={i} x={445} y={-310 + i * 50} width={80} height={22} fill="#3a4a52" {...ink(1.5)} />)}
  </g>
);

export const Chandelier: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={30} r={240} o={0.8} />
    <path d="M0 -200 V0" {...ink(3)} />
    <path d="M-90 10 Q0 70 90 10" fill="none" stroke="#c9a24a" strokeWidth={8} />
    {[-90, -45, 0, 45, 90].map((dx) => <g key={dx}><path d={`M${dx} ${10 + Math.abs(dx) * -0.2} v-24`} {...ink(3)} /><ellipse cx={dx} cy={-20 + Math.abs(dx) * -0.2} rx={7} ry={11} fill="#fff2c0" /></g>)}
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-80 + i * 20} ${30} l0 22`} stroke="#e9f2f2" strokeWidth={3} />)}
  </g>
);

export const Darken: React.FC<{ o?: number; color?: string }> = ({ o = 0.35, color = '#0c0a14' }) => <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={color} opacity={o} />;
export const Sepia: React.FC = () => <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#a8824a" opacity={0.28} style={{ mixBlendMode: 'multiply' }} />;
