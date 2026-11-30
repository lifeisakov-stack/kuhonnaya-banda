// Round-head stick figure ("Guy"): huge round head, dot eyes, small clothed body, thin ink arms/legs, mitten hands.
import React from 'react';
import { INK, PAL, rnd, ink, lerp, clamp01 } from './core';
import { Item } from './props';

export type Actor = {
  k: string; x: number; y: number; s?: number; face?: number; facing?: 'left' | 'right' | 'front' | 'back';
  pose?: string; item?: string; walk?: [number, number]; seed?: number; mouth?: string; brows?: string;
  shades?: boolean; hat?: boolean; stripes?: boolean; unmask?: boolean; sitback?: boolean;
};

type Look = {
  skin: string; top: string; top2?: string; kind: 'hoodie' | 'suit' | 'coat' | 'dress' | 'shirt' | 'vest' | 'apron' | 'uniform' | 'sweater' | 'robe';
  hair?: 'slick' | 'curly' | 'bun' | 'bob' | 'grey' | 'long' | 'short' | 'none'; hairC?: string;
  hat?: 'cap' | 'fedora' | 'police' | 'chef' | 'beret' | 'hood' | 'kufi'; hatC?: string;
  tie?: string; mustache?: boolean; glasses?: boolean; mask?: boolean; pin?: boolean; chain?: boolean; small?: number; bow?: boolean;
};

const SK = PAL.skin;
const pick = <T,>(a: T[], s: number) => a[Math.floor(rnd(s) * a.length) % a.length];

export const lookOf = (a: Actor): Look => {
  const sd = a.seed ?? 1;
  const L: Record<string, () => Look> = {
    thug: () => ({ skin: pick([SK[1], SK[2], SK[0]], sd), top: pick(['#77756e', '#5f6a6c', '#6b5f55'], sd + 1), kind: 'hoodie', hat: 'cap', hatC: '#24221f' }),
    hood: () => ({ skin: SK[1], top: '#33363a', kind: 'hoodie', hat: 'hood', hatC: '#2a2c30' }),
    teller: () => ({ skin: SK[0], top: '#e9e2d0', kind: 'shirt', hair: 'bun', hairC: '#6a4026' }),
    woman: () => ({ skin: pick(SK.slice(0, 4), sd), top: pick(['#a2513f', '#4f7a78', '#7d7a4a', '#8a6a9a', '#c08a4a'], sd + 2), kind: 'dress', hair: pick(['bob', 'bun', 'long'] as const, sd + 3), hairC: pick(['#3a2618', '#6a4026', '#1f1a16', '#a8743c'], sd + 4) }),
    man: () => ({ skin: pick(SK.slice(0, 4), sd), top: pick(['#4f7a78', '#a2513f', '#7d7a4a', '#5f6a7a', '#b49a6a'], sd + 2), kind: 'shirt', hair: pick(['none', 'short', 'none'] as const, sd + 5), hairC: '#2b2018' }),
    old: () => ({ skin: SK[0], top: '#8a7a62', kind: 'sweater', hair: 'grey', hairC: '#d8d4cc' }),
    kid: () => ({ skin: SK[1], top: '#d0a040', kind: 'shirt', hair: 'short', hairC: '#3a2618', small: 0.72 }),
    banker: () => ({ skin: pick([SK[0], SK[4]], sd), top: '#2f3746', kind: 'suit', tie: '#9a3a32' }),
    official: () => ({ skin: SK[4], top: '#5d5f63', kind: 'suit', tie: '#2f4f50', glasses: true, hair: 'grey', hairC: '#cfcac0', hat: a.hat ? 'fedora' : undefined, hatC: '#3a3a3a' }),
    detective: () => ({ skin: SK[0], top: '#b49a6a', top2: '#8e7650', kind: 'coat', hair: 'grey', hairC: '#bdb8ae' }),
    boss: () => ({ skin: SK[0], top: '#262a33', kind: 'suit', tie: '#1d1813', hair: 'slick', hairC: '#16120f', pin: true }),
    accountant: () => ({ skin: SK[2], top: '#ece6d6', kind: 'shirt', hair: 'curly', hairC: '#16120f', mustache: true }),
    clerk: () => ({ skin: pick([SK[0], SK[4]], sd), top: '#6c7a6a', top2: '#e6dfcc', kind: 'vest', glasses: true, hair: 'short', hairC: '#3a2618' }),
    cop: () => ({ skin: SK[1], top: '#2c3a52', kind: 'uniform', hat: 'police', hatC: '#22304a' }),
    helper: () => ({ skin: pick(SK.slice(0, 4), sd), top: pick(['#3f6aa0', '#4a78b0', '#36598a'], sd), kind: 'hoodie' }),
    worker: () => ({ skin: SK[1], top: '#7a8a6a', top2: '#d8cfb8', kind: 'apron', hat: 'cap', hatC: '#9a4a36' }),
    cook: () => ({ skin: pick([SK[0], SK[2]], sd), top: '#ece6d6', top2: '#f4efe4', kind: 'apron', hat: 'chef', hatC: '#f4efe4' }),
    dealer: () => ({ skin: SK[0], top: '#e9e2d0', top2: '#2a2a2a', kind: 'vest', bow: true, hair: 'slick', hairC: '#3a2618' }),
    guard: () => ({ skin: SK[2], top: '#2e3238', kind: 'uniform', hair: 'short', hairC: '#16120f' }),
    reporter: () => ({ skin: pick([SK[0], SK[1], SK[3]], sd), top: pick(['#8a7a62', '#5f6a7a', '#7d7a4a'], sd), top2: '#e6dfcc', kind: 'vest', hair: 'short', hairC: '#3a2618' }),
    broker: () => ({ skin: SK[2], top: '#a0784a', kind: 'robe', hat: 'kufi', hatC: '#e6dfcc', mustache: true }),
    masked: () => ({ skin: SK[0], top: '#22252c', kind: 'suit', tie: '#1d1813', mask: !a.unmask, hair: a.unmask ? 'short' : 'none', hairC: '#2b2018' }),
    director: () => ({ skin: SK[0], top: '#3a3a3a', kind: 'sweater', hat: 'beret', hatC: '#7a2a2a', glasses: true }),
    waiter: () => ({ skin: SK[0], top: '#e9e2d0', top2: '#1f1f22', kind: 'vest', bow: true, hair: 'slick', hairC: '#16120f', mustache: true }),
    gangster: () => a.stripes
      ? ({ skin: SK[0], top: '#cfc8b4', kind: 'uniform', hair: 'slick', hairC: '#16120f' })
      : ({ skin: SK[0], top: '#2f2b2a', kind: 'suit', tie: '#e6dfcc', hat: 'fedora', hatC: '#4a4038' }),
    agent: () => ({ skin: pick([SK[0], SK[3]], sd), top: '#262a30', kind: 'coat', top2: '#1c1f24', hair: 'short', hairC: '#16120f' }),
    narrator: () => ({ skin: SK[0], top: '#4f7a78', kind: 'sweater', glasses: true, hair: 'short', hairC: '#3a2618' }),
  };
  return (L[a.k] ?? L.man)();
};

// arm angle pairs (deg from straight down, + = toward facing side) for [front arm, back arm]
type Arms = [[number, number], [number, number]];
const POSES: Record<string, (f: number) => Arms> = {
  stand: (f) => [[10 + Math.sin(f / 40) * 2, 6], [-10, -6]],
  walk: (f) => [[Math.sin(f * 0.28) * 28, Math.sin(f * 0.28) * 28 + 15], [-Math.sin(f * 0.28) * 28, -Math.sin(f * 0.28) * 28 + 15]],
  point: (f) => [[88 + Math.sin(f / 9) * 3, 92 + Math.sin(f / 9) * 3], [-10, -6]],
  shrug: () => [[60, 140], [-60, -140]],
  carry: () => [[45, 110], [38, 105]],
  hold: (f) => [[28, 85 + Math.sin(f / 30) * 3], [-10, -6]],
  wave: (f) => [[150, 160 + Math.sin(f / 4) * 22], [-10, -6]],
  think: () => [[25, 168], [-10, -6]],
  cheer: (f) => [[150, 172 + Math.sin(f / 5) * 6], [-150, -172 - Math.sin(f / 5) * 6]],
  sit: () => [[40, 85], [30, 80]],
  write: (f) => [[55, 100 + Math.sin(f / 3) * 6], [45, 90]],
  type: (f) => [[60, 92 + Math.sin(f / 2) * 5], [55, 92 + Math.cos(f / 2) * 5]],
  push: () => [[72, 80], [66, 78]],
  handout: (f) => [[78 + Math.sin(f / 14) * 3, 88], [-10, -6]],
  peek: (f) => [[60, 140 + Math.sin(f / 12) * 4], [-10, -6]],
  stamp: (f) => { const k = Math.abs(Math.sin(f / 7)); return [[60 - k * 15, 70 + k * 50], [-10, -6]]; },
};

export const Guy: React.FC<{ a: Actor; f: number; d: number }> = ({ a, f, d }) => {
  const L = lookOf(a);
  const s = (a.s ?? 1) * (L.small ?? 1);
  const sd = (a.seed ?? 1) * 7 + a.x * 0.01;
  const t = clamp01(f / Math.max(1, d));
  const walking = !!a.walk && a.walk[0] !== a.walk[1];
  const x = a.walk ? lerp(a.walk[0], a.walk[1], t) : a.x;
  const y = a.y;
  let face = a.face ?? (a.walk ? Math.sign(a.walk[1] - a.walk[0]) || 1 : 1);
  if (a.facing === 'left') face = -1;
  if (a.facing === 'right') face = 1;
  const front = a.facing === 'front';
  const back = a.facing === 'back';
  const pose = a.pose ?? (walking ? 'walk' : 'stand');
  const sitting = pose === 'sit' || pose === 'write' || pose === 'type';
  const arms = (POSES[pose] ?? POSES.stand)(f + sd);
  if (walking && pose !== 'walk' && pose !== 'carry' && pose !== 'push' && pose !== 'hold' && pose !== 'peek') {
    // keep chosen pose
  }
  const ph = f * 0.28 + sd;
  const bob = walking ? Math.abs(Math.sin(ph)) * 4 : Math.sin(f / 22 + sd) * 1.2;
  const legL = 95, hipY = sitting ? -78 : -legL - bob;
  const shY = hipY - 86;
  const R = 62;
  const hx = (front || back ? 0 : face * 3) + Math.sin(f / 50 + sd) * 1.2;
  const hy = shY - 50 + (walking ? -bob * 0.3 : Math.sin(f / 22 + sd + 1) * 1.5);
  const ex = front || back ? 0 : face * 13;
  const blink = (Math.floor(f + sd * 13) % 110) < 4;
  const sw = 3.4;
  const limb = 6;

  const dir = (deg: number) => [Math.sin((deg * Math.PI) / 180) * face, Math.cos((deg * Math.PI) / 180)];
  const arm = (side: number, ang: [number, number]) => {
    const sx = side * 27, sy = shY + 12;
    const [a1, a2] = dir(ang[0]);
    const ex1 = sx + a1 * 40, ey1 = sy + a2 * 40;
    const [b1, b2] = dir(ang[1]);
    const hx1 = ex1 + b1 * 38, hy1 = ey1 + b2 * 38;
    return { sx, sy, ex: ex1, ey: ey1, hx: hx1, hy: hy1 };
  };
  const fa = arm(face, arms[0]);
  const ba = arm(-face, arms[1]);
  const drawArm = (p: ReturnType<typeof arm>, sleeve: string) => (
    <g>
      <path d={`M${p.sx} ${p.sy} L${p.ex} ${p.ey} L${p.hx} ${p.hy}`} fill="none" {...ink(limb)} />
      <path d={`M${p.sx} ${p.sy} L${lerp(p.sx, p.ex, 0.55)} ${lerp(p.sy, p.ey, 0.55)}`} fill="none" stroke={sleeve} strokeWidth={11} strokeLinecap="round" />
      <path d={`M${p.sx} ${p.sy} L${lerp(p.sx, p.ex, 0.55)} ${lerp(p.sy, p.ey, 0.55)}`} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={0} />
      <circle cx={p.hx} cy={p.hy} r={8.5} fill={L.skin} {...ink(2.6)} />
    </g>
  );

  // legs
  const leg = (side: number) => {
    const hx0 = side * 13;
    if (sitting) {
      const kx = hx0 + face * 46, ky = hipY + 4;
      return <path d={`M${hx0} ${hipY} L${kx} ${ky} L${kx + face * 4} ${0}`} fill="none" {...ink(limb)} />;
    }
    const swing = walking ? Math.sin(ph + (side > 0 ? 0 : Math.PI)) * 22 : 0;
    const lift = walking ? Math.max(0, Math.cos(ph + (side > 0 ? 0 : Math.PI))) * 8 : 0;
    const fx = hx0 * 1.1 + swing * face, fy = -lift;
    const kx = lerp(hx0, fx, 0.5) + face * 5, ky = lerp(hipY, fy, 0.5);
    return <path d={`M${hx0} ${hipY} L${kx} ${ky} L${fx} ${fy}`} fill="none" {...ink(limb)} />;
  };
  const foot = (side: number) => {
    const hx0 = side * 13;
    let fx: number, fy: number;
    if (sitting) { fx = hx0 + face * 50; fy = 0; } else {
      const swing = walking ? Math.sin(ph + (side > 0 ? 0 : Math.PI)) * 22 : 0;
      const lift = walking ? Math.max(0, Math.cos(ph + (side > 0 ? 0 : Math.PI))) * 8 : 0;
      fx = hx0 * 1.1 + swing * face; fy = -lift;
    }
    return <ellipse cx={fx + face * 6} cy={fy - 3} rx={12} ry={6} fill="#221d18" {...ink(2)} />;
  };

  // torso shape
  const tw = 31, bw = L.kind === 'dress' ? 50 : L.kind === 'coat' || L.kind === 'robe' ? 42 : 35;
  const bottom = L.kind === 'dress' ? -46 : L.kind === 'coat' || L.kind === 'robe' ? (sitting ? hipY + 10 : -40) : hipY + 6;
  const torso = `M${-tw} ${shY + 14} Q${-tw} ${shY} ${-tw + 14} ${shY} L${tw - 14} ${shY} Q${tw} ${shY} ${tw} ${shY + 14} L${bw} ${bottom} L${-bw} ${bottom} Z`;
  const top2 = L.top2 ?? '#e6dfcc';

  const Hair = () => {
    const c = L.hairC ?? '#2b2018';
    switch (L.hair) {
      case 'slick': return <path d={`M${-R + 2} ${-8} Q${-R} ${-R - 6} ${0} ${-R - 4} Q${R} ${-R - 6} ${R - 2} ${-10} Q${R * 0.4} ${-R * 0.55} ${-R * 0.2} ${-R * 0.62} Q${-R * 0.7} ${-R * 0.5} ${-R + 2} ${-8} Z`} fill={c} {...ink(3)} />;
      case 'curly': return <g>{Array.from({ length: 9 }).map((_, i) => { const an = Math.PI * (1.05 + i * 0.1); return <circle key={i} cx={Math.cos(an) * (R - 6)} cy={Math.sin(an) * (R - 6) - 6} r={17} fill={c} {...ink(2.5)} />; })}</g>;
      case 'bun': return <g><circle cx={-face * 18} cy={-R - 10} r={20} fill={c} {...ink(3)} /><path d={`M${-R + 3} ${-4} Q${-R} ${-R - 2} 0 ${-R - 2} Q${R} ${-R - 2} ${R - 3} ${-4} Q${R * 0.3} ${-R * 0.6} ${-R + 3} ${-4} Z`} fill={c} {...ink(3)} /></g>;
      case 'bob': return <path d={`M${-R - 4} ${18} Q${-R - 8} ${-R - 6} 0 ${-R - 6} Q${R + 8} ${-R - 6} ${R + 4} ${18} L${R - 10} ${14} Q${R - 6} ${-R * 0.5} ${0} ${-R * 0.55} Q${-R + 6} ${-R * 0.5} ${-R + 10} ${14} Z`} fill={c} {...ink(3)} />;
      case 'long': return <path d={`M${-R - 4} ${50} Q${-R - 10} ${-R - 6} 0 ${-R - 6} Q${R + 10} ${-R - 6} ${R + 4} ${50} L${R - 12} ${40} Q${R - 6} ${-R * 0.5} ${0} ${-R * 0.55} Q${-R + 6} ${-R * 0.5} ${-R + 12} ${40} Z`} fill={c} {...ink(3)} />;
      case 'short': return <path d={`M${-R + 4} ${-14} Q${-R + 2} ${-R - 2} 0 ${-R - 2} Q${R - 2} ${-R - 2} ${R - 4} ${-14} Q${R * 0.3} ${-R * 0.75} ${-R + 4} ${-14} Z`} fill={c} {...ink(2.8)} />;
      case 'grey': return <g><path d={`M${-R + 1} ${-2} q-8 -18 6 -34 q4 18 6 34 z`} fill={c} {...ink(2.5)} /><path d={`M${R - 1} ${-2} q8 -18 -6 -34 q-4 18 -6 34 z`} fill={c} {...ink(2.5)} /></g>;
      default: return null;
    }
  };
  const Hat = () => {
    const c = L.hatC ?? '#2a2622';
    switch (L.hat) {
      case 'cap': return <g><path d={`M${-R + 2} ${-R * 0.42} Q${-R + 4} ${-R - 8} 0 ${-R - 8} Q${R - 4} ${-R - 8} ${R - 2} ${-R * 0.42} Z`} fill={c} {...ink(3)} /><path d={`M${face * (R - 30)} ${-R * 0.44} q${face * 50} -2 ${face * 62} 10 q${-face * 30} 8 ${-face * 62} 0 z`} fill={c} {...ink(3)} /></g>;
      case 'fedora': return <g><ellipse cx={0} cy={-R * 0.62} rx={R + 22} ry={13} fill={c} {...ink(3)} /><path d={`M${-R * 0.62} ${-R * 0.62} Q${-R * 0.66} ${-R - 30} 0 ${-R - 26} Q${R * 0.66} ${-R - 30} ${R * 0.62} ${-R * 0.62} Z`} fill={c} {...ink(3)} /><path d={`M${-R * 0.62} ${-R * 0.75} L${R * 0.62} ${-R * 0.75}`} stroke="#1a1612" strokeWidth={8} /></g>;
      case 'police': return <g><path d={`M${-R * 0.85} ${-R * 0.5} L${-R} ${-R - 6} L${R} ${-R - 6} L${R * 0.85} ${-R * 0.5} Z`} fill={c} {...ink(3)} /><path d={`M${-R * 0.8} ${-R * 0.5} Q0 ${-R * 0.3} ${R * 0.8} ${-R * 0.5}`} fill="#14181f" {...ink(3)} /><circle cx={0} cy={-R * 0.75} r={6} fill="#d8b85a" {...ink(1.5)} /></g>;
      case 'chef': return <g><path d={`M${-R * 0.6} ${-R * 0.55} L${-R * 0.6} ${-R - 6} L${R * 0.6} ${-R - 6} L${R * 0.6} ${-R * 0.55} Z`} fill={c} {...ink(3)} />{[-30, 0, 30].map((dx) => <circle key={dx} cx={dx} cy={-R - 22} r={26} fill={c} {...ink(3)} />)}</g>;
      case 'beret': return <ellipse cx={face * 8} cy={-R + 6} rx={R * 0.8} ry={20} fill={c} {...ink(3)} />;
      case 'kufi': return <path d={`M${-R * 0.7} ${-R * 0.62} Q0 ${-R - 16} ${R * 0.7} ${-R * 0.62} Z`} fill={c} {...ink(3)} />;
      default: return null;
    }
  };

  const mouth = a.mouth;
  const flip = (a.mouth === 'frown');
  const Face = () => {
    if (back) return null;
    if (L.mask) return (
      <g>
        <path d={`M${ex - 40} ${-30} Q${ex} ${-54} ${ex + 40} ${-30} Q${ex + 44} ${18} ${ex} ${44} Q${ex - 44} ${18} ${ex - 40} ${-30} Z`} fill="#f2efe8" {...ink(3)} />
        <ellipse cx={ex - 15} cy={-6} rx={8} ry={5} fill={INK} />
        <ellipse cx={ex + 15} cy={-6} rx={8} ry={5} fill={INK} />
      </g>
    );
    return (
      <g>
        {blink ? (
          <g>
            <path d={`M${ex - 23} ${-4} h12`} {...ink(3)} />
            <path d={`M${ex + 11} ${-4} h12`} {...ink(3)} />
          </g>
        ) : (
          <g>
            <circle cx={ex - 17} cy={-4} r={5.6} fill={INK} />
            <circle cx={ex + 17} cy={-4} r={5.6} fill={INK} />
          </g>
        )}
        {a.shades && <g><rect x={ex - 32} y={-15} width={28} height={18} rx={6} fill="#111" /><rect x={ex + 4} y={-15} width={28} height={18} rx={6} fill="#111" /><path d={`M${ex - 4} ${-8} h8`} {...ink(3)} /></g>}
        {L.glasses && !a.shades && <g fill="none"><circle cx={ex - 17} cy={-4} r={12} {...ink(2.4)} /><circle cx={ex + 17} cy={-4} r={12} {...ink(2.4)} /><path d={`M${ex - 5} ${-5} h10`} {...ink(2.4)} /></g>}
        {a.brows === 'angry' && <g><path d={`M${ex - 28} ${-24} l18 7`} {...ink(3.5)} /><path d={`M${ex + 28} ${-24} l-18 7`} {...ink(3.5)} /></g>}
        {a.brows === 'worried' && <g><path d={`M${ex - 28} ${-17} l18 -7`} {...ink(3.5)} /><path d={`M${ex + 28} ${-17} l-18 -7`} {...ink(3.5)} /></g>}
        {a.brows === 'up' && <g><path d={`M${ex - 27} ${-24} q9 -7 18 0`} fill="none" {...ink(3)} /><path d={`M${ex + 9} ${-24} q9 -7 18 0`} fill="none" {...ink(3)} /></g>}
        {L.mustache && <path d={`M${ex - 20} ${18} Q${ex} ${6} ${ex + 20} ${18} Q${ex + 10} ${24} ${ex} ${18} Q${ex - 10} ${24} ${ex - 20} ${18} Z`} fill="#16120f" {...ink(2)} />}
        {mouth === 'smile' && <path d={`M${ex - 11} ${22} q11 9 22 0`} fill="none" {...ink(3)} />}
        {mouth === 'grin' && <path d={`M${ex - 15} ${20} q15 16 30 0 z`} fill="#5a2a22" {...ink(2.6)} />}
        {mouth === 'o' && <ellipse cx={ex} cy={26} rx={6} ry={8} fill="#3a1a14" {...ink(2.4)} />}
        {flip && <path d={`M${ex - 11} ${28} q11 -9 22 0`} fill="none" {...ink(3)} />}
      </g>
    );
  };

  const item = a.item ?? (pose === 'carry' ? 'box' : undefined);
  const itemAt = pose === 'carry' || pose === 'push' ? { x: (fa.hx + ba.hx) / 2, y: (fa.hy + ba.hy) / 2 } : { x: fa.hx, y: fa.hy };

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={52} ry={9} fill="#000" opacity={0.25} />
      {sitting && !a.sitback && (
        <g>
          <rect x={-46} y={hipY - 6} width={92} height={12} rx={3} fill={PAL.woodD} {...ink(2.5)} />
          <path d={`M${-40} ${hipY + 6} V0 M${40} ${hipY + 6} V0`} {...ink(5)} />
          <path d={`M${-face * 44} ${hipY} V${hipY - 90}`} {...ink(7)} stroke={PAL.woodD} />
          <path d={`M${-face * 44} ${hipY} V${hipY - 90}`} fill="none" {...ink(2)} />
        </g>
      )}
      {!back && drawArm(ba, L.top)}
      {leg(-1)}{leg(1)}{foot(-1)}{foot(1)}
      <path d={torso} fill={L.top} />
      {L.kind === 'uniform' && a.stripes && <path d={torso} fill="url(#hatch)" opacity={0.6} />}
      {(L.kind === 'suit' || L.kind === 'coat') && !back && (
        <g>
          <path d={`M-14 ${shY} L0 ${shY + 34} L14 ${shY}`} fill={L.kind === 'suit' ? '#ece6d6' : (L.top2 ?? '#8e7650')} />
          {L.tie && L.kind === 'suit' && <path d={`M-4 ${shY + 4} L4 ${shY + 4} L6 ${shY + 34} L0 ${shY + 42} L-6 ${shY + 34} Z`} fill={L.tie} {...ink(1.6)} />}
          <path d={`M-14 ${shY} L-4 ${shY + 50} M14 ${shY} L4 ${shY + 50}`} fill="none" {...ink(2.2)} />
          {L.kind === 'coat' && <path d={`M${-bw + 4} ${hipY + 2} L${bw - 4} ${hipY + 2}`} stroke={L.top2 ?? '#8e7650'} strokeWidth={9} />}
          {L.pin && <path d={`M-22 ${shY + 30} L-12 ${shY + 30}`} stroke="#e6dfcc" strokeWidth={3} />}
        </g>
      )}
      {L.kind === 'suit' && a.k === 'boss' && <path d={torso} fill="url(#stripes)" opacity={0.5} />}
      {L.kind === 'hoodie' && !back && <g><path d={`M-18 ${shY + 50} H18 V${shY + 66} H-18 Z`} fill="none" {...ink(2)} /><path d={`M-6 ${shY + 4} v20 M6 ${shY + 4} v20`} {...ink(1.8)} /></g>}
      {L.kind === 'vest' && !back && <g><path d={`M-12 ${shY} L0 ${shY + 30} L12 ${shY} L${tw - 4} ${shY + 6} L${bw - 4} ${hipY + 6} L4 ${hipY + 6} L0 ${shY + 30} L-4 ${hipY + 6} L${-bw + 4} ${hipY + 6} L${-tw + 4} ${shY + 6} Z`} fill={top2 === '#e6dfcc' ? L.top : top2} {...ink(2)} />{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={shY + 42 + i * 12} r={2.2} fill={INK} />)}{L.bow && <path d={`M-12 ${shY + 2} L12 ${shY + 12} L12 ${shY + 2} L-12 ${shY + 12} Z`} fill="#1a1a1a" {...ink(1.5)} />}</g>}
      {L.kind === 'apron' && !back && <path d={`M-22 ${shY + 18} H22 L26 ${hipY + 30} H-26 Z`} fill={top2} {...ink(2.4)} />}
      {L.kind === 'uniform' && !back && !a.stripes && <g>{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={shY + 22 + i * 18} r={2.6} fill="#d8b85a" />)}<path d={`M-24 ${shY + 30} h12`} stroke="#d8b85a" strokeWidth={4} /></g>}
      {L.kind === 'sweater' && <path d={`M${-tw + 2} ${hipY - 6} H${tw + 2}`} {...ink(2)} />}
      <path d={torso} fill="url(#headShade)" opacity={0.6} />
      <path d={torso} fill="none" {...ink(sw)} />
      {L.chain && <path d={`M-16 ${shY + 6} Q0 ${shY + 30} 16 ${shY + 6}`} fill="none" stroke="#d9b440" strokeWidth={5} />}
      {/* head */}
      <g transform={`translate(${hx} ${hy})`}>
        {L.hat === 'hood' && <circle cx={0} cy={4} r={R + 14} fill={L.hatC} {...ink(3)} />}
        {(L.hair === 'bob' || L.hair === 'long') && <path d={`M${-R - 4} ${30} Q${-R - 8} ${-R} 0 ${-R - 6} Q${R + 8} ${-R} ${R + 4} ${30} Z`} fill={L.hairC} opacity={0.9} />}
        <circle cx={0} cy={0} r={R} fill={back && L.hair && L.hair !== 'none' && L.hair !== 'grey' ? L.hairC : L.skin} />
        <circle cx={0} cy={0} r={R} fill="url(#headShade)" />
        <circle cx={0} cy={0} r={R} fill="none" {...ink(sw + 0.4)} />
        {!back && <Hair />}
        <Face />
        <Hat />
      </g>
      {!back ? drawArm(fa, L.top) : null}
      {back && drawArm(ba, L.top)}
      {item && !back && <Item k={item} x={itemAt.x} y={itemAt.y} s={item === 'cheque' ? 0.55 : item === 'paper' ? 0.8 : 1} f={f} face={face} />}
    </g>
  );
};
