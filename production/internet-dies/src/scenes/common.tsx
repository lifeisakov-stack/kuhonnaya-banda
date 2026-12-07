// Shared sets and cast for "What If the Internet Died Tomorrow?"
import React from 'react';
import { Hero, Person, Woman, rnd, PersonProps } from '../lib/Person';
import { InBed } from '../lib/InBed';
import { W, H, FONT, Sky, Moon, Buildings, Ground, StreetLamp, Room, Window, Bed, Door } from '../lib/World';
import { BigPhone, StatusBar } from '../lib/Tech';

export type SceneProps = { f: number; d: number };

// mouth flaps while a character talks between fractions a..b of the scene
export const talk = (f: number, d: number, a = 0, b = 1): PersonProps['mouth'] =>
  f > d * a && f < d * b ? (['o', 'smile', 'flat', 'o'] as const)[Math.floor(f / 4) % 4] : 'smile';

// ---------------------------------------------------------------- cast
type Cast = Omit<PersonProps, 'hair' | 'shirt'> & { shirt?: string };
export const Frank: React.FC<Cast> = (p) => <Person hair="grey" old shirt="#5f7f4a" pants="#3a3a4a" cap="#c9452b" {...p} />;
export const Maya: React.FC<Omit<PersonProps, 'hair' | 'dress' | 'shirt'>> = (p) => <Woman seed={4} hair="bun" shirt="#4fa3a5" pants="#3f8a8c" dress={false} hairTint="#2a2535" {...p} />;
export const Baker: React.FC<Cast> = (p) => <Person hair="curly" shirt="#f0eadf" pants="#4a4560" {...p} />;

const MEN = ['#4f7fc9', '#e07a4f', '#5fb36b', '#7c6fd6', '#d9c25a', '#c95f7d'];
// mixed crowd of men and women standing in rows (front row = largest y, drawn last)
export const Folks: React.FC<{ f: number; n: number; x0: number; x1: number; y: number; rows?: number; s?: number; seed?: number; arms?: PersonProps['arms']; holding?: PersonProps['holding']; mouth?: PersonProps['mouth']; eyes?: PersonProps['eyes']; look?: number; depth?: number; walk?: number; facing?: 1 | -1; skip?: number[] }> = ({
  f, n, x0, x1, y, rows = 2, s = 0.62, seed = 1, arms = 'down', holding, mouth, eyes, look, depth = 46, walk = 0, facing, skip = [],
}) => {
  const out: React.ReactNode[] = [];
  const per = Math.ceil(n / rows);
  for (let r = rows - 1; r >= 0; r--) {
    for (let i = 0; i < per; i++) {
      const id = r * per + i;
      if (id >= n || skip.includes(id)) continue;
      const px = x0 + ((i + 0.5) / per) * (x1 - x0) + (rnd(id * 3 + seed) - 0.5) * 50 + (r % 2) * 40;
      const sc = s * (1 - r * 0.12) * (0.92 + rnd(id + seed * 7) * 0.14);
      const lk = look ?? (rnd(id + seed) - 0.5) * 1.6;
      const fc = facing ?? (rnd(id * 5 + seed) > 0.5 ? 1 : -1);
      const common = { x: px, y: y - r * depth, frame: f, scale: sc, arms, holding, mouth, eyes, look: lk, phase: id * 1.7, walk, facing: fc as 1 | -1 };
      out.push(
        rnd(id * 9 + seed) > 0.5 ? (
          <Woman key={id} seed={id + seed * 50} {...common} />
        ) : (
          <Person key={id} hair={(['spiky', 'none', 'curly', 'afro'] as const)[id % 4]} shirt={MEN[(id + seed) % MEN.length]} {...common} />
        )
      );
    }
  }
  return <g>{out}</g>;
};

// ---------------------------------------------------------------- sets
export const BedroomSet: React.FC<{ f: number; night?: boolean; children?: React.ReactNode; clock?: string }> = ({ f, night, children, clock = '7:00' }) => (
  <g>
    <Room wall={night ? '#26364a' : '#4d7c78'} floor={night ? '#3b2c28' : '#6b4a3a'} />
    <Window x={1180} y={210} w={300} h={300} sky={night ? '#141838' : '#a8d4e6'} moon={night} />
    <rect x={250} y={250} width={150} height={110} fill="#d9c79c" />
    <rect x={262} y={262} width={126} height={86} fill={night ? '#5a4060' : '#e08b5a'} />
    <circle cx={325} cy={300} r={22} fill="#f2d16b" opacity={night ? 0.4 : 1} />
    {/* nightstand + phone */}
    <rect x={1000} y={700} width={150} height={140} rx={6} fill="#5b3a2a" />
    <rect x={1010} y={712} width={130} height={10} fill="#000" opacity={0.15} />
    <rect x={1035} y={684} width={80} height={16} rx={5} fill="#22202c" />
    <rect x={1040} y={686} width={70} height={11} rx={4} fill={night ? '#9fd0ff' : '#3a3850'} opacity={night ? 0.9 : 1} />
    {night && <ellipse cx={1075} cy={670} rx={80} ry={40} fill="#9fd0ff" opacity={0.12} />}
    <text x={1075} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#ff6b4a">{clock}</text>
    {children}
    {night && <rect width={W} height={H} fill="#0a0c26" opacity={0.35} />}
  </g>
);

export const StreetSet: React.FC<{ f: number; tone?: 'morning' | 'noon' | 'dusk' | 'night'; children?: React.ReactNode; seed?: number; lamps?: boolean }> = ({ f, tone = 'morning', children, seed = 12, lamps = true }) => {
  const skies = { morning: ['#8fc3d6', '#c9e0dc', '#f5dcb8'], noon: ['#6fb2d6', '#a9d4e2', '#e8efe0'], dusk: ['#3a2f5c', '#9a5a6e', '#e59a6a'], night: ['#151538', '#2a2a5a', '#4a3a6b'] };
  const bld = { morning: '#7a8aa6', noon: '#8c9ab3', dusk: '#3b3157', night: '#23203f' };
  const gnd = { morning: '#8a8a96', noon: '#9a9aa2', dusk: '#4a3f5e', night: '#2e2a44' };
  return (
    <g>
      <Sky colors={skies[tone]} id={`st${tone}${seed}`} frame={f} stars={tone === 'night'} />
      {tone === 'night' && <Moon x={1600} y={170} />}
      <Buildings y={760} color={bld[tone]} seed={seed} lit={tone === 'night' || tone === 'dusk' ? 0.5 : 0.1} h={1.05} />
      <Ground y={760} color={gnd[tone]} />
      <rect x={0} y={760} width={W} height={34} fill="#000" opacity={0.08} />
      {lamps && [260, 1000, 1740].map((x) => <StreetLamp key={x} x={x} y={790} on={tone === 'dusk' || tone === 'night'} />)}
      {children}
    </g>
  );
};

// apartment hallway with doors
export const HallSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ children }) => (
  <g>
    <Room wall="#8a6f5a" floor="#4a3a32" />
    <rect x={0} y={0} width={W} height={60} fill="#000" opacity={0.2} />
    {[360, 1360].map((x) => (
      <g key={x}>
        <rect x={x - 40} y={60} width={260} height={30} fill="#f4e3b0" opacity={0.25} />
        <circle cx={x + 90} cy={70} r={18} fill="#ffe3a0" />
      </g>
    ))}
    <Door x={300} y={840} color="#5a3b2c" />
    <Door x={1400} y={840} color="#3b4a5a" />
    <rect x={330} y={470} width={100} height={30} rx={4} fill="#d9c79c" />
    <text x={380} y={493} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill="#3a2a1a">3B</text>
    <rect x={1430} y={470} width={100} height={30} rx={4} fill="#d9c79c" />
    <text x={1480} y={493} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill="#3a2a1a">3C</text>
    {children}
  </g>
);

// phone close-up on a blurred backdrop
export const PhoneCU: React.FC<{ f: number; bg?: string; children?: React.ReactNode; time?: string; off?: boolean; rot?: number; screen?: string }> = ({ f, bg = '#2a2a44', children, time = '7:02', off = true, rot = -4, screen }) => (
  <g>
    <rect width={W} height={H} fill={bg} />
    {Array.from({ length: 8 }).map((_, i) => (
      <circle key={i} cx={rnd(i + 3) * W} cy={rnd(i + 9) * H} r={90 + rnd(i) * 140} fill="#fff" opacity={0.04 + rnd(i + 2) * 0.04} />
    ))}
    <BigPhone x={960} y={600} f={f} rot={rot} screen={screen}>
      {children}
      <StatusBar w={348} time={time} off={off} />
    </BigPhone>
  </g>
);

export { Hero, Person, Woman, InBed, Bed, Ground, Buildings };
