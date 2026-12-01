// What If You Stopped Sleeping? — one component per script.json id
import React from 'react';
import { interpolate } from 'remotion';
import { Hero, Person, Woman, rnd } from '../lib/Person';
import { InBed } from '../lib/InBed';
import {
  W, H, P, FONT, clamp, ease, pop, Sky, Moon, Sun, Buildings, Ground, Road, Room, Window, Bed, Lamp, Table, Plant, Door, Car,
  StreetLamp, Badge, BigText, Counter, Hud,
} from '../lib/World';

export type SceneProps = { f: number; d: number };
type FC = React.FC<SceneProps>;

// ============================================================ shared bits
const PURPLE = '#9b7bff';
const Awake: React.FC<{ f: number; from: number; to?: number; start?: number; dur?: number; title?: string; color?: string }> = ({ f, from, to, start = 14, dur = 24, title = 'HOURS AWAKE', color = PURPLE }) => (
  <Counter x={1700} y={150} title={title} from={from} to={to ?? from} frame={f} start={start} dur={dur} color={color} scale={0.95} />
);

const Bubble: React.FC<{ x: number; y: number; text: string; f: number; start: number; end?: number; size?: number; color?: string; tail?: 1 | -1; think?: boolean }> = ({
  x, y, text, f, start, end = 1e9, size = 40, color = '#fff', tail = 1, think,
}) => {
  const k = pop(f, start, 10) * (f > end ? Math.max(0, 1 - (f - end) / 6) : 1);
  if (k <= 0) return null;
  const lines = text.split('\n');
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.62 + 60;
  const h = lines.length * size * 1.2 + 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2 + 6} y={-h + 8} width={w} height={h} rx={28} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={28} fill={color} />
      {think ? (
        <>
          <circle cx={-tail * 30} cy={22} r={14} fill={color} />
          <circle cx={-tail * 50} cy={48} r={8} fill={color} />
        </>
      ) : (
        <path d={`M ${-tail * 20} -2 L ${-tail * 50} 40 L ${tail * 20} -2 Z`} fill={color} />
      )}
      {lines.map((l, i) => (
        <text key={i} x={0} y={-h + 20 + size * 1.0 + i * size * 1.2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill="#1b1826">
          {l}
        </text>
      ))}
    </g>
  );
};

const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; weight?: number; anchor?: 'middle' | 'start' | 'end'; opacity?: number }> = ({
  x, y, text, size = 36, color = '#fff', weight = 800, anchor = 'middle', opacity = 1,
}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={color} opacity={opacity} letterSpacing={1}>
    {text}
  </text>
);

const AlarmClock: React.FC<{ x: number; y: number; text: string; ring?: boolean; f: number }> = ({ x, y, text, ring, f }) => {
  const sh = ring ? Math.sin(f * 1.7) * 4 : 0;
  return (
    <g transform={`translate(${x + sh} ${y})`}>
      <rect x={-70} y={-60} width={140} height={70} rx={14} fill="#2a2638" />
      <rect x={-60} y={-52} width={120} height={52} rx={8} fill="#120f18" />
      <text x={0} y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#ff4f4a" style={{ filter: 'drop-shadow(0 0 6px #ff4f4a)' }}>
        {text}
      </text>
      {ring && [0, 1].map((i) => <path key={i} d={`M ${i ? 82 : -82} -50 q ${i ? 16 : -16} 20 0 40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 + 0.5 * Math.sin(f)} />)}
    </g>
  );
};

const ClockFace: React.FC<{ x: number; y: number; r?: number; hours: number }> = ({ x, y, r = 80, hours }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 10} fill="#2a2638" />
    <circle r={r} fill="#f4efe4" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-3} y={-r + 6} width={6} height={14} fill="#2a2638" transform={`rotate(${i * 30})`} />)}
    <rect x={-5} y={-r * 0.5} width={10} height={r * 0.5} rx={5} fill="#2a2638" transform={`rotate(${hours * 30})`} />
    <rect x={-3} y={-r * 0.8} width={6} height={r * 0.8} rx={3} fill="#e8673a" transform={`rotate(${hours * 360})`} />
    <circle r={8} fill="#2a2638" />
  </g>
);

const Nightstand: React.FC<{ x: number; y: number; f: number; time: string; ring?: boolean }> = ({ x, y, f, time, ring }) => (
  <g>
    <rect x={x} y={y - 170} width={150} height={170} rx={6} fill="#5b3a2a" />
    <rect x={x + 14} y={y - 120} width={122} height={50} rx={4} fill="#000" opacity={0.15} />
    <circle cx={x + 75} cy={y - 95} r={6} fill="#e2b453" />
    <AlarmClock x={x + 75} y={y - 172} text={time} ring={ring} f={f} />
  </g>
);

const Bedroom: React.FC<{ f: number; night?: boolean; time?: string; ring?: boolean; children?: React.ReactNode }> = ({ f, night, time = '7:00', ring, children }) => (
  <g>
    <Room wall={night ? '#2b3f55' : '#4d7c78'} floor="#5b4034" />
    <Window x={1180} y={200} w={300} h={300} sky={night ? '#141a3a' : '#a8d4e6'} moon={night} />
    <rect x={230} y={240} width={170} height={120} fill="#d9c79c" />
    <rect x={242} y={252} width={146} height={96} fill={night ? '#3b4f7a' : '#e08b5a'} />
    <circle cx={315} cy={300} r={24} fill="#f2d16b" opacity={night ? 0.6 : 1} />
    <Nightstand x={1600} y={900} f={f} time={time} ring={ring} />
    {night && <rect width={W} height={H} fill="#0a0c25" opacity={0.25} />}
    {children}
  </g>
);

const Office: React.FC<{ f: number; night?: boolean; children?: React.ReactNode; screen?: React.ReactNode }> = ({ f, night, children, screen }) => (
  <g>
    <Room wall={night ? '#2e3346' : '#6d7f93'} floor="#4a4552" />
    <g>
      <rect x={1060} y={150} width={720} height={420} fill={night ? '#121733' : '#a9d3e8'} />
      <svg x={1060} y={150} width={720} height={420} viewBox="1060 150 720 420">
        {!night && <Sun x={1650} y={260} r={50} />}
        {night && <Moon x={1650} y={240} r={30} />}
        <g transform="translate(0 -160)">
          <Buildings y={730} color={night ? '#262b4a' : '#7d93ad'} seed={4} lit={night ? 0.6 : 0.1} h={0.9} />
        </g>
      </svg>
      <rect x={1060} y={150} width={720} height={420} fill="none" stroke="#d9d4cb" strokeWidth={16} />
      <rect x={1412} y={150} width={16} height={420} fill="#d9d4cb" />
    </g>
    <Plant x={1840} y={900} s={1.3} />
    {/* desk + monitor */}
    <g>
      <rect x={300} y={300} width={460} height={290} rx={14} fill="#1b1a24" />
      <rect x={316} y={316} width={428} height={258} fill={night ? '#16263f' : '#22405e'} />
      <svg x={316} y={316} width={428} height={258} viewBox="0 0 428 258">
        {screen}
      </svg>
      <rect x={510} y={590} width={40} height={90} fill="#2a2834" />
      <rect x={450} y={676} width={160} height={14} rx={6} fill="#2a2834" />
      <rect x={200} y={690} width={680} height={26} rx={6} fill="#8a6a4a" />
      <rect x={230} y={716} width={20} height={200} fill="#6b4f36" />
      <rect x={830} y={716} width={20} height={200} fill="#6b4f36" />
    </g>
    {night && <Lamp x={960} y={120} />}
    {children}
    {night && <rect width={W} height={H} fill="#0a0c25" opacity={0.2} />}
  </g>
);

const HomeKitchen: React.FC<{ f: number; night?: boolean; hours?: number; wobble?: number; children?: React.ReactNode }> = ({ f, night, hours = 12, wobble = 0, children }) => {
  const sk = Math.sin(f / 9) * wobble * 4;
  const sy = 1 + Math.sin(f / 13) * wobble * 0.02;
  return (
    <g>
      <g transform={`translate(960 540) skewX(${sk}) scale(1 ${sy}) translate(-960 -540)`}>
        <Room wall={night ? '#3a3350' : '#d9b77a'} floor="#7a5a44" />
        {/* tiles */}
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={i} x={i * 120} y={560} width={118} height={130} fill="#fff" opacity={night ? 0.04 : 0.12} />
        ))}
        <Window x={760} y={170} w={300} h={260} sky={night ? '#151a38' : '#a8d4e6'} moon={night} />
        <ClockFace x={1380} y={250} r={75} hours={hours} />
        {/* counters */}
        <rect x={0} y={690} width={1920} height={30} fill="#efe6d6" />
        <rect x={0} y={720} width={1920} height={130} fill={night ? '#4a4060' : '#a8684a'} />
        {[120, 420, 720, 1020, 1320, 1620].map((x) => <rect key={x} x={x} y={735} width={260} height={100} rx={6} fill="#000" opacity={0.08} />)}
        {/* fridge */}
        <rect x={1640} y={330} width={220} height={520} rx={18} fill="#e9eef2" />
        <rect x={1640} y={520} width={220} height={8} fill="#c8cfd6" />
        <rect x={1660} y={420} width={10} height={70} rx={5} fill="#9aa3ad" />
        <rect x={1660} y={560} width={10} height={90} rx={5} fill="#9aa3ad" />
        {/* toaster + kettle */}
        <rect x={300} y={630} width={130} height={62} rx={14} fill="#c9ccd4" />
        <rect x={325} y={622} width={30} height={10} rx={4} fill="#2a2834" />
        <rect x={375} y={622} width={30} height={10} rx={4} fill="#2a2834" />
        <path d="M 520 690 L 530 610 Q 560 590 590 610 L 600 690 Z" fill="#e8673a" />
      </g>
      {night && <rect width={W} height={H} fill="#0a0c25" opacity={0.25} />}
      {children}
    </g>
  );
};

const ChefHat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y - 255 * 1.25 * s + 4}) scale(${s * 1.1})`}>
    <rect x={-46} y={-30} width={92} height={40} rx={6} fill="#f4f1ea" />
    <circle cx={-30} cy={-50} r={30} fill="#fff" />
    <circle cx={0} cy={-64} r={34} fill="#fff" />
    <circle cx={30} cy={-50} r={30} fill="#fff" />
  </g>
);

const Mop: React.FC<{ x: number; y: number; s?: number; f: number; dir?: 1 | -1 }> = ({ x, y, s = 1, f, dir = 1 }) => {
  const sw = Math.sin(f / 6) * 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <line x1={46} y1={-160} x2={80 + sw} y2={0} stroke="#c9a46a" strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${50 + sw} 0 L ${110 + sw} 0 L ${118 + sw} 16 L ${42 + sw} 16 Z`} fill="#8fd4ff" />
    </g>
  );
};

const Scraps: React.FC<{ n: number; y0?: number; seed?: number; f: number; fade?: number }> = ({ n, y0 = 900, seed = 1, f, fade = 1 }) => (
  <g opacity={fade}>
    {Array.from({ length: n }).map((_, i) => {
      const x = 80 + rnd(i * 3 + seed) * 1760;
      const y = y0 + rnd(i * 7 + seed) * 150;
      const c = ['#c9a14a', '#7fae4a', '#d9452b', '#8a5a3a', '#e8d4a0'][i % 5];
      return i % 3 === 0 ? (
        <ellipse key={i} cx={x} cy={y} rx={22} ry={10} fill={c} opacity={0.85} />
      ) : i % 3 === 1 ? (
        <path key={i} d={`M ${x} ${y} l 26 -8 l 6 14 l -28 6 Z`} fill={c} transform={`rotate(${rnd(i) * 90} ${x} ${y})`} />
      ) : (
        <circle key={i} cx={x} cy={y} r={9 + Math.sin(f / 20 + i) * 0.5} fill={c} />
      );
    })}
  </g>
);

const Flames: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-30, 0, 30].map((dx, i) => {
      const h = 50 + Math.sin(f / 3 + i * 2) * 14;
      return (
        <g key={i}>
          <path d={`M ${dx - 16} 0 Q ${dx - 18} ${-h * 0.6} ${dx} ${-h} Q ${dx + 18} ${-h * 0.6} ${dx + 16} 0 Z`} fill="#ff8a2a" />
          <path d={`M ${dx - 8} 0 Q ${dx - 9} ${-h * 0.35} ${dx} ${-h * 0.6} Q ${dx + 9} ${-h * 0.35} ${dx + 8} 0 Z`} fill="#ffe08a" />
        </g>
      );
    })}
  </g>
);

const RestKitchen: React.FC<{ f: number; night?: boolean; mess?: number; children?: React.ReactNode; sign?: string }> = ({ f, night, mess = 0, children, sign }) => (
  <g>
    <Room wall={night ? '#26303f' : '#5f8a8a'} floor="#3f4650" />
    {/* checker floor */}
    {Array.from({ length: 24 }).map((_, i) => (
      <rect key={i} x={i * 80} y={840 + (i % 2) * 0} width={80} height={240} fill={i % 2 ? '#fff' : '#000'} opacity={0.05} />
    ))}
    {/* shelves with pans */}
    <rect x={80} y={300} width={760} height={14} fill="#9aa3ad" />
    {[140, 260, 380, 520, 660, 760].map((x, i) => (
      <g key={x}>
        <line x1={x} y1={314} x2={x} y2={344} stroke="#6b7480" strokeWidth={4} />
        <ellipse cx={x} cy={370 + (i % 2) * 10} rx={34 + (i % 3) * 6} ry={26} fill={i % 2 ? '#b0b7c0' : '#c4643f'} />
      </g>
    ))}
    {/* hanging lights */}
    {[500, 1000, 1500].map((x) => (
      <g key={x}>
        <line x1={x} y1={0} x2={x} y2={120} stroke="#1d1a2a" strokeWidth={4} />
        <path d={`M ${x - 50} 160 L ${x - 30} 120 L ${x + 30} 120 L ${x + 50} 160 Z`} fill="#2b2838" />
        <ellipse cx={x} cy={160} rx={26} ry={6} fill={night ? '#665' : '#fff3c6'} />
        {!night && <path d={`M ${x - 50} 160 L ${x - 260} 840 L ${x + 260} 840 L ${x + 50} 160 Z`} fill="#fff1c2" opacity={0.07} />}
      </g>
    ))}
    {/* steel counter + stove */}
    <rect x={0} y={640} width={1920} height={24} fill="#c8cfd6" />
    <rect x={0} y={664} width={1920} height={176} fill="#8e98a3" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 380} y={690} width={340} height={130} rx={6} fill="#000" opacity={0.08} />)}
    <rect x={1140} y={600} width={420} height={44} rx={6} fill="#2a2834" />
    {!night && <Flames x={1240} y={600} f={f} s={0.7} />}
    {!night && <Flames x={1460} y={600} f={f + 7} s={0.7} />}
    <ellipse cx={1240} cy={592} rx={60} ry={14} fill="#3a3a44" />
    <rect x={1290} y={584} width={70} height={8} rx={4} fill="#3a3a44" />
    {/* order tickets */}
    <rect x={1000} y={210} width={520} height={10} fill="#9aa3ad" />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`rotate(${Math.sin(f / 10 + i) * (night ? 0 : 4)} ${1040 + i * 100} 220)`}>
        <rect x={1012 + i * 100} y={220} width={60} height={80 + (i % 2) * 20} fill="#fff8e6" />
        <rect x={1022 + i * 100} y={240} width={40} height={4} fill="#999" />
        <rect x={1022 + i * 100} y={252} width={30} height={4} fill="#999" />
      </g>
    ))}
    {/* dirty dishes pile grows with mess */}
    {Array.from({ length: Math.round(mess * 9) }).map((_, i) => (
      <ellipse key={i} cx={260 + (i % 3) * 18} cy={630 - i * 12} rx={70} ry={12} fill={i % 2 ? '#e9eef2' : '#cfd6dd'} stroke="#8e98a3" strokeWidth={2} />
    ))}
    {sign && (
      <g transform={`rotate(-3 1700 330)`}>
        <line x1={1640} y1={250} x2={1700} y2={290} stroke="#333" strokeWidth={3} />
        <line x1={1760} y1={250} x2={1700} y2={290} stroke="#333" strokeWidth={3} />
        <rect x={1610} y={290} width={180} height={80} rx={8} fill={sign === 'OPEN' ? '#5fb36b' : '#d9452b'} />
        <Label x={1700} y={344} text={sign} size={40} weight={900} />
      </g>
    )}
    <Scraps n={Math.round(mess * 26)} f={f} seed={4} />
    {children}
    {night && <rect width={W} height={H} fill="#0a0c25" opacity={0.3} />}
  </g>
);

const Rat: React.FC<{ x: number; y: number; s?: number; f: number; run?: boolean; color?: string; dead?: boolean }> = ({ x, y, s = 1, f, run, color = '#d8d2c8', dead }) => {
  const b = run ? Math.abs(Math.sin(f / 2.5)) * 6 : Math.sin(f / 10) * 1.5;
  return (
    <g transform={`translate(${x} ${y - b}) scale(${s}) ${dead ? 'rotate(180) translate(0 30)' : ''}`}>
      <path d={`M -60 -10 Q -110 -20 -130 ${-40 + Math.sin(f / 5) * 10}`} stroke="#e8a0a8" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-26} rx={66} ry={34} fill={color} />
      <ellipse cx={60} cy={-36} rx={34} ry={24} fill={color} />
      <circle cx={52} cy={-62} r={14} fill="#e8a0a8" />
      <circle cx={52} cy={-62} r={8} fill="#c97a86" />
      <circle cx={92} cy={-34} r={7} fill="#e86a7a" />
      <circle cx={70} cy={-42} r={6} fill="#15131c" />
      <circle cx={72} cy={-44} r={2} fill="#fff" />
      {[-30, 30].map((dx, i) => <ellipse key={i} cx={dx + (run ? Math.sin(f / 2.5 + i * 3) * 10 : 0)} cy={4} rx={12} ry={6} fill="#e8a0a8" />)}
    </g>
  );
};

const Cage: React.FC<{ x: number; y: number; w?: number; h?: number; children?: React.ReactNode }> = ({ x, y, w = 360, h = 240, children }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill="#000" opacity={0.25} />
    {children}
    {Array.from({ length: Math.floor(w / 30) + 1 }).map((_, i) => (
      <line key={i} x1={x + i * 30} y1={y - h} x2={x + i * 30} y2={y} stroke="#b8c0c8" strokeWidth={4} />
    ))}
    <rect x={x - 6} y={y - h - 10} width={w + 12} height={14} rx={4} fill="#9aa3ad" />
    <rect x={x - 6} y={y - 4} width={w + 12} height={16} rx={4} fill="#6b7480" />
  </g>
);

const Cat: React.FC<{ x: number; y: number; s?: number; f: number; opacity?: number }> = ({ x, y, s = 1, f, opacity = 1 }) => {
  const st = Math.sin(f / 4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} style={{ filter: 'drop-shadow(0 0 10px #ffb45a88)' }}>
      <path d={`M -80 -60 Q -140 -90 ${-130 + st * 10} -150`} stroke="#e08a3a" strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-60} rx={90} ry={40} fill="#e08a3a" />
      {[-60, -30, 40, 70].map((dx, i) => (
        <rect key={i} x={dx - 8 + (i % 2 ? st : -st) * 10} y={-40} width={16} height={42} rx={8} fill="#e08a3a" />
      ))}
      <circle cx={90} cy={-96} r={38} fill="#e08a3a" />
      <path d="M 62 -124 L 66 -160 L 88 -132 Z M 104 -132 L 122 -158 L 120 -120 Z" fill="#e08a3a" />
      <ellipse cx={80} cy={-100} rx={8} ry={10} fill="#d9f25a" />
      <ellipse cx={106} cy={-100} rx={8} ry={10} fill="#d9f25a" />
      <ellipse cx={80} cy={-100} rx={2.5} ry={8} fill="#111" />
      <ellipse cx={106} cy={-100} rx={2.5} ry={8} fill="#111" />
    </g>
  );
};

// a 3/4 cartoon brain (world space)
const BrainShape: React.FC<{ x: number; y: number; s?: number; glow?: string; amyg?: number }> = ({ x, y, s = 1, glow, amyg = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow && <ellipse cx={0} cy={0} rx={260} ry={200} fill={glow} opacity={0.15} />}
    <path d="M -200 20 Q -230 -120 -100 -160 Q -20 -210 60 -170 Q 180 -170 210 -60 Q 250 40 160 100 Q 120 150 40 130 Q -40 170 -110 120 Q -210 110 -200 20 Z" fill="#f2a8b6" />
    <path d="M -150 -60 q 40 -40 80 0 q 30 30 70 -10 M -170 30 q 50 -30 90 10 q 40 30 90 -20 q 30 -30 80 0 M -60 -130 q 10 40 50 40 M 80 -120 q -10 40 30 70 M -100 90 q 40 -20 80 10" stroke="#d27a8e" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M 40 130 Q 50 180 30 220 L 70 220 Q 90 170 100 120 Z" fill="#e8909f" />
    {amyg > 0 && (
      <g>
        <circle cx={30} cy={50} r={30 + amyg * 30} fill="#ff3b30" opacity={0.25 * amyg} />
        <circle cx={30} cy={50} r={22} fill="#ff3b30" opacity={0.5 + 0.5 * amyg} />
      </g>
    )}
  </g>
);

const Chart: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; title?: string }> = ({ x, y, w, h, children, title }) => (
  <g>
    <rect x={x - 30} y={y - 70} width={w + 60} height={h + 120} rx={24} fill="#14121d" opacity={0.92} />
    {title && <Label x={x} y={y - 22} text={title} anchor="start" size={34} color="#cfc8e0" />}
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="#5a5470" strokeWidth={4} />
    <line x1={x} y1={y} x2={x} y2={y + h} stroke="#5a5470" strokeWidth={4} />
    {children}
  </g>
);

const Beer: React.FC<{ x: number; y: number; s?: number; ghost?: boolean }> = ({ x, y, s = 1, ghost }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={ghost ? 0.85 : 1}>
    <rect x={-40} y={-90} width={80} height={110} rx={8} fill={ghost ? 'none' : '#f2b233'} stroke="#fff" strokeWidth={6} strokeDasharray={ghost ? '12 8' : undefined} />
    <path d="M -46 -90 Q -40 -120 -10 -110 Q 10 -130 30 -110 Q 52 -116 46 -90 Z" fill="#fff" opacity={ghost ? 0.5 : 1} />
    <path d="M 40 -60 Q 76 -60 76 -30 Q 76 0 40 0" stroke="#fff" strokeWidth={8} fill="none" />
  </g>
);

const Phone: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-220} width={240} height={440} rx={34} fill="#14121d" />
    <rect x={-104} y={-196} width={208} height={392} rx={18} fill="#1d2a4a" />
    {children}
  </g>
);

// ============================================================ scenes
// s01 hook: haggard teen, two doctors, counter runs to 264
const S01: FC = ({ f, d }) => (
  <g>
    <Room wall="#2b2f45" floor="#3f3a4a" />
    <Window x={1250} y={180} w={280} h={280} sky="#141a3a" moon />
    <Lamp x={960} y={140} />
    <Person x={520} y={960} frame={f} scale={1} coat shirt="#e9eef2" hair="grey" arms="hold" holding="clipboard" facing={1} phase={2} />
    <Woman seed={21} x={1450} y={960} frame={f} scale={1} coat hair="bun" arms="hold" holding="clipboard" facing={-1} />
    <Hero x={960} y={990} frame={f} scale={1.12} eyes="wide" mouth="flat" tired={0.9} sweat arms="down" look={0.6} />
    <Awake f={f} from={0} to={264} start={14} dur={Math.round(d * 0.5)} />
    <BigText x={960} y={930} text="11 DAYS" frame={f} start={Math.round(d * 0.3)} size={130} color="#ffcf5a" />
    <Badge x={960} y={220} title="REAL STORY" value="AGE 17" frame={f} start={Math.round(d * 0.75)} color="#ff6a3d" />
  </g>
);

// s02 rats in a cage → you awake in bed with a phone
const S02: FC = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#1a1d2e" />
    <rect x={0} y={760} width={960} height={320} fill="#2c3040" />
    <Cage x={120} y={760} w={420} h={260}>
      <Rat x={330} y={750} s={0.9} f={f} />
    </Cage>
    <Label x={330} y={860} text="LAB RATS" size={34} color="#9aa3ad" />
    {/* right half: bedroom at night */}
    <g>
      <rect x={960} y={0} width={960} height={1080} fill="#26304a" />
      <rect x={960} y={840} width={960} height={240} fill="#4a3a34" />
      <InBed f={f} x={1150} y={880} eyes="normal" />
      <rect x={1400} y={690} width={46} height={80} rx={8} fill="#14121d" transform="rotate(-12 1423 730)" /><rect x={1406} y={698} width={34} height={60} rx={4} fill="#8fd4ff" transform="rotate(-12 1423 730)" />
      <ellipse cx={1330} cy={740} rx={180} ry={130} fill="#8fd4ff" opacity={0.12 + Math.sin(f / 7) * 0.03} />
      <AlarmClock x={1760} y={760} text="2:47" f={f} />
    </g>
    <line x1={960} y1={0} x2={960} y2={1080} stroke="#000" strokeWidth={8} />
    <BigText x={1440} y={250} text="...AND YOU?" frame={f} start={Math.round(d * 0.62)} size={80} color="#ff6a3d" />
  </g>
);

// s03 title: the bed flies away
const S03: FC = ({ f, d }) => {
  const k = ease(f, d * 0.35, d * 0.8);
  return (
    <g>
      <Sky colors={P.nightSky} id="s03sky" stars frame={f} />
      <Moon x={1560} y={190} r={60} />
      <Buildings y={820} color="#262044" seed={9} lit={0.35} />
      <Ground y={820} color="#2f2a45" />
      <g transform={`translate(${k * 900} ${-k * 700}) rotate(${k * 25} 1100 800)`} opacity={1 - k * 0.6}>
        <Bed x={900} y={900} />
      </g>
      <Hero x={620} y={940} frame={f} scale={1} arms={k > 0.1 ? 'wave' : 'down'} eyes="wide" mouth="o" look={1} />
      <Hud>
        <text x={960} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={52} fill="#cfc8e0" letterSpacing={6} opacity={ease(f, 2, 10)}>WHAT IF YOU</text>
      </Hud>
      <BigText x={960} y={380} text="STOPPED SLEEPING?" frame={f} start={8} size={120} color="#ffcf5a" />
    </g>
  );
};

// s04 7 AM, alarm, wake, get up
const S04: FC = ({ f, d }) => {
  const up = f > d * 0.42;
  return (
    <Bedroom f={f} time="7:00" ring={!up}>
      {up ? (
        <>
          <Bed x={420} y={900} />
          <Hero x={1100} y={960} frame={f} scale={1} arms={f < d * 0.7 ? 'up' : 'wave'} mouth={f < d * 0.7 ? 'o' : 'smile'} facing={-1} />
        </>
      ) : (
        <InBed f={f} x={420} y={900} eyes={f > d * 0.12 ? 'wide' : 'closed'} snore={f < d * 0.12} />
      )}
      <Awake f={f} from={0} />
      <Bubble x={560} y={680} text="BYE, PILLOW!" f={f} start={Math.round(d * 0.75)} size={34} />
    </Bedroom>
  );
};

// s05 office, coffee, easy
const S05: FC = ({ f, d }) => (
  <Office f={f} screen={<g><rect x={30} y={30} width={240} height={20} rx={6} fill="#5fb36b" /><rect x={30} y={70} width={340} height={14} rx={6} fill="#cfc8e0" opacity={0.5} /><rect x={30} y={100} width={300} height={14} rx={6} fill="#cfc8e0" opacity={0.5} /><rect x={30} y={130} width={360} height={14} rx={6} fill="#cfc8e0" opacity={0.5} /></g>}>
    <Woman seed={7} x={((f * 3) % 2400) - 300} y={930} frame={f} walk={1} scale={0.95} arms="hold" holding="phone" />
    <Hero x={980} y={980} frame={f} scale={1.05} arms="hold" holding="coffee" mouth={f > d * 0.6 ? 'grin' : 'smile'} facing={-1} />
    <Awake f={f} from={0} to={8} />
    <Bubble x={1150} y={600} text="EASY." f={f} start={Math.round(d * 0.7)} size={46} tail={-1} />
  </Office>
);

// s06 bedtime: the bed calls, you resist
const S06: FC = ({ f, d }) => (
  <Bedroom f={f} night time="11:00">
    <Bed x={420} y={900} />
    <ellipse cx={660} cy={800} rx={300} ry={110} fill="#fff1c2" opacity={0.08 + 0.04 * Math.sin(f / 8)} />
    <Hero x={1150} y={960} frame={f} scale={1.05} facing={-1} eyes={f > d * 0.35 && f < d * 0.6 ? 'sleep' : 'normal'} mouth={f > d * 0.35 && f < d * 0.6 ? 'o' : 'flat'} tired={0.35} look={-1} />
    <Bubble x={640} y={700} text="come here..." f={f} start={Math.round(d * 0.2)} size={34} color="#cfe8ff" />
    <Bubble x={1260} y={600} text="NO." f={f} start={Math.round(d * 0.78)} size={50} tail={-1} />
    <Awake f={f} from={8} to={16} />
  </Bedroom>
);

// s07 reaction test = 0.05
const S07: FC = ({ f, d }) => {
  const bar = ease(f, d * 0.3, d * 0.8);
  return (
    <Office f={f} night screen={
      <g>
        <text x={214} y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">REACTION TEST</text>
        <circle cx={214} cy={130} r={44} fill={Math.floor(f / 20) % 2 ? '#ff4f4a' : '#5fb36b'} />
        <rect x={40} y={200} width={348} height={22} rx={10} fill="#333" />
        <rect x={40} y={200} width={348 * (1 - bar * 0.45)} height={22} rx={10} fill={bar > 0.5 ? '#ff6a3d' : '#5fb36b'} />
      </g>
    }>
      <Hero x={980} y={980} frame={f} scale={1.05} facing={-1} eyes="normal" tired={0.5} mouth="flat" arms="forward" />
      <Awake f={f} from={16} to={19} />
      <Beer x={1500} y={760} s={1.2} />
      <Badge x={1500} y={420} title="LIKE BLOOD ALCOHOL" value="0.05%" frame={f} start={Math.round(d * 0.6)} color="#f2b233" />
      <Badge x={960} y={100} title="AUSTRALIAN STUDY · 2000" frame={f} start={Math.round(d * 0.25)} color="#4fa3a5" />
    </Office>
  );
};

// s08 two ghost beers orbit your head
const S08: FC = ({ f, d }) => (
  <g>
    <Room wall="#2e3346" floor="#4a4552" />
    <Lamp x={960} y={120} />
    <g transform={`rotate(${Math.sin(f / 12) * 4} 960 960)`}>
      <Hero x={960} y={980} frame={f} scale={1.15} tired={0.55} eyes="normal" mouth="smile" blush look={Math.sin(f / 10)} />
    </g>
    {[0, 1].map((i) => {
      const a = f / 18 + i * Math.PI;
      return <Beer key={i} x={960 + Math.cos(a) * 260} y={470 + Math.sin(a) * 50} s={0.8} ghost />;
    })}
    <g opacity={ease(f, 6, 14)}>
      <Label x={420} y={420} text="DRINKS: 0" size={60} color="#fff" weight={900} />
      <line x1={250} y1={400} x2={590} y2={400} stroke="#ff4f4a" strokeWidth={0} />
    </g>
    <BigText x={1460} y={460} text="BRAIN: 2" frame={f} start={Math.round(d * 0.45)} size={90} color="#f2b233" />
    <Awake f={f} from={19} />
  </g>
);

// s09 24 hours: dawn again, 0.10
const S09: FC = ({ f, d }) => (
  <g>
    <Sky colors={P.dusk} id="s09sky" frame={f} />
    <Sun x={1500} y={460 - ease(f, 0, d) * 120} r={80} />
    <Buildings y={800} color="#3b3157" seed={21} lit={0.3} />
    <Ground y={800} color="#4a3f5e" />
    {[300, 1000, 1700].map((x) => <StreetLamp key={x} x={x} y={840} on={f < d * 0.3} />)}
    <g transform={`rotate(${Math.sin(f / 10) * 5} 800 960)`}>
      <Hero x={800} y={960} frame={f} scale={1} tired={0.65} eyes="normal" mouth="flat" walk={0.4} />
    </g>
    <Awake f={f} from={19} to={24} />
    <BigText x={960} y={300} text="0.10%" frame={f} start={Math.round(d * 0.5)} size={150} color="#ff6a3d" />
    <Badge x={960} y={470} title="OVER THE DRIVING LIMIT" frame={f} start={Math.round(d * 0.78)} color="#ff3b30" />
  </g>
);

// s10 you walk to your car with keys
const S10: FC = ({ f, d }) => (
  <g>
    <Sky colors={P.day} id="s10sky" frame={f} clouds={4} />
    <Buildings y={760} color="#8a9ab0" seed={13} lit={0} />
    <Ground y={760} color="#6b6f7a" />
    {[300, 900, 1500].map((x) => <rect key={x} x={x} y={860} width={8} height={160} fill="#fff" opacity={0.6} transform={`skewX(-20)`} />)}
    <Car x={1300} y={960} color="#4fa3a5" s={1.3} />
    <Hero x={300 + ease(f, 0, d) * 600} y={970} frame={f} scale={1} walk={1} tired={0.7} arms="hold" holding="phone" />
    <Awake f={f} from={24} />
    <Bubble x={1300} y={620} text="I'M FINE." f={f} start={Math.round(d * 0.4)} size={40} />
  </g>
);

// s11 POV windshield — eyes close (microsleep)
const S11: FC = ({ f, d }) => {
  const lidK = interpolate(f / d, [0, 0.3, 0.38, 0.6, 0.66, 1], [0.05, 0.25, 1, 1, 0.1, 0.1], clamp);
  const flick = lidK > 0.97 ? 1 : lidK;
  return (
    <g>
      <rect width={W} height={460} fill="#7fb6c9" />
      <rect y={300} width={W} height={160} fill="#b7d7d6" />
      <rect y={440} width={W} height={640} fill="#5f7a4a" />
      <path d="M 900 440 L 1020 440 L 1700 1080 L 220 1080 Z" fill="#4a4752" />
      {Array.from({ length: 8 }).map((_, i) => {
        const k = ((f * 0.025 + i / 8) % 1);
        const y = 440 + k * k * 640;
        const w = 4 + k * 26;
        const hh = 8 + k * 70;
        return <rect key={i} x={960 - w / 2} y={y} width={w} height={hh} fill="#f2e6c2" />;
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const k = ((f * 0.02 + i / 6) % 1);
        const y = 440 + k * k * 640;
        const x1 = 900 - k * k * 1100;
        const x2 = 1020 + k * k * 1100;
        const s = 0.2 + k * 2.2;
        return (
          <g key={i}>
            <rect x={x1 - 6 * s} y={y - 120 * s} width={12 * s} height={120 * s} fill="#6b5a4a" />
            <circle cx={x1} cy={y - 140 * s} r={40 * s} fill="#3f6a3a" />
            <rect x={x2 - 6 * s} y={y - 120 * s} width={12 * s} height={120 * s} fill="#6b5a4a" />
            <circle cx={x2} cy={y - 140 * s} r={40 * s} fill="#3f6a3a" />
          </g>
        );
      })}
      {/* dashboard + wheel + hands */}
      <path d="M 0 820 Q 960 760 1920 820 L 1920 1080 L 0 1080 Z" fill="#1d1b24" />
      <g transform={`rotate(${Math.sin(f / 15) * 4 + (lidK > 0.9 ? 8 : 0)} 960 1080)`}>
        <circle cx={960} cy={1080} r={300} fill="none" stroke="#2a2834" strokeWidth={46} />
        <rect x={930} y={820} width={60} height={60} rx={10} fill="#2a2834" />
        <ellipse cx={700} cy={930} rx={46} ry={38} fill="#15131c" />
        <ellipse cx={1220} cy={930} rx={46} ry={38} fill="#15131c" />
        <path d="M 640 960 L 560 1080" stroke="#d9342a" strokeWidth={50} strokeLinecap="round" />
        <path d="M 1280 960 L 1360 1080" stroke="#d9342a" strokeWidth={50} strokeLinecap="round" />
      </g>
      <Label x={360} y={900} text={`${65} MPH`} size={44} color="#5fd4ff" weight={900} />
      {/* eyelids */}
      <Hud>
        <path d={`M 0 0 L ${W} 0 L ${W} ${540 * flick} Q 960 ${540 * flick + 120 * flick} 0 ${540 * flick} Z`} fill="#050308" />
        <path d={`M 0 ${H} L ${W} ${H} L ${W} ${H - 540 * flick} Q 960 ${H - 540 * flick - 120 * flick} 0 ${H - 540 * flick} Z`} fill="#050308" />
      </Hud>
      <BigText x={960} y={560} text="MICROSLEEP" frame={f} start={Math.round(d * 0.4)} size={110} color="#ff4f4a" />
      {f > d * 0.66 && <Badge x={960} y={180} title="3 SECONDS AT 65 MPH" value="≈ 286 FT" frame={f} start={Math.round(d * 0.68)} color="#ff6a3d" />}
      <Awake f={f} from={24} to={25} />
    </g>
  );
};

// s12 swerve, then you made it home
const S12: FC = ({ f, d }) => {
  const home = f > d * 0.45;
  return (
    <g>
      <Sky colors={P.dusk} id="s12sky" frame={f} />
      <Buildings y={780} color="#4a3f66" seed={5} lit={0.3} />
      <Ground y={780} color="#5a4e70" />
      {!home ? (
        <>
          <Road y={820} h={200} frame={f} speed={22} />
          <g transform={`rotate(${Math.sin(f / 3) * 6 * Math.max(0, 1 - f / (d * 0.4))} 960 960)`}>
            <Car x={960} y={960} color="#4fa3a5" s={1.3} />
          </g>
        </>
      ) : (
        <>
          <Door x={300} y={900} />
          <Car x={1200} y={960} color="#4fa3a5" s={1.3} />
          <Hero x={760} y={980} frame={f} scale={1} eyes="wide" mouth="o" sweat tired={0.75} arms="down" />
          <Bubble x={760} y={600} text="phew..." f={f} start={Math.round(d * 0.55)} size={36} />
        </>
      )}
      <Awake f={f} from={25} to={26} />
      <BigText x={960} y={300} text="THIS TIME." frame={f} start={Math.round(d * 0.8)} size={100} color="#ff6a3d" />
    </g>
  );
};

// s13 snapping at a friend
const S13: FC = ({ f, d }) => {
  const snap = f > d * 0.6;
  return (
    <HomeKitchen f={f} hours={2}>
      <Woman seed={31} x={600} y={960} frame={f} scale={1.05} arms={snap ? 'up' : 'hold'} holding={snap ? 'none' : 'cup'} eyes={snap ? 'wide' : 'normal'} mouth={snap ? 'o' : 'smile'} facing={1} />
      <Hero x={1200} y={980} frame={f} scale={1.1} facing={-1} eyes={snap ? 'angry' : 'normal'} mouth={snap ? 'o' : 'flat'} tired={0.75} arms={snap ? 'point' : 'down'} />
      <Bubble x={640} y={600} text="Hey, did you eat?" f={f} start={Math.round(d * 0.3)} end={Math.round(d * 0.6)} size={34} />
      <Bubble x={1220} y={560} text="WHAT?! LEAVE ME ALONE!" f={f} start={Math.round(d * 0.62)} size={36} color="#ffb4a8" tail={-1} />
      {snap && <rect width={W} height={H} fill="#ff3b30" opacity={0.08 + 0.05 * Math.sin(f)} />}
      <Awake f={f} from={26} to={35} />
    </HomeKitchen>
  );
};

// s14 brain scanner, amygdala +60%
const S14: FC = ({ f, d }) => (
  <g>
    <Room wall="#cfe6ea" floor="#9fb7bd" />
    {/* scanner */}
    <circle cx={520} cy={620} r={260} fill="#eef3f5" />
    <circle cx={520} cy={620} r={130} fill="#2a3a44" />
    <circle cx={520} cy={620} r={260} fill="none" stroke="#b8c8cf" strokeWidth={10} />
    <rect x={500} y={700} width={520} height={50} rx={14} fill="#e9eef2" />
    <rect x={540} y={750} width={30} height={150} fill="#b8c8cf" />
    <Woman seed={40} x={1060} y={960} frame={f} scale={0.95} coat hair="pony" arms="point" facing={1} />
    {/* screen */}
    <rect x={1260} y={220} width={560} height={420} rx={18} fill="#14121d" />
    <rect x={1280} y={240} width={520} height={380} fill="#0f2633" />
    <BrainShape x={1540} y={440} s={0.75} amyg={ease(f, d * 0.4, d * 0.8)} />
    <Label x={1540} y={290} text="AMYGDALA" size={30} color="#9fe6ff" />
    <Badge x={1540} y={760} title="EMOTIONAL REACTION" value="+60%" frame={f} start={Math.round(d * 0.7)} color="#ff3b30" />
    <Badge x={700} y={130} title="UC BERKELEY · ~35 HOURS AWAKE" frame={f} start={Math.round(d * 0.15)} color="#4fa3a5" />
  </g>
);

// s15 toast → screaming smoke detector; the calm-down phone rings unanswered
const S15: FC = ({ f, d }) => {
  const pop1 = ease(f, d * 0.08, d * 0.16);
  const scream = f > d * 0.16;
  return (
    <HomeKitchen f={f}>
      <rect x={330} y={640 - pop1 * 60} width={34} height={40} rx={6} fill="#d9a441" />
      <rect x={370} y={640 - pop1 * 70} width={34} height={40} rx={6} fill="#d9a441" />
      {/* smoke detector on ceiling */}
      <g transform={`translate(420 90) ${scream ? `rotate(${Math.sin(f * 2) * 4})` : ''}`}>
        <ellipse cx={0} cy={0} rx={90} ry={30} fill="#f4f1ea" />
        <circle cx={0} cy={6} r={10} fill={scream && Math.floor(f / 4) % 2 ? '#ff2a2a' : '#7a2a2a'} />
        {scream && [1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={10} rx={90 + i * 40 + ((f * 4) % 40)} ry={30 + i * 18} fill="none" stroke="#ff4f4a" strokeWidth={5} opacity={0.6 - i * 0.15} />)}
      </g>
      {scream && <Label x={420} y={260} text="BEEP! BEEP! BEEP!" size={50} color="#ff4f4a" weight={900} />}
      {/* the phone nobody answers */}
      <g transform={`translate(1300 640) rotate(${f > d * 0.5 ? Math.sin(f * 2.5) * 6 : 0})`}>
        <rect x={-90} y={-60} width={180} height={70} rx={20} fill="#c95f7d" />
        <path d="M -110 -60 Q 0 -120 110 -60 L 80 -40 Q 0 -80 -80 -40 Z" fill="#a84a64" />
        {f > d * 0.5 && [0, 1].map((i) => <path key={i} d={`M ${i ? 120 : -120} -90 q ${i ? 20 : -20} 25 0 50`} stroke="#fff" strokeWidth={6} fill="none" />)}
      </g>
      <Badge x={1300} y={420} title="PREFRONTAL CORTEX" value="NO ANSWER" frame={f} start={Math.round(d * 0.62)} color="#7c6fd6" />
      <Hero x={860} y={980} frame={f} scale={1} eyes="wide" mouth="o" tired={0.75} arms="up" />
    </HomeKitchen>
  );
};

// s16 comments question
const S16: FC = ({ f, d }) => {
  const cards = ['26 HOURS', '2 DAYS', '40 HOURS', '3 DAYS?!'];
  return (
    <g>
      <rect width={W} height={H} fill="#2a2240" />
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 3) * H} r={60 + rnd(i + 5) * 120} fill={PURPLE} opacity={0.06} />)}
      <Ground y={880} color="#3a2f55" />
      <Hero x={500} y={960} frame={f} scale={1.15} arms="point" mouth="grin" tired={0.4} facing={1} look={1} />
      {cards.map((c, i) => (
        <g key={c} transform={`translate(${1200 + (i % 2) * 260} ${400 + i * 140})`}>
          <Bubble x={0} y={0} text={c} f={f} start={Math.round(d * (0.35 + i * 0.12))} size={42} color={i === 3 ? '#ffcf5a' : '#fff'} />
        </g>
      ))}
      <BigText x={960} y={170} text="YOUR RECORD?" frame={f} start={6} size={100} color="#ffcf5a" />
    </g>
  );
};

// s17 time slipping: the clock jumps
const S17: FC = ({ f, d }) => {
  const hrs = 12 + interpolate(f, [d * 0.55, d * 0.62], [0, 4], clamp);
  return (
    <HomeKitchen f={f} hours={hrs}>
      <Hero x={960} y={980} frame={f} scale={1.1} eyes={f > d * 0.5 && f < d * 0.56 ? 'closed' : 'normal'} mouth="flat" tired={0.8} look={0.7} />
      <Label x={1380} y={390} text={hrs < 13 ? 'NOON' : '4 PM'} size={44} color="#fff" weight={900} />
      <Awake f={f} from={35} to={48} />
    </HomeKitchen>
  );
};

// s18 the world wobbles, shadows move
const S18: FC = ({ f, d }) => (
  <HomeKitchen f={f} night wobble={1}>
    {[0, 1, 2].map((i) => {
      const x = ((f * (2 + i) + i * 700) % 2200) - 150;
      return <ellipse key={i} cx={x} cy={450 + i * 60} rx={70} ry={200} fill="#000" opacity={0.35} />;
    })}
    <Hero x={960} y={980} frame={f} scale={1.1} eyes="wide" mouth="o" tired={0.85} look={Math.sin(f / 8)} />
    <Badge x={480} y={160} title="21 STUDIES REVIEWED" frame={f} start={Math.round(d * 0.35)} color="#4fa3a5" />
    <Badge x={1150} y={190} title="DAY 2–4" value="HALLUCINATIONS" frame={f} start={Math.round(d * 0.75)} color="#ff3b30" scale={0.85} />
    <Awake f={f} from={48} to={60} />
  </HomeKitchen>
);

// s19 a cat walks across your kitchen. You don't own a cat.
const S19: FC = ({ f, d }) => {
  const fade = 1 - ease(f, d * 0.72, d * 0.86);
  return (
    <HomeKitchen f={f} night>
      <Cat x={-200 + f * (2400 / d) * 0.8} y={1000} s={1} f={f} opacity={fade} />
      <Hero x={1250} y={950} frame={f} scale={1} eyes="wide" mouth={f > d * 0.5 ? 'o' : 'flat'} tired={0.85} look={-1} facing={-1} />
      <BigText x={960} y={260} text="YOU DON'T OWN A CAT." frame={f} start={Math.round(d * 0.5)} size={84} color="#d9f25a" />
      <Awake f={f} from={60} />
    </HomeKitchen>
  );
};

// s20 watched by eyes; then you are "someone else"
const S20: FC = ({ f, d }) => {
  const king = f > d * 0.7;
  return (
    <g>
      <Room wall="#1d1b2c" floor="#2a2535" />
      <Window x={1300} y={200} w={260} h={260} sky="#0b0d20" moon />
      {Array.from({ length: 9 }).map((_, i) => {
        const s0 = d * (0.15 + i * 0.05);
        const o = ease(f, s0, s0 + 8) * (0.6 + 0.4 * Math.sin(f / 5 + i));
        const x = 150 + rnd(i * 9) * 1620;
        const y = 120 + rnd(i * 4) * 520;
        return (
          <g key={i} opacity={o}>
            <ellipse cx={x - 22} cy={y} rx={14} ry={(Math.floor(f / 3 + i) % 30 === 0 ? 2 : 8)} fill="#ffe14a" />
            <ellipse cx={x + 22} cy={y} rx={14} ry={(Math.floor(f / 3 + i) % 30 === 0 ? 2 : 8)} fill="#ffe14a" />
          </g>
        );
      })}
      <Hero x={960} y={980} frame={f} scale={1.12} eyes="wide" mouth={king ? 'grin' : 'o'} tired={0.95} crown={king} arms={king ? 'cheer' : 'down'} look={Math.sin(f / 6)} sweat={!king} />
      {king && <Bubble x={1150} y={560} text="I AM THE KING." f={f} start={Math.round(d * 0.72)} size={38} tail={-1} />}
      <Awake f={f} from={60} to={72} />
    </g>
  );
};

// s21 subscribe
const S21: FC = ({ f, d }) => {
  const click = f > d * 0.5;
  const cx = interpolate(f, [0, d * 0.48], [1500, 1060], clamp);
  const cy = interpolate(f, [0, d * 0.48], [900, 600], clamp);
  return (
    <g>
      <rect width={W} height={H} fill="#140f22" />
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={960} cy={560} r={200 + i * 140 + ((f * 3) % 140)} fill="none" stroke={PURPLE} strokeWidth={4} opacity={0.15} />)}
      <Hero x={420} y={980} frame={f} scale={1} eyes="wide" tired={0.95} mouth="grin" crown arms="point" facing={1} look={1} />
      <g transform={`translate(960 560) scale(${click ? 1 + Math.exp(-(f - d * 0.5) / 4) * 0.2 : 1})`}>
        <rect x={-260} y={-70} width={520} height={140} rx={30} fill={click ? '#3a3550' : '#e62b2b'} />
        <Label x={0} y={18} text={click ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'} size={56} weight={900} />
      </g>
      <path d={`M ${cx} ${cy} l 0 70 l 18 -16 l 14 30 l 12 -6 l -14 -28 l 24 -2 Z`} fill="#fff" stroke="#000" strokeWidth={3} />
    </g>
  );
};

// s22 why?
const S22: FC = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#1d2233" />
    <BrainShape x={1300} y={480} s={1.1} glow="#f2a8b6" />
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M ${1080 + i * 90} ${700 + Math.sin(f / 6 + i) * 10} l 20 40 l -30 10 l 25 50`} stroke="#ffcf5a" strokeWidth={6} fill="none" opacity={ease(f, d * 0.4, d * 0.5)} />
    ))}
    <Hero x={480} y={980} frame={f} scale={1.1} eyes="normal" mouth="flat" tired={0.6} look={1} />
    <BigText x={560} y={330} text="WHY?" frame={f} start={Math.round(d * 0.25)} size={160} color="#ffcf5a" />
  </g>
);

// s23 busy restaurant kitchen
const S23: FC = ({ f, d }) => (
  <RestKitchen f={f} mess={ease(f, 0, d) * 0.9 + 0.1} sign="OPEN">
    {[0, 1, 2].map((i) => {
      const x = 300 + ((f * (5 + i * 2) + i * 600) % 1400);
      return (
        <g key={i}>
          <Person x={x} y={960 + i * 20} frame={f} scale={0.9} shirt="#f4f1ea" walk={1} arms="hold" holding="cup" phase={i} sweat bob={false} />
          <ChefHat x={x} y={960 + i * 20} s={0.9} />
        </g>
      );
    })}
    <BigText x={960} y={160} text="DAYTIME" frame={f} start={6} size={80} color="#ffcf5a" />
  </RestKitchen>
);

// s24 night: cleaning crew
const S24: FC = ({ f, d }) => {
  const clean = ease(f, d * 0.2, d * 0.95);
  return (
    <RestKitchen f={f} night mess={1 - clean} sign="CLOSED">
      <Moon x={1700} y={120} r={30} />
      {[0, 1].map((i) => {
        const x = 500 + i * 700 + Math.sin(f / 30 + i) * 120;
        return (
          <g key={i}>
            <Person x={x} y={970} frame={f} scale={0.95} shirt="#4f7fc9" cap="#4f7fc9" arms="forward" walk={0.5} phase={i + 3} />
            <Mop x={x} y={970} s={1.1} f={f + i * 10} />
          </g>
        );
      })}
      {clean > 0.5 && Array.from({ length: 8 }).map((_, i) => {
        const x = 200 + rnd(i * 5) * 1500;
        const y = 640 + rnd(i * 3) * 380;
        const s = 0.5 + 0.5 * Math.sin(f / 4 + i);
        return <path key={i} d={`M ${x} ${y - 20 * s} L ${x + 6 * s} ${y} L ${x} ${y + 20 * s} L ${x - 6 * s} ${y} Z`} fill="#fff" opacity={0.8} />;
      })}
      <BigText x={960} y={160} text="NIGHT SHIFT" frame={f} start={6} size={80} color="#8fd4ff" />
    </RestKitchen>
  );
};

// s25 brain cells: gaps open, fluid flushes waste
const S25: FC = ({ f, d }) => {
  const open = ease(f, d * 0.3, d * 0.55);
  const cells: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells.push([360 + c * 240 + (r % 2) * 120, 260 + r * 190]);
  return (
    <g>
      <rect width={W} height={H} fill="#1a2238" />
      {/* fluid stream */}
      {Array.from({ length: 60 }).map((_, i) => {
        const x = ((f * (6 + (i % 4)) * (0.3 + open) + i * 97) % 2100) - 100;
        const y = 200 + rnd(i * 7) * 760 + Math.sin(f / 10 + i) * 12;
        return <circle key={i} cx={x} cy={y} r={6 + (i % 3) * 3} fill="#5fd4ff" opacity={0.15 + open * 0.5} />;
      })}
      {/* waste blobs washed away */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x0 = 300 + rnd(i * 13) * 1300;
        const x = x0 + Math.max(0, f - d * 0.5) * (8 + rnd(i) * 6);
        const y = 240 + rnd(i * 17) * 700;
        return x < 2100 ? <circle key={`w${i}`} cx={x} cy={y} r={16} fill="#d9c25a" stroke="#a8902a" strokeWidth={4} /> : null;
      })}
      {cells.map(([x, y], i) => {
        const r = 95 - open * 30;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill="#f2a8b6" />
            <circle cx={x - r * 0.2} cy={y - r * 0.2} r={r * 0.3} fill="#d27a8e" />
            <path d={`M ${x + r * 0.7} ${y + r * 0.7} l 30 30 M ${x - r * 0.8} ${y + r * 0.5} l -26 20`} stroke="#f2a8b6" strokeWidth={10} strokeLinecap="round" />
          </g>
        );
      })}
      <Badge x={960} y={110} title="SLEEPING MICE · 2013" value={`+${Math.round(open * 60)}% SPACE`} frame={f} start={Math.round(d * 0.25)} color="#5fd4ff" />
      {f > d * 0.65 && <Badge x={960} y={960} title="WASHED OUT" value="ALZHEIMER'S PROTEIN" frame={f} start={Math.round(d * 0.7)} color="#d9c25a" scale={0.8} />}
    </g>
  );
};

// s26 no cleaning crew: the mess piles up
const S26: FC = ({ f, d }) => (
  <RestKitchen f={f} mess={0.7 + ease(f, 0, d) * 0.5} sign="OPEN">
    {[0, 1].map((i) => (
      <g key={i}>
        <Person x={600 + i * 560} y={970} frame={f} scale={0.95} shirt="#f4f1ea" arms="hold" holding="cup" tired={0.9} eyes="normal" mouth="sad" phase={i} bob={false} />
        <ChefHat x={600 + i * 560} y={970} s={0.95} />
      </g>
    ))}
    {/* cleaners locked out behind the door window */}
    <Door x={1640} y={840} />
    <rect x={1660} y={540} width={100} height={70} fill="#151a30" />
    <circle cx={1710} cy={590} r={24} fill="#15131c" />
    <rect x={1686} y={560} width={48} height={10} rx={4} fill="#4f7fc9" />
    <BigText x={960} y={170} text="NO NIGHT SHIFT" frame={f} start={Math.round(d * 0.3)} size={84} color="#ff6a3d" />
  </RestKitchen>
);

// 1963 sepia wrapper
const Sepia: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    {children}
    <rect width={W} height={H} fill="#b08a50" opacity={0.28} style={{ mixBlendMode: 'multiply' }} />
    <rect width={W} height={H} fill="#f2d9a0" opacity={0.1} />
  </g>
);

// s27 science fair 1963
const S27: FC = ({ f, d }) => (
  <Sepia>
    <Room wall="#a88a5c" floor="#7a5a3a" />
    <rect x={460} y={120} width={1000} height={110} rx={10} fill="#7a2a22" />
    <Label x={960} y={195} text="SCIENCE FAIR · SAN DIEGO · 1963" size={50} color="#f4e4c0" weight={900} />
    <Table x={260} y={900} w={420} color="#6b4530" />
    <rect x={300} y={560} width={340} height={220} fill="#f4e4c0" />
    <Label x={470} y={620} text="VOLCANO" size={40} color="#5a3a20" />
    <path d="M 400 780 L 470 680 L 540 780 Z" fill="#8a4a2a" />
    <Table x={1180} y={900} w={460} color="#6b4530" />
    <rect x={1200} y={500} width={420} height={280} fill="#f4e4c0" />
    <Label x={1410} y={570} text="HOW LONG CAN" size={36} color="#5a3a20" />
    <Label x={1410} y={620} text="I STAY AWAKE?" size={36} color="#5a3a20" />
    <ClockFace x={1410} y={700} r={50} hours={f / 40} />
    <Person x={960} y={980} frame={f} scale={1.1} shirt="#4f7fc9" hair="spiky" arms="point" mouth="grin" facing={1} look={1} />
    <Badge x={960} y={880} title="RANDY GARDNER" value="AGE 17" frame={f} start={Math.round(d * 0.3)} color="#c9a46a" />
  </Sepia>
);

// s28 Dement watches over Randy; counter climbs
const S28: FC = ({ f, d }) => {
  const k = ease(f, 0, d);
  return (
    <Sepia>
      <Room wall="#6a5a44" floor="#4a3a2a" />
      <Window x={1300} y={200} w={260} h={260} sky="#1a1a2a" moon />
      <Lamp x={900} y={140} />
      <Person x={1250} y={970} frame={f} scale={1.05} coat shirt="#e9eef2" hair="none" arms="hold" holding="clipboard" facing={-1} />
      <Person x={700} y={980} frame={f} scale={1.1} shirt="#4f7fc9" hair="spiky" eyes="normal" tired={0.3 + k * 0.65} mouth={k > 0.6 ? 'sad' : 'flat'} sweat={k > 0.5} />
      <Badge x={1250} y={300} title="DR. WILLIAM DEMENT" value="STANFORD" frame={f} start={Math.round(d * 0.12)} color="#c9a46a" scale={0.95} />
      <Awake f={f} from={0} to={230} start={14} dur={Math.round(d * 0.9)} />
    </Sepia>
  );
};

// s29 Jan 8 1964: he sleeps; counter resets
const S29: FC = ({ f, d }) => {
  const reset = f > d * 0.55;
  return (
    <Sepia>
      <Room wall="#4a4060" floor="#3a2f2a" />
      <Window x={1250} y={200} w={260} h={260} sky="#141a3a" moon />
      <rect x={260} y={220} width={200} height={230} fill="#f4e4c0" />
      <Label x={360} y={270} text="JANUARY" size={30} color="#7a2a22" />
      <Label x={360} y={380} text="8" size={110} color="#2a2020" weight={900} />
      <Label x={360} y={430} text="1964" size={30} color="#5a3a20" />
      <InBed f={f} x={700} y={900} eyes="closed" snore />
      {!reset && <Awake f={f} from={230} to={264} start={14} dur={Math.round(d * 0.3)} />}
      {reset && <Counter x={1700} y={150} title="HOURS AWAKE" from={264} to={0} frame={f} start={Math.round(d * 0.55) + 12} dur={14} color="#5fb36b" scale={0.95} />}
      <Badge x={960} y={180} title="SLEPT ABOUT" value="14 HOURS" frame={f} start={Math.round(d * 0.62)} color="#5fb36b" />
    </Sepia>
  );
};

// s30 rats in the lab
const S30: FC = ({ f, d }) => (
  <g>
    <Room wall="#2a3a3f" floor="#24292e" />
    {Array.from({ length: 6 }).map((_, i) => (
      <g key={i}>
        <Cage x={120 + (i % 3) * 580} y={460 + Math.floor(i / 3) * 360} w={480} h={260}>
          <Rat x={360 + (i % 3) * 580} y={450 + Math.floor(i / 3) * 360} s={0.8} f={f + i * 7} run />
        </Cage>
      </g>
    ))}
    <rect width={W} height={H} fill="#ff3b30" opacity={0.05 + 0.04 * Math.sin(f / 5)} />
    <Badge x={960} y={90} title="CHICAGO · 1980s" frame={f} start={Math.round(d * 0.15)} color="#4fa3a5" />
    <Counter x={1700} y={150} title="DAYS AWAKE" from={0} to={21} frame={f} start={Math.round(d * 0.4)} dur={Math.round(d * 0.4)} color="#ff3b30" scale={0.95} />
    <BigText x={960} y={600} text="2–3 WEEKS" frame={f} start={Math.round(d * 0.8)} size={130} color="#ff3b30" />
  </g>
);

// s31 records stopped
const S31: FC = ({ f, d }) => {
  const st = pop(f, d * 0.45, 8);
  return (
    <g>
      <rect width={W} height={H} fill="#22202e" />
      <Spotlight />
      <g transform="translate(960 470) rotate(-4)">
        <rect x={-300} y={-220} width={600} height={440} rx={16} fill="#1b3b6b" />
        <rect x={-280} y={-200} width={560} height={400} rx={10} fill="none" stroke="#e2b453" strokeWidth={6} />
        <Label x={0} y={-60} text="WORLD" size={80} color="#e2b453" weight={900} />
        <Label x={0} y={40} text="RECORDS" size={80} color="#e2b453" weight={900} />
        <Label x={0} y={120} text="LONGEST TIME AWAKE" size={30} color="#fff" />
      </g>
      {st > 0 && (
        <g transform={`translate(960 880) rotate(-5) scale(${st * 1.0})`}>
          <rect x={-460} y={-70} width={920} height={140} rx={12} fill="#22202e" stroke="#ff3b30" strokeWidth={12} />
          <Label x={0} y={26} text="NO LONGER TRACKED" size={62} color="#ff3b30" weight={900} />
        </g>
      )}
    </g>
  );
};
const Spotlight: React.FC = () => <ellipse cx={960} cy={560} rx={700} ry={460} fill="#fff1c2" opacity={0.07} />;

// s32 you on the couch: "never" → remember?
const S32: FC = ({ f, d }) => (
  <g>
    <Room wall="#4a5a7a" floor="#5b4a40" />
    <Window x={1350} y={200} w={260} h={260} sky="#a8d4e6" />
    <Plant x={1750} y={900} s={1.2} />
    {/* couch */}
    <rect x={560} y={700} width={800} height={150} rx={40} fill="#c95f7d" />
    <rect x={520} y={640} width={90} height={230} rx={40} fill="#b04f6a" />
    <rect x={1310} y={640} width={90} height={230} rx={40} fill="#b04f6a" />
    <rect x={600} y={850} width={30} height={40} fill="#3a2a2a" />
    <rect x={1290} y={850} width={30} height={40} fill="#3a2a2a" />
    <Hero x={960} y={980} frame={f} scale={1.05} arms="hips" mouth="smile" look={-0.5} />
    <Bubble x={1120} y={560} text="11 DAYS? NEVER." f={f} start={Math.round(d * 0.15)} size={40} think tail={-1} />
    <BigText x={960} y={950} text="REMEMBER?" frame={f} start={Math.round(d * 0.75)} size={90} color="#ffcf5a" />
  </g>
);

// s33 6 h × 14 nights → as bad as an all-nighter
const S33: FC = ({ f, d }) => {
  const k = ease(f, d * 0.15, d * 0.85);
  const x0 = 380, y0 = 260, w = 1160, h = 560;
  const pts = Array.from({ length: 15 }).map((_, i) => [x0 + (i / 14) * w, y0 + 60 + (i / 14) * (h - 160) * 0.95 + Math.sin(i * 1.7) * 14]);
  const n = Math.max(1, Math.floor(k * 14) + 1);
  return (
    <g>
      <rect width={W} height={H} fill="#1d1b2c" />
      <Chart x={x0} y={y0} w={w} h={h} title="PERFORMANCE · 6 H SLEEP A NIGHT">
        <line x1={x0} y1={y0 + h - 100} x2={x0 + w} y2={y0 + h - 100} stroke="#ff3b30" strokeWidth={4} strokeDasharray="16 10" />
        <Label x={x0 + w - 10} y={y0 + h - 116} text="ONE ALL-NIGHTER" anchor="end" size={28} color="#ff6a6a" />
        <polyline points={pts.slice(0, n).map((p) => p.join(',')).join(' ')} fill="none" stroke="#ffcf5a" strokeWidth={8} strokeLinejoin="round" />
        {pts.slice(0, n).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={8} fill="#ffcf5a" />)}
        {Array.from({ length: 14 }).map((_, i) => <Label key={i} x={x0 + ((i + 0.5) / 14) * w} y={y0 + h + 40} text={`${i + 1}`} size={22} color="#8a84a0" />)}
      </Chart>
      <Counter x={1700} y={150} title="NIGHTS OF 6 H" from={0} to={14} frame={f} start={Math.round(d * 0.15) + 12} dur={Math.round(d * 0.7)} color="#ffcf5a" scale={0.95} />
    </g>
  );
};

// s34 they didn't notice: felt vs performance
const S34: FC = ({ f, d }) => {
  const k = ease(f, d * 0.1, d * 0.8);
  const x0 = 260, y0 = 260, w = 900, h = 520;
  return (
    <g>
      <rect width={W} height={H} fill="#1d1b2c" />
      <Chart x={x0} y={y0} w={w} h={h} title="14 NIGHTS OF 6 HOURS">
        <polyline points={`${x0},${y0 + 200} ${x0 + 120},${y0 + 140} ${x0 + w * k},${y0 + 130}`} fill="none" stroke="#5fd4ff" strokeWidth={8} />
        <polyline points={`${x0},${y0 + 60} ${x0 + w * k},${y0 + 60 + k * 400}`} fill="none" stroke="#ff4f4a" strokeWidth={8} />
        <Label x={x0 + 20} y={y0 + h + 60} text="— HOW SLEEPY THEY FELT" anchor="start" size={28} color="#5fd4ff" />
        <Label x={x0 + 520} y={y0 + h + 60} text="— HOW THEY PERFORMED" anchor="start" size={28} color="#ff4f4a" />
      </Chart>
      <Hero x={1560} y={980} frame={f} scale={1.05} arms="hips" mouth="smile" tired={0.55} facing={-1} />
      <Bubble x={1560} y={600} text="I'M TOTALLY FINE." f={f} start={Math.round(d * 0.35)} size={36} />
    </g>
  );
};

// s35 one in three adults
const S35: FC = ({ f, d }) => {
  const hl = f > d * 0.25;
  const cal = f > d * 0.72;
  return (
    <g>
      <Sky colors={P.day} id="s35sky" frame={f} clouds={3} />
      <Buildings y={720} color="#8a9ab0" seed={2} lit={0} />
      <Ground y={720} color="#7a8a6a" />
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 6 }).map((__, c) => {
          const i = r * 6 + c;
          const x = 260 + c * 280 + (r % 2) * 60;
          const y = 820 + r * 90;
          const tired = i % 3 === 1;
          return (
            <g key={i}>
              <Woman seed={i * 5 + 3} x={x} y={y} frame={f} scale={0.62} eyes={tired && hl ? 'normal' : 'normal'} tired={tired && hl ? 0.8 : 0} mouth={tired && hl ? 'flat' : 'smile'} />
              {tired && hl && <circle cx={x} cy={y - 330 * 0.62} r={20} fill={PURPLE} opacity={0.9} />}
            </g>
          );
        })
      )}
      <Badge x={960} y={130} title="SLEEP UNDER 7 HOURS" value="1 IN 3 ADULTS" frame={f} start={Math.round(d * 0.25)} color={PURPLE} />
      {cal && (
        <g transform={`translate(960 430) scale(${pop(f, d * 0.72, 10)})`}>
          <rect x={-200} y={-150} width={400} height={300} rx={20} fill="#f4efe4" />
          <rect x={-200} y={-150} width={400} height={80} rx={20} fill="#d9452b" />
          <Label x={0} y={-95} text="JUST A..." size={46} weight={900} />
          <Label x={0} y={70} text="TUESDAY" size={70} color="#2a2638" weight={900} />
        </g>
      )}
    </g>
  );
};

// s36 cleaners sent home early; the mess waits
const S36: FC = ({ f, d }) => {
  const x = 900 + ease(f, d * 0.1, d * 0.7) * 800;
  return (
    <RestKitchen f={f} night mess={0.6} sign="CLOSED">
      <Door x={1640} y={840} open={ease(f, d * 0.05, d * 0.25) * (1 - ease(f, d * 0.75, d * 0.85))} />
      {x < 1700 && (
        <g>
          <Person x={x} y={950} frame={f} scale={0.95} shirt="#4f7fc9" cap="#4f7fc9" walk={1} facing={1} arms="down" mouth="sad" />
        </g>
      )}
      <ClockFace x={960} y={300} r={60} hours={1 + f / d} />
      <Label x={960} y={410} text="1 AM" size={36} />
      <BigText x={760} y={760} text="IT JUST WAITS." frame={f} start={Math.round(d * 0.7)} size={80} color="#d9c25a" />
    </RestKitchen>
  );
};

// s37 one more episode
const S37: FC = ({ f, d }) => {
  const sec = Math.max(0, 5 - Math.floor((f / d) * 7));
  const down = f > d * 0.8;
  return (
    <Bedroom f={f} night time="1:12">
      <InBed f={f} x={420} y={900} eyes={down ? 'closed' : 'normal'} />
      {!down && (
        <>
          <ellipse cx={600} cy={700} rx={200} ry={140} fill="#8fd4ff" opacity={0.12} />
          <Phone x={1000} y={520} s={0.9}>
            <rect x={-90} y={-170} width={180} height={110} rx={10} fill="#3a2a5a" />
            <path d="M -16 -140 L 22 -115 L -16 -90 Z" fill="#fff" />
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#fff">NEXT EPISODE IN</text>
            <text x={0} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#ff4f4a">{sec}</text>
          </Phone>
        </>
      )}
      <Badge x={960} y={130} title="REMEMBER RANDY" value="11 DAYS" frame={f} start={Math.round(d * 0.45)} color="#c9a46a" />
    </Bedroom>
  );
};

// s38 asleep; counter back to zero; the line
const S38: FC = ({ f, d }) => (
  <Bedroom f={f} night time="11:00">
    <InBed f={f} x={420} y={900} eyes="closed" snore />
    <Counter x={1700} y={150} title="HOURS AWAKE" from={0} to={0} frame={f} start={14} dur={1} color="#5fb36b" scale={0.95} />
    <Hud>
      <rect width={W} height={H} fill="#05040a" opacity={ease(f, d * 0.55, d * 0.7) * 0.75} />
    </Hud>
    <BigText x={960} y={470} text="SLEEP IS" frame={f} start={Math.round(d * 0.58)} size={90} color="#cfc8e0" />
    <BigText x={960} y={610} text="THE NIGHT SHIFT" frame={f} start={Math.round(d * 0.64)} size={120} color="#8fd4ff" />
  </Bedroom>
);

export const MAP: Record<string, FC> = {
  s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10,
  s11: S11, s12: S12, s13: S13, s14: S14, s15: S15, s16: S16, s17: S17, s18: S18, s19: S19, s20: S20,
  s21: S21, s22: S22, s23: S23, s24: S24, s25: S25, s26: S26, s27: S27, s28: S28, s29: S29, s30: S30,
  s31: S31, s32: S32, s33: S33, s34: S34, s35: S35, s36: S36, s37: S37, s38: S38, default: S05,
};
void Sun; void Road; void Table; void Plant; void Bed;
