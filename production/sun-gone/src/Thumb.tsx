// YouTube thumbnails (1920x1080 → export 1280x720). A: split noon/frozen night through the hero's face. B: Earth flung into the dark.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GlobalDefs, FONT, Globe } from './lib/World';
import { Hero } from './lib/Person';
import { Park, NightCity, Snow, Space, BigSun, DarkGlobe } from './scenes/env';

const SPLIT = 'M 1130 0 L 1920 0 L 1920 1080 L 870 1080 Z'; // right (night) side
const LEFT = 'M 0 0 L 1130 0 L 870 1080 L 0 1080 Z';

const Txt: React.FC<{ x: number; y: number; t: string; size: number; fill: string; rot?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, t, size, fill, rot = 0, anchor = 'middle' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[14, 10, 6].map((o) => <text key={o} x={o * 0.5} y={o} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill="#000" opacity={0.85}>{t}</text>)}
    <text textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke="#0a0812" strokeWidth={size * 0.07} paintOrder="stroke">{t}</text>
  </g>
);

export const ThumbA: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <defs>
          <clipPath id="tL"><path d={LEFT} /></clipPath>
          <clipPath id="tR"><path d={SPLIT} /></clipPath>
        </defs>
        {/* left: sunny noon */}
        <g clipPath="url(#tL)"><Park f={f} sun={false} /></g>
        {/* right: frozen black noon */}
        <g clipPath="url(#tR)">
          <NightCity f={f} lights={0.15} frost={1}>
            <Snow f={f} n={70} size={1.3} seed={4} />
          </NightCity>
        </g>
        {/* the Sun, cut in half by the split */}
        <g clipPath="url(#tL)"><BigSun x={1060} y={190} r={135} f={f} /></g>
        <g clipPath="url(#tR)">
          <circle cx={1060} cy={190} r={135} fill="none" stroke="#ff3b3b" strokeWidth={9} strokeDasharray="26 18" />
        </g>
        {/* hero, huge, half lit / half frozen */}
        <g transform="translate(0 0)">
          <Hero x={930} y={1420} frame={f} scale={3.0} eyes="wide" mouth="o" look={0.7} arms="hold" holding="sandwich" />
        </g>
        <g clipPath="url(#tR)">
          <rect width={1920} height={1080} fill="#0a1a3a" opacity={0.55} style={{ mixBlendMode: 'multiply' }} />
          <rect width={1920} height={1080} fill="#9fd0ff" opacity={0.12} />
          {Array.from({ length: 26 }).map((_, i) => {
            const x = 900 + ((i * 97) % 520), y = 420 + ((i * 173) % 640);
            return <path key={i} d={`M ${x - 10} ${y} L ${x + 10} ${y} M ${x} ${y - 10} L ${x} ${y + 10} M ${x - 7} ${y - 7} L ${x + 7} ${y + 7} M ${x - 7} ${y + 7} L ${x + 7} ${y - 7}`} stroke="#eaf6ff" strokeWidth={3} opacity={0.75} />;
          })}
        </g>
        {/* split seam glow */}
        <path d="M 1130 0 L 870 1080" stroke="#fff" strokeWidth={10} opacity={0.9} />
        <path d="M 1130 0 L 870 1080" stroke="#ffe7a8" strokeWidth={30} opacity={0.25} />
        {/* timer */}
        <g transform="translate(1540 760) rotate(-4)">
          <rect x={-330} y={-150} width={660} height={260} rx={36} fill="#0a0812" stroke="#ff3b3b" strokeWidth={10} />
          <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={230} fill="#ff3b3b" style={{ filter: 'drop-shadow(0 0 24px #ff3b3b)' }}>8:20</text>
        </g>
        <Txt x={1540} y={1010} t="LEFT.." size={110} fill="#fff" rot={-4} />
        <Txt x={300} y={230} t="12:00 PM" size={92} fill="#ffcf4a" rot={-3} />
      </svg>
    </AbsoluteFill>
  );
};

export const ThumbB: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <Space f={f} id="tb" tint="#1a2a5a" />
        <circle cx={330} cy={380} r={220} fill="none" stroke="#ff3b3b" strokeWidth={10} strokeDasharray="30 22" />
        <circle cx={330} cy={380} r={220} fill="#ff3b3b" opacity={0.06} />
        {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={700 + i * 30} y1={470 + i * 16} x2={1080} y2={470 + i * 16} stroke="#bfe3ff" strokeWidth={6 - i * 0.4} opacity={0.18 + i * 0.04} strokeLinecap="round" />)}
        <DarkGlobe x={1320} y={560} r={330} f={f} frost={0.85} id="tbg" />
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <path key={i} d={`M ${1320 + Math.cos(a) * 330} ${560 + Math.sin(a) * 330} l ${Math.cos(a) * 34} ${Math.sin(a) * 34}`} stroke="#eaf6ff" strokeWidth={8} strokeLinecap="round" />;
        })}
        <g transform="translate(1270 245) scale(0.42)">
          <path d="M -160 10 C -170 -30 -130 -60 -90 -55 C -70 -80 -20 -85 10 -70 C 40 -95 100 -90 130 -60 C 170 -55 185 -20 165 10 C 175 40 140 70 90 65 C 50 85 -10 80 -40 65 C -90 75 -140 55 -160 10 Z" fill="#ff9a3d" />
          <circle r={220} fill="#ff8a3d" opacity={0.3} />
        </g>
        <Txt x={330} y={470} t="?" size={240} fill="#ff3b3b" />
        <Txt x={1320} y={1010} t="NO SUN.." size={150} fill="#ffcf4a" rot={-3} />
        <g transform="translate(330 900)">
          <Hero x={0} y={200} frame={f} scale={1.15} eyes="wide" mouth="o" look={0.9} arms="point" scarf="#3f6fd6" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
void Globe;
