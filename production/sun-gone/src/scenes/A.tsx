// s01–s16: hook, borrowed light, darkness at noon
import React from 'react';
import { interpolate } from 'remotion';
import { Hero, Person, Woman, rnd } from '../lib/Person';
import { Bubble } from '../lib/Romance';
import { W, H, FONT, clamp, ease, Badge, BigText, Counter, Globe, Car, Road, Buildings, Ground, StreetLamp, Hud } from '../lib/World';
import { SceneProps, Space, BigSun, Park, NightCity, Stars, StoryClock, Snow, Label, Photon, fmtMS, DarkGlobe, ICELAND, XMark, Check, Thermo } from './env';

// little dog
export const Dog: React.FC<{ x: number; y: number; f: number; s?: number; dir?: 1 | -1; run?: boolean }> = ({ x, y, f, s = 1, dir = 1, run = true }) => {
  const b = run ? Math.abs(Math.sin(f / 3)) * 10 : 0;
  const lg = run ? Math.sin(f / 3) * 14 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={2} rx={60} ry={8} fill="#000" opacity={0.2} />
      <g transform={`translate(0 ${-b})`}>
        {[-34, 30].map((lx, i) => (
          <g key={lx}>
            <line x1={lx} y1={-30} x2={lx + (i ? lg : -lg)} y2={0} stroke="#b5733a" strokeWidth={10} strokeLinecap="round" />
            <line x1={lx + 8} y1={-30} x2={lx + 8 + (i ? -lg : lg)} y2={0} stroke="#9a5f2e" strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
        <ellipse cx={0} cy={-46} rx={52} ry={26} fill="#c98444" />
        <path d={`M -50 -54 Q -80 ${-80 + Math.sin(f / 2) * 12} -70 -90`} stroke="#c98444" strokeWidth={9} fill="none" strokeLinecap="round" />
        <circle cx={52} cy={-74} r={26} fill="#c98444" />
        <ellipse cx={74} cy={-66} rx={16} ry={11} fill="#e8b07a" />
        <circle cx={86} cy={-70} r={5} fill="#1a1626" />
        <circle cx={58} cy={-82} r={4.5} fill="#1a1626" />
        <path d="M 38 -96 Q 30 -70 44 -66" fill="#8a4f22" />
        <path d={`M 72 -56 q 4 ${8 + Math.sin(f / 4) * 3} 10 0`} fill="#ff6a7a" />
      </g>
    </g>
  );
};

const Ball: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r={16} fill="#d8f04a" />
    <path d={`M ${x - 16} ${y} Q ${x} ${y - 10} ${x + 16} ${y}`} stroke="#fff" strokeWidth={2.5} fill="none" />
  </g>
);

// ---------------------------------------------------------------- s01 space: the Sun vanishes
export const Vanish: React.FC<SceneProps> = ({ f, d }) => {
  const t0 = d * 0.72;
  const gone = ease(f, t0, t0 + 10);
  const ring = (f - t0) / 30;
  return (
    <g>
      <Space f={f} id="s01" />
      <BigSun x={760} y={540} r={230} f={f} gone={gone} />
      {ring > 0 && ring < 1 && <circle cx={760} cy={540} r={230 + ring * 1200} fill="none" stroke="#fff3c0" strokeWidth={50 * (1 - ring)} opacity={1 - ring} />}
      {f > t0 && f < t0 + 4 && <rect width={W} height={H} fill="#fff" opacity={0.7} />}
      <circle cx={760} cy={540} r={880} fill="none" stroke="#7fa8ff" strokeWidth={2} strokeDasharray="6 10" opacity={0.4} />
      <Globe x={1640} y={540} r={46} frame={f} id="e01" />
      <Label x={1640} y={630} text="EARTH" f={f} start={8} size={30} color="#bfe3ff" />
      <Badge x={960} y={175} title="TOMORROW" value="12:00 PM" frame={f} start={6} color="#ffb347" />
      {gone > 0.5 && <BigText x={760} y={820} text="GONE." frame={f} start={t0 + 8} size={120} color="#ff5a4a" />}
    </g>
  );
};

// ---------------------------------------------------------------- s02 park: nobody notices, light still arriving
export const ParkCalm: React.FC<SceneProps> = ({ f, d }) => {
  const left = interpolate(f, [0, d], [500, 492], clamp);
  return (
    <Park f={f}>
      <Woman seed={4} x={300 + f * 1.8} y={900} frame={f} walk={1} scale={0.8} arms="hold" holding="coffee" />
      <Hero x={1010} y={880} frame={f} scale={0.95} arms="hold" holding="sandwich" mouth={f > d * 0.5 ? 'smile' : 'grin'} look={-0.3} />
      <Dog x={1500 - ((f * 6) % 900)} y={950} f={f} dir={-1} s={0.8} />
      <Badge x={960} y={175} title="LIGHT STILL ARRIVING" value={fmtMS(left)} frame={f} start={d * 0.45} color="#ffb347" />
    </Park>
  );
};

// ---------------------------------------------------------------- s03 spoiler: air snow + tiny warm island
export const Spoiler: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    {/* left: frozen city with air-snow */}
    <g>
      <NightCity f={f} lights={0} frost={1}>
        <Snow f={f} n={70} label size={1.2} />
        <Hero x={640} y={940} frame={f} scale={0.9} arms="hold" holding="torch" eyes="wide" mouth="o" scarf="#3f6fd6" />
      </NightCity>
    </g>
    {/* right panel: dark globe with glowing island */}
    <g opacity={ease(f, d * 0.52, d * 0.58)}>
      <rect x={960} y={0} width={960} height={H} fill="#05040c" />
      <Stars f={f} n={60} />
      <g transform="translate(1440 560)">
        <DarkGlobe x={0} y={0} r={300} f={f} frost={1} id="spg" />
        <g transform="translate(-30 -190) scale(0.5)">
          <path d={ICELAND} fill="#ff9a3d" opacity={0.85 + 0.15 * Math.sin(f / 5)} />
          <circle r={220} fill="#ff8a3d" opacity={0.18} />
        </g>
      </g>
      <line x1={960} y1={0} x2={960} y2={H} stroke="#fff" strokeWidth={6} />
      <Label x={1440} y={960} text="THE LAST WARM PLACE" f={f} start={d * 0.6} size={46} color="#ffb347" />
    </g>
    <BigText x={480} y={300} text="THE AIR = SNOW" frame={f} start={d * 0.2} size={84} color="#bfe3ff" />
  </g>
);

// ---------------------------------------------------------------- s04 title card + stopwatch starts
export const Title: React.FC<SceneProps> = ({ f, d }) => {
  const sec = Math.max(0, f - d * 0.35) / 30;
  return (
    <g>
      <Space f={f} id="s04" tint="#3a1020" />
      <BigSun x={960} y={420} r={150} f={f} gone={1} />
      <circle cx={960} cy={420} r={110} fill="none" stroke="#ffb347" strokeWidth={8} opacity={0.4} />
      <line x1={960} y1={420} x2={960 + Math.sin(sec * Math.PI * 2 / 6) * 95} y2={420 - Math.cos(sec * Math.PI * 2 / 6) * 95} stroke="#ff5a4a" strokeWidth={8} strokeLinecap="round" />
      <circle cx={960} cy={420} r={12} fill="#ff5a4a" />
      <BigText x={960} y={720} text="WHAT IF THE SUN" frame={f} start={4} size={96} />
      <BigText x={960} y={840} text="DISAPPEARED TOMORROW?" frame={f} start={14} size={96} color="#ffb347" />
      <StoryClock f={f} value={`+0:${String(Math.floor(sec)).padStart(2, '0')}`} />
    </g>
  );
};

// ---------------------------------------------------------------- s05 diagram: 8 min 20 s across 150 million km
export const LightTrip: React.FC<SceneProps> = ({ f, d }) => {
  const p = ease(f, d * 0.1, d * 0.9);
  return (
    <g>
      <Space f={f} id="s05" />
      <BigSun x={220} y={540} r={170} f={f} />
      <Globe x={1700} y={540} r={70} frame={f} id="e05" />
      <line x1={400} y1={540} x2={1620} y2={540} stroke="#ffd36a" strokeWidth={3} strokeDasharray="10 14" opacity={0.5} />
      {[0, 0.33, 0.66].map((o) => <Photon key={o} x1={400} y1={540} x2={1620} y2={540} p={(p + o) % 1} />)}
      <Label x={1010} y={470} text="150,000,000 KM" f={f} start={10} size={56} />
      <Counter x={1010} y={700} title="LIGHT TRAVEL TIME" from={0} to={500} frame={f} start={d * 0.25} dur={d * 0.6} suffix=" SEC" color="#ffb347" />
      <Label x={1010} y={850} text="= 8 MIN 20 SEC" f={f} start={d * 0.75} size={50} color="#ffb347" />
    </g>
  );
};

// ---------------------------------------------------------------- s06 basking in a dead star's glow
export const Basking: React.FC<SceneProps> = ({ f, d }) => (
  <Park f={f}>
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${1560} ${190} L ${900 + i * 60} 900 L ${960 + i * 60} 900 Z`} fill="#fff3b0" opacity={0.06 + 0.03 * Math.sin(f / 10 + i)} />
    ))}
    <Hero x={1010} y={880} frame={f} scale={0.95} arms="hold" holding="sandwich" eyes={f < d * 0.6 ? 'closed' : 'normal'} mouth="smile" look={0.5} />
    <g opacity={ease(f, d * 0.55, d * 0.65)}>
      <rect x={1330} y={300} width={460} height={220} rx={20} fill="#05040c" stroke="#ff5a4a" strokeWidth={4} />
      <circle cx={1440} cy={410} r={60} fill="none" stroke="#ff5a4a" strokeWidth={4} strokeDasharray="12 10" />
      <text x={1640} y={400} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">REAL SUN:</text>
      <text x={1640} y={450} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#ff5a4a">GONE</text>
    </g>
    <StoryClock f={f} value="+1:40" />
  </Park>
);

// ---------------------------------------------------------------- s07 orbit around nothing, last gravity ripples
export const Orbit: React.FC<SceneProps> = ({ f, d }) => {
  const a = f / 70;
  return (
    <g>
      <Space f={f} id="s07" />
      <circle cx={960} cy={560} r={360} fill="none" stroke="#7fa8ff" strokeWidth={3} strokeDasharray="8 12" opacity={0.5} />
      {[0, 1, 2].map((i) => {
        const k = ((f / 60 + i / 3) % 1);
        return <circle key={i} cx={960} cy={560} r={40 + k * 700} fill="none" stroke="#c9a8ff" strokeWidth={6 * (1 - k)} opacity={(1 - k) * 0.6} />;
      })}
      <circle cx={960} cy={560} r={70} fill="none" stroke="#ff5a4a" strokeWidth={4} strokeDasharray="12 10" />
      <text x={960} y={572} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#ff5a4a">NOTHING</text>
      <Globe x={960 + Math.cos(a) * 360} y={560 + Math.sin(a) * 360} r={56} frame={f} id="e07" />
      <BigText x={960} y={1000} text="GRAVITY = SPEED OF LIGHT" frame={f} start={d * 0.15} size={64} color="#c9a8ff" />
      <StoryClock f={f} value="+4:10" />
    </g>
  );
};

// ---------------------------------------------------------------- s08 ordinary moment in the park
export const ParkLife: React.FC<SceneProps> = ({ f, d }) => {
  const bx = 1700 - ((f * 9) % 1400);
  const by = 930 - Math.abs(Math.sin(f / 9)) * 160;
  return (
    <Park f={f}>
      <Woman seed={9} x={520} y={900} frame={f} scale={0.85} arms="cheer" mouth="grin" />
      <Woman seed={2} x={640} y={905} frame={f} scale={0.82} arms="hold" holding="phone" mouth="smile" facing={-1} />
      <Hero x={1010} y={880} frame={f} scale={0.95} arms={f < d * 0.5 ? 'hold' : 'down'} holding={f < d * 0.5 ? 'sandwich' : 'none'} mouth="smile" />
      <Ball x={bx} y={by} />
      <Dog x={bx + 150} y={960} f={f} dir={-1} s={0.85} />
      <Badge x={960} y={175} title="PEOPLE WHO KNOW" value="0" frame={f} start={d * 0.65} color="#ff5a4a" />
      <StoryClock f={f} value="+7:30" />
    </Park>
  );
};

// ---------------------------------------------------------------- s09 the clock ticks to 12:08:20
export const Tick: React.FC<SceneProps> = ({ f, d }) => {
  const s = Math.min(20, 16 + Math.floor((f / d) * 5));
  const beat = Math.exp(-((f % 20) / 4));
  return (
    <g>
      <Park f={f}>
        <Hero x={1010} y={880} frame={f} scale={0.95} eyes="wide" mouth="o" look={0.6} />
      </Park>
      <rect width={W} height={H} fill="#000" opacity={0.35} />
      <g transform={`translate(960 250) scale(${0.8 + beat * 0.03})`}>
        <rect x={-430} y={-130} width={860} height={260} rx={36} fill="#0d0b14" stroke="#ff5a4a" strokeWidth={6} />
        <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill="#ff5a4a" style={{ filter: 'drop-shadow(0 0 20px #ff5a4a)' }}>
          12:08:{String(s).padStart(2, '0')}
        </text>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- s10 CLICK — lights out
export const Click: React.FC<SceneProps> = ({ f, d }) => {
  const t0 = 6;
  const dark = f < t0 ? 0 : 1;
  return (
    <g>
      <Park f={f} dark={dark} sun={f < t0}>
        <Hero x={1010} y={880} frame={f} scale={0.95} eyes="wide" mouth="o" look={0.6} />
      </Park>
      {f >= t0 && <BigText x={960} y={560} text="CLICK." frame={f} start={t0} size={180} />}
      {f >= t0 + 25 && <StoryClock f={f - t0 - 25} value="+8:20" />}
    </g>
  );
};

// ---------------------------------------------------------------- s11 midnight at noon, the Moon dies
export const NoonMidnight: React.FC<SceneProps> = ({ f, d }) => {
  const moon = 1 - ease(f, d * 0.7, d * 0.8);
  return (
    <NightCity f={f} lights={0.55} moon={moon}>
      <Road y={840} h={180} frame={f} speed={2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Woman key={i} seed={i * 5 + 1} x={300 + i * 330} y={830 - (i % 2) * 10} frame={f} scale={0.72} look={0.4} eyes="wide" mouth="o" arms={i === 2 ? 'point' : 'down'} />
      ))}
      <Hero x={1060} y={880} frame={f} scale={0.82} eyes="wide" mouth="o" look={0.7} />
      <Badge x={960} y={175} title="LOCAL TIME" value="12:08 PM" frame={f} start={4} color="#ffb347" />
      {moon < 0.5 && <Label x={1500} y={330} text="MOON: DARK" f={f} start={d * 0.78} size={40} color="#ff5a4a" />}
    </NightCity>
  );
};

// ---------------------------------------------------------------- s12 "It's just an eclipse!"
export const EclipseGirl: React.FC<SceneProps> = ({ f, d }) => (
  <NightCity f={f} lights={0.5}>
    <StreetLamp x={700} y={900} on />
    <Woman seed={6} x={960} y={930} frame={f} scale={1.05} eyes="wide" talk arms="up" look={0.3} />
    <Woman seed={11} x={1350} y={940} frame={f} scale={0.95} eyes="wide" mouth="o" arms="hold" holding="phone" facing={-1} />
    <Bubble f={f} start={2} x={960} y={360} tx={960} ty={560} text="It's an eclipse, right? It's just an eclipse!" kind="speech" w={700} size={46} cps={1.4} />
  </NightCity>
);

// ---------------------------------------------------------------- s13 eclipse 7.5 min vs forever
export const Forever: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Space f={f} id="s13" />
    <g transform="translate(520 470)">
      <circle r={170} fill="#ffcf6a" opacity={0.3} />
      <circle r={130} fill="#ffcf6a" />
      <circle r={128} fill="#0a0912" transform={`translate(${interpolate(f, [0, d * 0.4], [-260, 0], clamp)} 0)`} />
      <text y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">LONGEST ECLIPSE</text>
      <text y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#ffb347">~7.5 MIN</text>
    </g>
    <g transform="translate(1400 470)" opacity={ease(f, d * 0.45, d * 0.55)}>
      <circle r={130} fill="none" stroke="#ff5a4a" strokeWidth={5} strokeDasharray="14 12" transform={`rotate(${f})`} />
      <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill="#ff5a4a">∞</text>
      <text y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">THIS ONE</text>
      <text y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#ff5a4a">FOREVER</text>
    </g>
    <StoryClock f={f} value="+9:00" />
  </g>
);

// ---------------------------------------------------------------- s14 Jupiter: the ghost of the Sun
export const Jupiter: React.FC<SceneProps> = ({ f, d }) => {
  const jx = 1300, jy = 260;
  return (
    <NightCity f={f} lights={0.45}>
      <circle cx={jx} cy={jy} r={60 + 8 * Math.sin(f / 8)} fill="#ffe2a8" opacity={0.12} />
      <circle cx={jx} cy={jy} r={22} fill="#ffe2a8" opacity={0.35} />
      <circle cx={jx} cy={jy} r={9} fill="#fff6dc" />
      <g opacity={ease(f, d * 0.3, d * 0.4)}>
        <line x1={jx - 30} y1={jy + 30} x2={jx - 120} y2={jy + 110} stroke="#ffe2a8" strokeWidth={3} />
        <text x={jx - 130} y={jy + 150} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#ffe2a8" stroke="#0d0b14" strokeWidth={6} paintOrder="stroke">JUPITER</text>
      </g>
      {/* inset: real Jupiter with bands */}
      <g transform="translate(400 330)" opacity={ease(f, d * 0.45, d * 0.55)}>
        <circle r={150} fill="#d9a878" />
        {[-90, -45, 0, 40, 85].map((y, i) => <rect key={i} x={-150} y={y - 12} width={300} height={22 + (i % 2) * 10} fill={i % 2 ? '#b8784a' : '#efd2a8'} opacity={0.8} clipPath="url(#jclip)" />)}
        <defs><clipPath id="jclip"><circle r={150} /></clipPath></defs>
        <ellipse cx={50} cy={50} rx={34} ry={18} fill="#c45a3a" />
        <circle r={150} fill="url(#headG)" opacity={0.4} />
      </g>
      <Hero x={960} y={940} frame={f} scale={0.95} arms="point" look={0.8} mouth="o" eyes="wide" />
      <Badge x={960} y={175} title="STILL SHINING FOR" value="1 HOUR+" frame={f} start={d * 0.55} color="#ffe2a8" />
    </NightCity>
  );
};

// ---------------------------------------------------------------- s15 street chaos, network collapse
export const Chaos: React.FC<SceneProps> = ({ f, d }) => {
  const brake = (x0: number, v: number, stopAt: number) => x0 + v * Math.min(f, stopAt) + v * Math.max(0, f - stopAt) * 0.0;
  return (
    <NightCity f={f} lights={0.5}>
      <Road y={820} h={200} frame={f} speed={0} />
      <Car x={brake(-200, 14, 50)} y={900} color="#d9a441" />
      <Car x={brake(-500, 16, 50)} y={900} color="#4fa3a5" />
      <Car x={brake(2100, -14, 56)} y={990} color="#c95f7d" dir={-1} truck />
      {[[540, 900], [870, 990]].map(([x, y], i) => f > 50 + i * 6 && (
        <g key={i}>
          <circle cx={x} cy={y - 60} r={60} fill="#ff3b3b" opacity={0.25 + 0.15 * Math.sin(f / 2)} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Woman seed={i * 3 + 2} x={200 + i * 470} y={800} frame={f} scale={0.66} arms="hold" holding="phone" eyes="wide" mouth="o" run={i % 2 === 0} />
          <g transform={`translate(${200 + i * 470} 560)`} opacity={f > d * 0.55 ? 1 : 0}>
            <rect x={-60} y={-36} width={120} height={50} rx={10} fill="#0d0b14" stroke="#ff3b3b" strokeWidth={3} />
            <text y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#ff3b3b">NO SIGNAL</text>
          </g>
        </g>
      ))}
      <Counter x={960} y={175} title="PHONES DIALING" from={0} to={4000000000} frame={f} start={d * 0.3} dur={d * 0.35} color="#ff5a4a" />
    </NightCity>
  );
};

// ---------------------------------------------------------------- s16 the grid stays on, solar panels die
export const Grid: React.FC<SceneProps> = ({ f, d }) => {
  const icons = ['GAS', 'COAL', 'NUCLEAR', 'DAMS'];
  return (
    <NightCity f={f} lights={0.8}>
      {/* solar field */}
      <g transform="translate(0 860)">
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i} transform={`translate(${120 + i * 230} 0) skewX(-20)`}>
            <rect x={-80} y={-60} width={170} height={70} fill={f > d * 0.75 ? '#1a1d2a' : '#2f5fa8'} stroke="#8aa0c8" strokeWidth={3} />
            <line x1={5} y1={-60} x2={5} y2={10} stroke="#8aa0c8" strokeWidth={2} />
          </g>
        ))}
      </g>
      <XMark x={960} y={830} s={1.4} f={f} start={d * 0.78} />
      {icons.map((t, i) => (
        <g key={t} transform={`translate(${420 + i * 360} 420)`} opacity={ease(f, d * 0.3 + i * 8, d * 0.3 + i * 8 + 8)}>
          <rect x={-150} y={-60} width={300} height={120} rx={20} fill="#0d0b14" stroke="#5fe08a" strokeWidth={4} />
          <text y={16} x={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff">{t}</text>
          <Check x={100} y={0} s={0.7} f={f} start={d * 0.3 + i * 8 + 4} />
        </g>
      ))}
      <Label x={960} y={700} text="SOLAR PANELS" f={f} start={d * 0.7} size={50} color="#ff5a4a" />
      <Badge x={960} y={175} title="POWER GRID" value="STILL ON" frame={f} start={6} color="#5fe08a" />
    </NightCity>
  );
};

void Person; void rnd; void Buildings; void Ground; void Hud; void Thermo;
