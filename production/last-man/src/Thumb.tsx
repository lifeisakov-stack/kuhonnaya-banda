// YouTube thumbnails (1920x1080 → export 1280x720). npx remotion still src/index.ts ThumbA out.png
import React from 'react';
import { AbsoluteFill, delayRender, continueRender } from 'remotion';
import { Hero, Woman, Person, rnd } from './lib/Person';
import { GlobalDefs, Buildings, Moon, Globe, W, H } from './lib/World';
import { MONTSERRAT } from './fontData';

const fontHandle = delayRender('thumb-font');
const face = new FontFace('Montserrat', `url(${MONTSERRAT})`, { weight: '100 900' });
face.load().then(() => { document.fonts.add(face); continueRender(fontHandle); }).catch(() => continueRender(fontHandle));
const F = 'Montserrat, Arial, sans-serif';

// big outlined title text with drop shadow + glow
const Title: React.FC<{ x: number; y: number; size: number; text: string; fill: string; rot?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: number }> = ({ x, y, size, text, fill, rot = 0, anchor = 'middle', stroke = 0.16 }) => {
  const c = { textAnchor: anchor, fontFamily: F, fontWeight: 900, fontSize: size, letterSpacing: -1 } as const;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <text x={x + size * 0.05} y={y + size * 0.07} {...c} fill="#000" opacity={0.75} stroke="#000" strokeWidth={size * stroke} strokeLinejoin="round">{text}</text>
      <text x={x} y={y} {...c} fill={fill} stroke="#0b0812" strokeWidth={size * stroke} strokeLinejoin="round" paintOrder="stroke" style={{ filter: `drop-shadow(0 0 ${size * 0.25}px ${fill}aa)` }}>{text}</text>
      <text x={x} y={y} {...c} fill="#fff" opacity={0.28} style={{ clipPath: 'inset(0 0 58% 0)' }}>{text}</text>
    </g>
  );
};

const Defs: React.FC = () => (
  <defs>
    <radialGradient id="tSky" cx="0.72" cy="0.38" r="0.9">
      <stop offset="0" stopColor="#ff7a4a" />
      <stop offset="0.28" stopColor="#c23a6a" />
      <stop offset="0.6" stopColor="#4a1f6e" />
      <stop offset="1" stopColor="#120a24" />
    </radialGradient>
    <radialGradient id="tHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffdd99" stopOpacity={0.95} />
      <stop offset="0.45" stopColor="#ff6a3d" stopOpacity={0.45} />
      <stop offset="1" stopColor="#ff3d3d" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="tVig" cx="0.45" cy="0.5" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.7} />
    </radialGradient>
    <linearGradient id="tFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3a2246" />
      <stop offset="1" stopColor="#0d0814" />
    </linearGradient>
  </defs>
);

// ------------------------------------------------------------- A: the stampede
export const ThumbA: React.FC = () => {
  const f = 14; // frame chosen for eyes open + mid-stride
  // crowd rows from far (small, high) to near (big, low), all running left toward the hero
  const rows = [
    { n: 16, s: 0.34, y: 700, x0: 820, x1: 2000 },
    { n: 13, s: 0.46, y: 760, x0: 860, x1: 2020 },
    { n: 10, s: 0.62, y: 840, x0: 900, x1: 2040 },
    { n: 7, s: 0.84, y: 950, x0: 960, x1: 2060 },
    { n: 5, s: 1.12, y: 1090, x0: 1080, x1: 2100 },
  ];
  return (
    <AbsoluteFill style={{ background: '#120a24' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <GlobalDefs />
        <Defs />
        <rect width={W} height={H} fill="url(#tSky)" />
        <Moon x={1440} y={300} r={120} />
        <g opacity={0.9}><Buildings y={720} color="#2a1640" seed={3} lit={0.35} h={1.1} /></g>
        <rect y={700} width={W} height={400} fill="url(#tFloor)" />
        {/* dust cloud kicked up by the stampede */}
        {Array.from({ length: 22 }).map((_, i) => (
          <circle key={i} cx={1000 + rnd(i) * 1000} cy={760 + rnd(i + 9) * 240} r={60 + rnd(i + 3) * 120} fill="#c98ab0" opacity={0.09} />
        ))}
        {rows.map((r, ri) =>
          Array.from({ length: r.n }).map((_, i) => {
            const x = r.x0 + ((i + 0.5) / r.n) * (r.x1 - r.x0) + (rnd(i * 7 + ri) - 0.5) * 60;
            return (
              <Woman key={`${ri}-${i}`} seed={ri * 40 + i + 7} x={x} y={r.y + (rnd(i + ri * 3) - 0.5) * 20} frame={f + i * 5 + ri * 3} scale={r.s}
                run walk={1} facing={-1} arms="forward" eyes="hearts" mouth="grin" />
            );
          })
        )}
        {/* speed lines */}
        {Array.from({ length: 26 }).map((_, i) => {
          const y = 80 + rnd(i * 3) * 900;
          const len = 200 + rnd(i + 8) * 420;
          return <rect key={i} x={rnd(i + 1) * W} y={y} width={len} height={3 + rnd(i) * 4} rx={3} fill="#fff" opacity={0.08 + rnd(i + 2) * 0.1} />;
        })}
        {/* hero: huge, back-lit, sprinting toward the viewer's left, looking back in terror */}
        <circle cx={600} cy={560} r={520} fill="url(#tHalo)" />
        <Hero x={600} y={1250} frame={6} scale={2.55} run walk={1} facing={-1} arms="bat" eyes="wide" mouth="o" look={1} sweat />
        {/* extra sweat drops */}
        {[[300, 230, 1.6], [880, 260, 1.3], [250, 420, 1.1]].map(([x, y, s], i) => (
          <path key={i} d={`M ${x} ${y} q -12 22 0 30 q 12 -8 0 -30 Z`} fill="#8fd4ff" transform={`scale(${s}) translate(${x / s - x} ${y / s - y})`} />
        ))}
        <rect width={W} height={H} fill="url(#tVig)" />
        {/* text block, right-top over the sky */}
        <Title x={1380} y={200} size={150} text="MEN LEFT:" fill="#ffffff" rot={-4} />
        <Title x={1400} y={560} size={400} text="1" fill="#ff3b2f" rot={-4} />
        {/* arrow from the number to the hero */}
        <path d="M 1190 360 Q 1000 300 860 380" stroke="#0b0812" strokeWidth={44} fill="none" strokeLinecap="round" />
        <path d="M 1190 360 Q 1000 300 860 380" stroke="#ffe14a" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M 812 400 L 880 330 L 905 430 Z" fill="#ffe14a" stroke="#0b0812" strokeWidth={8} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- B: 4,000,000,000 → 1
export const ThumbB: React.FC = () => {
  const n = 40;
  return (
    <AbsoluteFill style={{ background: '#0b0a20' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <GlobalDefs />
        <Defs />
        <rect width={W} height={H} fill="#0b0a20" />
        {Array.from({ length: 160 }).map((_, i) => (
          <circle key={i} cx={rnd(i) * W} cy={rnd(i + 50) * H} r={0.8 + rnd(i + 7) * 2} fill="#fff" opacity={0.3 + rnd(i + 3) * 0.6} />
        ))}
        <Globe x={700} y={700} r={380} frame={40} id="tb" lights={0.25} />
        {/* faded vanished men around the globe */}
        {Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * Math.PI * 2;
          const px = 700 + Math.cos(a) * 470;
          const py = 700 + Math.sin(a) * 470;
          return (
            <g key={i} transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI + 90})`} opacity={0.22}>
              <Person x={0} y={40} frame={i * 3} scale={0.26} shirt="#d9d4c8" hair="none" phase={i} />
            </g>
          );
        })}
        {/* the last man, glowing, ringed */}
        <circle cx={700} cy={240} r={260} fill="url(#tHalo)" />
        <Hero x={700} y={350} frame={10} scale={0.85} eyes="wide" mouth="o" arms="up" look={0} />
        <circle cx={700} cy={210} r={175} fill="none" stroke="#ff3b2f" strokeWidth={14} />
        <rect width={W} height={H} fill="url(#tVig)" />
        <Title x={1440} y={330} size={150} text="4 BILLION" fill="#ffffff" rot={-3} />
        <Title x={1480} y={520} size={130} text="⬇" fill="#ffe14a" rot={-3} />
        <Title x={1480} y={900} size={380} text="1" fill="#ff3b2f" rot={-3} />
      </svg>
    </AbsoluteFill>
  );
};
