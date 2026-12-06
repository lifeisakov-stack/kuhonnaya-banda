// s31–s43: Iceland, year one, far future, ending
import React from 'react';
import { interpolate } from 'remotion';
import { Hero, Woman, Person, rnd } from '../lib/Person';
import { W, H, FONT, clamp, ease, Badge, BigText, Counter, Globe, Plane, Door, Room } from '../lib/World';
import { SceneProps, Space, BigSun, Park, Stars, StoryClock, Snow, Label, DarkGlobe, Thermo, Steam, Greenhouse, Mountains, XMark } from './env';

// ---------------------------------------------------------------- s31 flight with no aurora
export const NightFlight: React.FC<SceneProps> = ({ f, d }) => {
  const aur = 1 - ease(f, d * 0.55, d * 0.75);
  return (
    <g>
      <rect width={W} height={H} fill="#04040a" />
      <Stars f={f} n={220} drift={1.5} />
      <g opacity={aur * 0.8}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M -100 ${300 + i * 50} Q 400 ${200 + Math.sin(f / 20 + i) * 60} 900 ${320 + i * 40} T 2000 ${260 + i * 50}`} stroke={i % 2 ? '#5fe0a8' : '#7fffd0'} strokeWidth={60 - i * 15} fill="none" opacity={0.25} />
        ))}
      </g>
      {aur < 0.6 && <XMark x={960} y={300} s={1.5} f={f} start={d * 0.65} />}
      {aur < 0.6 && <Label x={960} y={440} text="NO NORTHERN LIGHTS" f={f} start={d * 0.68} size={52} color="#ff5a4a" />}
      <Mountains y={1080} color="#0c0d18" seed={3} />
      <Plane x={960 + Math.sin(f / 40) * 60} y={700 + Math.sin(f / 17) * 20} s={1.2} rot={-4 + Math.sin(f / 25) * 3} />
      <StoryClock f={f} title="TIME" value="DAY 10" />
    </g>
  );
};

// ---------------------------------------------------------------- s32 Iceland town of steam and glowing greenhouses
export const IcelandTown: React.FC<SceneProps> = ({ f, d }) => {
  const land = ease(f, 0, d * 0.6);
  return (
    <g>
      <rect width={W} height={H} fill="#05050d" />
      <Stars f={f} n={160} maxY={500} />
      <Mountains y={720} color="#151826" seed={8} />
      <path d="M 1500 720 L 1640 470 L 1700 470 L 1840 720 Z" fill="#241a1e" />
      <ellipse cx={1670} cy={470} rx={40} ry={12} fill="#ff6a2a" opacity={0.8 + 0.2 * Math.sin(f / 4)} />
      <circle cx={1670} cy={470} r={120} fill="#ff6a2a" opacity={0.12} />
      <rect x={0} y={720} width={W} height={360} fill="#dfe8f4" />
      <rect x={0} y={720} width={W} height={360} fill="#1a2030" opacity={0.55} />
      {[[300, 840], [640, 880], [1000, 850], [1340, 900]].map(([x, y], i) => <Greenhouse key={i} x={x} y={y} f={f} w={250 + i * 10} glow={i % 2 ? '#ff6ad5' : '#ffb347'} />)}
      {[[200, 780], [860, 760], [1200, 790], [1560, 770]].map(([x, y], i) => <Steam key={i} x={x} y={y} f={f} s={0.9} seed={i} />)}
      {[[120, 1000], [500, 1010], [820, 1000], [1180, 1020], [1520, 1000]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-60} y={-80} width={120} height={80} fill="#c94a3a" />
          <path d="M -70 -80 L 0 -130 L 70 -80 Z" fill="#eaf4ff" />
          <rect x={-20} y={-60} width={40} height={30} fill="#ffcf6a" />
        </g>
      ))}
      <Plane x={1500 - land * 700} y={200 + land * 260} s={0.7} rot={8} />
      <Badge x={960} y={175} title="ICELAND" value="STILL WARM" frame={f} start={d * 0.4} color="#ffb347" />
    </g>
  );
};

// ---------------------------------------------------------------- s33 inside the greenhouse
export const InGreenhouse: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#2a1438" />
    {Array.from({ length: 6 }).map((_, i) => (
      <g key={i}>
        <rect x={150 + i * 300} y={90} width={200} height={26} rx={8} fill="#2a2234" />
        <path d={`M ${160 + i * 300} 116 L ${100 + i * 300} 700 L ${400 + i * 300} 700 L ${340 + i * 300} 116 Z`} fill="#ff6ad5" opacity={0.08 + 0.02 * Math.sin(f / 9 + i)} />
        <rect x={160 + i * 300} y={112} width={180} height={8} rx={4} fill="#ff8ae0" />
      </g>
    ))}
    <rect x={0} y={820} width={W} height={260} fill="#3a2418" />
    {/* tomato vines */}
    {Array.from({ length: 6 }).map((_, i) => (
      <g key={i} transform={`translate(${170 + i * 160} 820)`}>
        <path d={`M 0 0 Q ${-20 + Math.sin(f / 30 + i) * 6} -150 0 -320`} stroke="#3f8a3a" strokeWidth={8} fill="none" />
        {[-80, -160, -240].map((y, j) => <ellipse key={j} cx={j % 2 ? 30 : -30} cy={y} rx={34} ry={16} fill="#4f9a4a" transform={`rotate(${j % 2 ? 30 : -30} ${j % 2 ? 30 : -30} ${y})`} />)}
        {[-110, -200].map((y, j) => <circle key={j} cx={j ? -18 : 18} cy={y} r={16} fill="#e0342a" />)}
      </g>
    ))}
    {/* banana plant */}
    <g transform="translate(1560 820)">
      <rect x={-18} y={-300} width={36} height={300} fill="#6a8a3a" />
      {[-40, 10, 60, 120, 170].map((a, i) => <ellipse key={i} cx={0} cy={-300} rx={160} ry={34} fill="#5fae4a" transform={`rotate(${a + Math.sin(f / 30 + i) * 4} 0 -300) translate(120 0)`} />)}
      <g transform="translate(-30 -240)">
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${i * 12} 0 q -20 40 10 70`} stroke="#ffd84a" strokeWidth={14} fill="none" strokeLinecap="round" />)}
      </g>
    </g>
    <Hero x={1180} y={980} frame={f} scale={1.05} arms="hold" holding="tomato" mouth="grin" eyes="normal" />
    <Label x={1560} y={460} text="BANANAS" f={f} start={d * 0.3} size={40} color="#ffd84a" />
    <Badge x={960} y={175} title="THE ONLY SUNLIGHT LEFT" value="LAMPS" frame={f} start={d * 0.55} color="#ff6ad5" />
  </g>
);

// ---------------------------------------------------------------- s34 one year: frozen wasteland
export const YearOne: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#03030a" />
    <Stars f={f} n={200} maxY={600} />
    <Mountains y={720} color="#8a9ab0" seed={14} />
    <rect x={0} y={700} width={W} height={380} fill="#c8d8ea" />
    {Array.from({ length: 7 }).map((_, i) => (
      <g key={i} transform={`translate(${100 + i * 290} ${760 + (i % 2) * 40})`}>
        <rect x={-50} y={-160} width={100} height={160} fill="#6a7a8a" />
        <rect x={-50} y={-170} width={100} height={20} fill="#eef4ff" />
        {[0, 1, 2].map((r) => <rect key={r} x={-30} y={-140 + r * 45} width={60} height={22} fill="#24303c" />)}
      </g>
    ))}
    <Snow f={f} n={30} size={0.5} speed={0.3} />
    <BigText x={960} y={540} text="1 YEAR LATER" frame={f} start={6} size={110} color="#bfe3ff" />
    <Thermo f={f} from={-30} to={-73} start={10} dur={d * 0.7} />
    <StoryClock f={f} title="TIME" value="YEAR 1" />
  </g>
);

// ---------------------------------------------------------------- s35 ocean frozen on top, liquid below
export const OceanCut: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={360} fill="#04040a" />
    <Stars f={f} n={60} maxY={300} />
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1f5f9a" />
        <stop offset="1" stopColor="#061830" />
      </linearGradient>
    </defs>
    <rect x={0} y={420} width={W} height={660} fill="url(#sea)" />
    <rect x={0} y={300} width={W} height={130} fill="#dff0ff" />
    <rect x={0} y={300} width={W} height={20} fill="#fff" />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${i * 170} 330 l 40 60 l 30 -40`} stroke="#9fc8e8" strokeWidth={3} fill="none" opacity={0.6} />)}
    {Array.from({ length: 7 }).map((_, i) => {
      const x = ((i * 300 + f * (1.5 + rnd(i))) % (W + 200)) - 100;
      const y = 560 + rnd(i + 3) * 400;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse rx={36} ry={16} fill="#9fd8e8" />
          <path d="M -34 0 L -60 -16 L -60 16 Z" fill="#9fd8e8" />
          <circle cx={20} cy={-4} r={4} fill="#06101a" />
        </g>
      );
    })}
    <Label x={960} y={385} text="ICE = BLANKET" f={f} start={d * 0.3} size={50} color="#3f6fd6" />
    <Label x={960} y={760} text="LIQUID WATER" f={f} start={d * 0.6} size={60} color="#9fe6ff" />
    <Thermo f={f} from={-73} to={-73} dur={d} />
    <StoryClock f={f} title="TIME" value="YEAR 1" />
  </g>
);

// ---------------------------------------------------------------- s36 hydrothermal vents and tube worms
export const Vents: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#020814" />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={(rnd(i + 4) * H - f * 0.5 + H) % H} r={2} fill="#9fe6ff" opacity={0.3} />)}
    <path d="M 0 900 Q 400 820 800 880 T 1920 860 L 1920 1080 L 0 1080 Z" fill="#1a1418" />
    {[[700, 900, 1], [1250, 880, 0.8]].map(([x, y, s], i) => (
      <g key={i}>
        <path d={`M ${x - 60 * s} ${y} L ${x - 25 * s} ${y - 300 * s} L ${x + 25 * s} ${y - 300 * s} L ${x + 60 * s} ${y} Z`} fill="#2a2024" />
        <ellipse cx={x} cy={y - 300 * s} rx={25 * s} ry={8 * s} fill="#ff6a2a" opacity={0.7} />
        <Steam x={x} y={y - 300 * s} f={f} s={0.9 * s} seed={i + 3} color="#1a1a22" />
      </g>
    ))}
    {Array.from({ length: 26 }).map((_, i) => {
      const x = 380 + i * 48 + rnd(i) * 20;
      const h = 80 + rnd(i + 2) * 110;
      const sw = Math.sin(f / 15 + i) * 10;
      return (
        <g key={i}>
          <path d={`M ${x} 905 Q ${x + sw * 0.5} ${905 - h / 2} ${x + sw} ${905 - h}`} stroke="#e8e0d8" strokeWidth={12} fill="none" strokeLinecap="round" />
          <circle cx={x + sw} cy={905 - h} r={11} fill="#ff3b5a" />
        </g>
      );
    })}
    <Label x={1500} y={600} text="TUBE WORMS" f={f} start={d * 0.35} size={48} color="#ff7a8a" />
    <Badge x={960} y={175} title="SUN NEEDED" value="NEVER" frame={f} start={d * 0.6} color="#5fe08a" />
  </g>
);

// ---------------------------------------------------------------- s37 domes and tunnels
export const Domes: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#03030a" />
    <Stars f={f} n={160} maxY={500} />
    <rect x={0} y={760} width={W} height={320} fill="#b8c8da" />
    {[[520, 760, 380], [1380, 760, 320]].map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r * 1.1} fill="#ffb347" opacity={0.08} />
        <path d={`M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`} fill="#ffdca0" opacity={0.25} />
        {Array.from({ length: 5 }).map((_, j) => <rect key={j} x={x - r * 0.75 + j * r * 0.35} y={y - r * 0.55} width={r * 0.18} height={10} rx={5} fill="#ff8ae0" />)}
        {Array.from({ length: 5 }).map((_, j) => <rect key={`f${j}`} x={x - r * 0.8 + j * r * 0.35} y={y - 40} width={r * 0.25} height={30} rx={6} fill="#4f9a4a" />)}
        <path d={`M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y}`} fill="none" stroke="#eaf4ff" strokeWidth={6} />
        {[-0.5, 0, 0.5].map((k) => <path key={k} d={`M ${x + k * r} ${y} Q ${x + k * r * 0.8} ${y - r * 0.9} ${x} ${y - r}`} stroke="#eaf4ff" strokeWidth={3} fill="none" opacity={0.5} />)}
      </g>
    ))}
    <rect x={900} y={720} width={180} height={50} rx={25} fill="#6a7a8a" />
    <Hero x={470} y={740} frame={f} scale={0.6} walk={1} arms="hold" holding="tomato" mouth="smile" />
    <Woman seed={8} x={600} y={740} frame={f} scale={0.58} arms="wave" mouth="smile" />
    <Person x={1380} y={740} frame={f} scale={0.55} shirt="#8a6a4a" arms="hold" holding="clipboard" />
    <Badge x={960} y={175} title="HUMANS" value="SURVIVE" frame={f} start={d * 0.4} color="#5fe08a" />
  </g>
);

// ---------------------------------------------------------------- s38 the air falls as snow
export const AirSnow: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#020206" />
    <Stars f={f} n={240} maxY={800} />
    <rect x={0} y={800} width={W} height={280} fill="#cfe6ff" />
    {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={i * 260 + 60} cy={810} rx={180} ry={30} fill="#e8f4ff" />)}
    {/* dome window with hero inside */}
    <g transform="translate(560 800)">
      <path d="M -300 0 A 300 300 0 0 1 300 0 Z" fill="#ffdca0" opacity={0.3} />
      <path d="M -300 0 A 300 300 0 0 1 300 0" fill="none" stroke="#eaf4ff" strokeWidth={6} />
    </g>
    <Hero x={560} y={790} frame={f} scale={0.9} look={0.8} eyes="wide" mouth="o" arms="up" />
    <Snow f={f} n={90} label size={1.4} speed={0.8} />
    <BigText x={1300} y={420} text="THE AIR IS SNOWING" frame={f} start={d * 0.45} size={86} color="#bfe3ff" />
    <Thermo f={f} from={-200} to={-210} dur={d} />
    <StoryClock f={f} title="TIME" value="FAR FUTURE" color="#9fe6ff" />
  </g>
);

// ---------------------------------------------------------------- s39 rogue planet among billions
export const Rogue: React.FC<SceneProps> = ({ f, d }) => {
  const others = ease(f, d * 0.55, d * 0.85);
  return (
    <g>
      <Space f={f} id="s39" drift={2} tint="#10203a" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = rnd(i + 30) * W, y = 150 + rnd(i + 40) * 800, r = 10 + rnd(i + 2) * 30;
        return <circle key={i} cx={(x - f * 0.6 * (1 + rnd(i)) + W * 2) % W} cy={y} r={r} fill={['#5a6a8a', '#8a7a9a', '#4a5a6a'][i % 3]} opacity={others * 0.7} />;
      })}
      <DarkGlobe x={960 + Math.sin(f / 60) * 30} y={560} r={260} f={f} frost={1} id="rg" />
      <BigText x={960} y={960} text="ROGUE PLANET" frame={f} start={d * 0.15} size={96} color="#bfe3ff" />
      {others > 0.3 && <Badge x={960} y={175} title="ROGUE PLANETS IN OUR GALAXY" value="BILLIONS?" frame={f} start={d * 0.6} color="#c9a8ff" />}
    </g>
  );
};

// ---------------------------------------------------------------- s40 42,000 years to the nearest star
export const NearestStar: React.FC<SceneProps> = ({ f, d }) => {
  const p = ease(f, d * 0.1, d * 0.85);
  return (
    <g>
      <Space f={f} id="s40" />
      <line x1={240} y1={560} x2={1680} y2={560} stroke="#fff" strokeWidth={3} strokeDasharray="10 14" opacity={0.4} />
      <circle cx={1680} cy={560} r={60} fill="#ffd0a0" opacity={0.25} />
      <circle cx={1680} cy={560} r={22} fill="#fff1d8" />
      <Label x={1680} y={680} text="NEAREST STAR" f={f} start={6} size={36} color="#ffd0a0" />
      <DarkGlobe x={240 + p * 300} y={560} r={40} f={f} frost={1} id="ns" />
      <Counter x={960} y={330} title="TRAVEL TIME" from={0} to={42000} frame={f} start={d * 0.15} dur={d * 0.65} suffix=" YEARS" color="#c9a8ff" />
    </g>
  );
};

// ---------------------------------------------------------------- s41 relax: the real Sun has 5 billion years
export const SunBack: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Space f={f} id="s41" tint="#3a2a10" />
    <BigSun x={960} y={520} r={260 * ease(f, 0, 20)} f={f} />
    <Counter x={960} y={940} title="FUEL LEFT" from={0} to={5000000000} frame={f} start={10} dur={d * 0.6} suffix=" YRS" color="#ffb347" />
  </g>
);

// ---------------------------------------------------------------- s42 tomorrow morning, stepping outside
export const StepOut: React.FC<SceneProps> = ({ f, d }) => {
  const open = ease(f, d * 0.1, d * 0.4);
  return (
    <g>
      <Room wall="#5a6a8a" floor="#6b4a3a" />
      <g>
        <rect x={760} y={330} width={400} height={630} fill="#fff4c8" opacity={open} />
        {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${780 + i * 80} 330 L ${600 + i * 160} 1080 L ${680 + i * 160} 1080 L ${840 + i * 80} 330 Z`} fill="#fff4c8" opacity={open * 0.12} />)}
      </g>
      <g transform={`translate(760 0)`}>
        <rect x={0} y={330} width={400 * (1 - open * 0.85)} height={630} fill="#5a3b2c" />
        <circle cx={360 * (1 - open * 0.85)} cy={650} r={10} fill="#d9b34a" opacity={1 - open} />
      </g>
      <Hero x={960} y={980} frame={f} scale={1} walk={f > d * 0.4 ? 0.8 : 0} arms="down" eyes={f > d * 0.5 ? 'closed' : 'normal'} mouth="smile" />
      <Badge x={960} y={175} title="TOMORROW" value="7:30 AM" frame={f} start={6} color="#ffb347" />
    </g>
  );
};

// ---------------------------------------------------------------- s43 the light is already 8 minutes old + end card
export const Ending: React.FC<SceneProps> = ({ f, d }) => {
  const card = ease(f, d * 0.72, d * 0.8);
  return (
    <g>
      <Park f={f}>
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M 1560 190 L ${900 + i * 60} 900 L ${960 + i * 60} 900 Z`} fill="#fff3b0" opacity={0.07 + 0.03 * Math.sin(f / 10 + i)} />
        ))}
        <Hero x={1010} y={900} frame={f} scale={1} eyes="closed" mouth="smile" look={0.5} />
      </Park>
      <BigText x={960} y={330} text="THIS LIGHT IS 8 MIN OLD" frame={f} start={d * 0.12} size={78} color="#ffb347" />
      {card > 0 && (
        <g opacity={card}>
          <rect width={W} height={H} fill="#0a0812" opacity={0.85} />
          <text x={960} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff" letterSpacing={6}>WAKE UP TOMORROW</text>
          <text x={960} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill="#ffb347">…and the world has changed.</text>
          <g transform="translate(960 700)">
            <rect x={-200} y={-50} width={400} height={100} rx={18} fill="#e0342a" />
            <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">SUBSCRIBE</text>
          </g>
        </g>
      )}
    </g>
  );
};

void interpolate; void clamp; void Globe; void Door; void BigSun;
