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

// ---------------------------------------------------------------- C: the Sun vanishing, reflected in the hero's eyes
export const ThumbC: React.FC = () => {
  const f = 40;
  const Eye: React.FC<{ x: number; lit?: boolean }> = ({ x, lit }) => (
    <g>
      <ellipse cx={x} cy={520} rx={250} ry={270} fill="#f4f6fb" stroke="#0a0812" strokeWidth={14} />
      <circle cx={x + 20} cy={540} r={170} fill="#3d6e8f" />
      <circle cx={x + 20} cy={540} r={95} fill="#05040c" />
      {/* reflection: left eye still sees the Sun, right eye sees nothing */}
      {lit ? (
        <g><circle cx={x + 40} cy={510} r={62} fill="#ffcf4a" /><circle cx={x + 40} cy={510} r={88} fill="#ffcf4a" opacity={0.35} /></g>
      ) : (
        <circle cx={x + 40} cy={510} r={62} fill="none" stroke="#ff3b3b" strokeWidth={10} strokeDasharray="16 12" />
      )}
      <circle cx={x - 40} cy={450} r={30} fill="#fff" opacity={0.9} />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: '#05040c' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <Space f={f} id="tc" tint="#3a1020" />
        <circle cx={960} cy={560} r={900} fill="#15131c" />
        <circle cx={960} cy={560} r={900} fill="url(#headG)" />
        <path d="M 330 230 Q 560 140 760 250" stroke="#0a0812" strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M 1160 250 Q 1360 140 1590 230" stroke="#0a0812" strokeWidth={34} fill="none" strokeLinecap="round" />
        <Eye x={560} lit />
        <Eye x={1360} />
        <ellipse cx={960} cy={960} rx={110} ry={90} fill="#0a0812" />
        <Txt x={960} y={170} t="IT'S GONE.." size={150} fill="#ff3b3b" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- D: hero frozen in an ice block, sandwich in hand
export const ThumbD: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <NightCity f={f} lights={0} frost={1}>
          <Snow f={f} n={90} size={1.3} seed={9} />
        </NightCity>
        <circle cx={1500} cy={170} r={95} fill="none" stroke="#ff3b3b" strokeWidth={9} strokeDasharray="24 16" />
        <Hero x={760} y={1250} frame={f} scale={2.4} eyes="wide" mouth="o" look={0.6} arms="hold" holding="sandwich" scarf="#3f6fd6" />
        <g>
          <path d="M 330 160 L 1180 120 L 1230 1080 L 290 1080 Z" fill="#bfe6ff" opacity={0.38} />
          <path d="M 330 160 L 1180 120 L 1230 1080 L 290 1080 Z" fill="none" stroke="#eaf8ff" strokeWidth={12} />
          <path d="M 400 220 L 520 200 L 380 560 Z" fill="#fff" opacity={0.35} />
          <path d="M 1100 200 L 1150 600" stroke="#fff" strokeWidth={8} opacity={0.5} />
          <path d="M 700 140 L 760 300 L 690 420 L 790 560" stroke="#eaf8ff" strokeWidth={5} fill="none" opacity={0.6} />
        </g>
        <g transform="translate(1560 560) rotate(-5)">
          <rect x={-300} y={-150} width={600} height={300} rx={40} fill="#0a0812" stroke="#7fd3ff" strokeWidth={10} />
          <text y={65} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill="#7fd3ff" style={{ filter: 'drop-shadow(0 0 22px #7fd3ff)' }}>−73°C</text>
        </g>
        <Txt x={1560} y={880} t="YEAR ONE" size={110} fill="#fff" rot={-5} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- E: phone notification "The Sun has stopped responding"
export const ThumbE: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <Park f={f} dark={1} sun={false} />
        <Hero x={1500} y={1260} frame={f} scale={2.1} eyes="wide" mouth="o" look={-0.8} facing={-1} />
        {/* phone glow + device */}
        <circle cx={760} cy={560} r={620} fill="#7fd3ff" opacity={0.08} />
        <g transform="translate(760 560) rotate(-6)">
          <rect x={-330} y={-470} width={660} height={1000} rx={70} fill="#16151c" />
          <rect x={-300} y={-440} width={600} height={940} rx={50} fill="#0d1a2e" />
          <text y={-300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={120} fill="#fff">12:08</text>
          <rect x={-280} y={-200} width={560} height={300} rx={36} fill="#f4f6fb" />
          <circle cx={-205} cy={-120} r={46} fill="#ffcf4a" />
          <circle cx={-205} cy={-120} r={46} fill="none" stroke="#ff3b3b" strokeWidth={8} strokeDasharray="12 8" />
          <text x={-140} y={-130} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#1a1626">THE SUN</text>
          <text x={-140} y={-88} fontFamily={FONT} fontWeight={600} fontSize={30} fill="#6a6878">8 min ago</text>
          <text x={-250} y={-10} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#1a1626">Has stopped</text>
          <text x={-250} y={50} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#e0342a">responding.</text>
          <rect x={-280} y={140} width={560} height={90} rx={30} fill="#2a2e3a" />
          <text y={198} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#ff6a5a">NO SIGNAL</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- F: a giant light switch turning off the Sun
export const ThumbF: React.FC = () => {
  const f = 40;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <Space f={f} id="tf" tint="#2a1a4a" />
        <BigSun x={1420} y={330} r={170} f={f} gone={0.55} />
        <g transform="translate(1420 760)">
          <Globe x={0} y={0} r={190} frame={f} id="tfg" />
          <path d="M 0 -190 A 190 190 0 0 1 0 190 Z" fill="#03030a" opacity={0.85} />
        </g>
        {/* switch plate */}
        <g transform="translate(560 560) rotate(-4)">
          <rect x={-230} y={-360} width={460} height={720} rx={50} fill="#f2efe6" stroke="#0a0812" strokeWidth={14} />
          <rect x={-110} y={-230} width={220} height={460} rx={30} fill="#d8d3c4" stroke="#0a0812" strokeWidth={10} />
          <rect x={-90} y={0} width={180} height={210} rx={22} fill="#fff" stroke="#0a0812" strokeWidth={10} />
          <text y={-270} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#0a0812">SUN</text>
          <text y={320} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#e0342a">OFF</text>
          <circle cx={0} cy={-330} r={10} fill="#8a8578" />
          <circle cx={0} cy={300 - 50} r={0} fill="#8a8578" />
        </g>
        <Hero x={250} y={1240} frame={f} scale={1.7} arms="point" eyes="wide" mouth="o" look={0.5} />
        <Txt x={1100} y={150} t="CLICK." size={140} fill="#fff" rot={-4} />
      </svg>
    </AbsoluteFill>
  );
};
