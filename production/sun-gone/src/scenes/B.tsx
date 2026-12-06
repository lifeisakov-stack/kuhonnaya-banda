// s17–s30: into the dark, first week, the run north
import React from 'react';
import { interpolate } from 'remotion';
import { Hero, Woman, Person, rnd } from '../lib/Person';
import { Bubble } from '../lib/Romance';
import { W, H, FONT, clamp, ease, Badge, BigText, Counter, Globe, Car, Road, Plane, StreetLamp, Buildings, Ground } from '../lib/World';
import { SceneProps, Space, BigSun, NightCity, Stars, StoryClock, Snow, Label, DarkGlobe, ICELAND, Thermo, Steam, Mountains } from './env';

// ---------------------------------------------------------------- s17 Earth leaves orbit in a straight line
export const Slingshot: React.FC<SceneProps> = ({ f, d }) => {
  const a0 = -Math.PI / 2;
  const R = 380;
  const sx = 700 + Math.cos(a0) * R, sy = 600 + Math.sin(a0) * R; // release point (top of orbit)
  const p = ease(f, d * 0.15, d * 0.95);
  const ex = sx + p * 1400, ey = sy;
  return (
    <g>
      <Space f={f} id="s17" drift={p * 4} />
      <circle cx={700} cy={600} r={R} fill="none" stroke="#7fa8ff" strokeWidth={3} strokeDasharray="8 12" opacity={0.35} />
      <circle cx={700} cy={600} r={60} fill="none" stroke="#ff5a4a" strokeWidth={4} strokeDasharray="12 10" />
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="#7fd3ff" strokeWidth={8} opacity={0.35} />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={ex - 60 - i * 40} y1={ey - 30 + i * 8} x2={ex - 200 - i * 40} y2={ey - 30 + i * 8} stroke="#fff" strokeWidth={2} opacity={p > 0.05 ? 0.3 : 0} />)}
      <Globe x={ex} y={ey} r={60} frame={f} id="e17" />
      <Counter x={1400} y={330} title="EARTH'S SPEED" from={0} to={107000} frame={f} start={d * 0.2} dur={d * 0.5} suffix=" KM/H" color="#7fd3ff" />
      <BigText x={960} y={900} text="INTO THE DARK" frame={f} start={d * 0.75} size={70} />
      <StoryClock f={f} value="+8:21" />
    </g>
  );
};

// ---------------------------------------------------------------- s18 the Moon on a leash
export const MoonLeash: React.FC<SceneProps> = ({ f, d }) => {
  const ex = 960 + Math.sin(f / 50) * 40, ey = 540;
  const a = f / 40;
  const mx = ex + Math.cos(a) * 340, my = ey + Math.sin(a) * 140;
  return (
    <g>
      <Space f={f} id="s18" drift={3} />
      <path d={`M ${ex} ${ey} Q ${(ex + mx) / 2} ${(ey + my) / 2 + 60} ${mx} ${my}`} stroke="#ff8a3d" strokeWidth={6} fill="none" strokeDasharray="4 10" strokeLinecap="round" />
      <Globe x={ex} y={ey} r={150} frame={f} id="e18" />
      <g>
        <circle cx={mx} cy={my} r={50} fill="#9a9aa8" />
        <circle cx={mx - 14} cy={my - 10} r={10} fill="#7a7a88" />
        <circle cx={mx + 16} cy={my + 14} r={8} fill="#7a7a88" />
        <circle cx={mx} cy={my} r={50} fill="url(#headG)" opacity={0.5} />
      </g>
      <Label x={mx} y={my - 70} text="MOON" f={f} start={8} size={34} color="#cfcfe0" />
      <Badge x={960} y={900} title="THE MOON" value="STAYS WITH US" frame={f} start={d * 0.4} color="#ff8a3d" />
    </g>
  );
};

// ---------------------------------------------------------------- s19 the cold begins, warm ground
export const ColdBegins: React.FC<SceneProps> = ({ f, d }) => (
  <NightCity f={f} lights={0.4}>
    {Array.from({ length: 10 }).map((_, i) => {
      const x = 100 + i * 190;
      return <path key={i} d={`M ${x} 1000 q 20 -40 0 -80 q -20 -40 0 -80`} stroke="#ff9a5a" strokeWidth={4} fill="none" opacity={0.25 + 0.2 * Math.sin(f / 8 + i)} transform={`translate(0 ${-((f * 0.8 + i * 20) % 60)})`} />;
    })}
    <rect x={0} y={760} width={W} height={320} fill="#ff6a2a" opacity={0.12 * (1 - f / d)} />
    <Hero x={960} y={930} frame={f} scale={1.05} arms="hips" eyes="normal" mouth="flat" look={-0.4} />
    <Thermo f={f} from={15} to={6} dur={d} />
    <StoryClock f={f} value="+6 HRS" />
  </NightCity>
);

// ---------------------------------------------------------------- s20 one week: colder than your freezer
export const Week: React.FC<SceneProps> = ({ f, d }) => {
  const frost = ease(f, 0, d * 0.6);
  return (
    <NightCity f={f} lights={0.25} frost={frost}>
      <Snow f={f} n={40} size={0.6} speed={0.5} />
      <Hero x={700} y={930} frame={f} scale={1} arms="hold" holding="torch" scarf="#3f6fd6" eyes="wide" mouth="sad" />
      {/* freezer comparison */}
      <g transform="translate(1420 900)" opacity={ease(f, d * 0.5, d * 0.6)}>
        <rect x={-130} y={-380} width={260} height={380} rx={20} fill="#e8eef4" stroke="#9fb4c8" strokeWidth={5} />
        <line x1={-130} y1={-250} x2={130} y2={-250} stroke="#9fb4c8" strokeWidth={5} />
        <rect x={90} y={-340} width={14} height={60} rx={7} fill="#9fb4c8" />
        <text y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#3f6fd6">FREEZER</text>
        <text y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#3f6fd6">−18°C</text>
      </g>
      <Thermo f={f} from={6} to={-20} dur={d * 0.7} />
      <StoryClock f={f} title="TIME" value="DAY 7" />
    </NightCity>
  );
};

// ---------------------------------------------------------------- s21 plants die
export const Crops: React.FC<SceneProps> = ({ f, d }) => {
  const wilt = ease(f, d * 0.1, d * 0.85);
  const col = (k: number) => {
    const g = [79, 154, 74], b = [122, 98, 60];
    return `rgb(${g.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
  };
  return (
    <g>
      <rect width={W} height={H} fill="#07070f" />
      <Stars f={f} n={120} maxY={500} />
      <Ground y={620} color="#1f1a16" />
      {Array.from({ length: 5 }).map((_, r) => (
        <g key={r}>
          {Array.from({ length: 14 }).map((_, i) => {
            const x = 60 + i * 140 + (r % 2) * 60, y = 680 + r * 90, s = 0.7 + r * 0.15;
            const bend = wilt * (40 + rnd(i + r * 20) * 40);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d={`M 0 0 Q 0 -60 ${bend * 0.6} ${-110 + bend * 0.8}`} stroke={col(wilt)} strokeWidth={8} fill="none" strokeLinecap="round" />
                <ellipse cx={bend * 0.6 + 10} cy={-110 + bend * 0.8} rx={14} ry={30} fill={wilt > 0.6 ? '#9a7a3a' : '#e8c24a'} transform={`rotate(${30 + bend} ${bend * 0.6 + 10} ${-110 + bend * 0.8})`} />
                <path d={`M 0 -40 q ${-30 + bend * 0.2} ${-10 + bend * 0.3} ${-40 + bend * 0.3} ${10 + bend * 0.5}`} stroke={col(wilt)} strokeWidth={6} fill="none" />
              </g>
            );
          })}
        </g>
      ))}
      <Person x={1600} y={640} frame={f} scale={0.7} shirt="#8a6a4a" cap="#3a6a3a" arms="hold" holding="torch" facing={-1} eyes="wide" mouth="sad" />
      <Badge x={960} y={175} title="PHOTOSYNTHESIS" value="OFFLINE" frame={f} start={6} color="#ff5a4a" />
      <StoryClock f={f} title="TIME" value="DAY 3" />
    </g>
  );
};

// ---------------------------------------------------------------- s22/s23 empty supermarket + last can
const Store: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => {
  const flick = f % 41 < 3 ? 0.35 : 0;
  return (
    <g>
      <rect width={W} height={H} fill="#3a4448" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${160 + i * 580} 0)`}>
          <rect x={0} y={230} width={480} height={580} fill="#bdb6a6" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x={0} y={360 + r * 130} width={480} height={14} fill="#7a7262" />
              {rnd(i * 10 + r) > 0.78 && <rect x={40 + rnd(r + i) * 320} y={318 + r * 130} width={34} height={42} fill="#e0342a" />}
            </g>
          ))}
        </g>
      ))}
      <Ground y={810} color="#6a7070" />
      {[300, 960, 1620].map((x) => <rect key={x} x={x - 120} y={60} width={240} height={14} rx={7} fill="#f4f4e8" opacity={0.9 - flick} />)}
      {children}
      <rect width={W} height={H} fill="#000" opacity={0.25 + flick} />
    </g>
  );
};

export const EmptyStore: React.FC<SceneProps> = ({ f, d }) => (
  <Store f={f}>
    {[0, 1, 2].map((i) => (
      <Woman key={i} seed={i * 4 + 3} x={((i * 700 + f * (8 + i * 2)) % 2300) - 200} y={960 + i * 25} frame={f} run scale={0.85 + i * 0.05} eyes="wide" mouth="o" arms="run" />
    ))}
    <Counter x={960} y={175} title="SHELVES EMPTY IN" from={0} to={72} frame={f} start={6} dur={d * 0.6} suffix=" HRS" color="#ff5a4a" />
  </Store>
);

export const LastCan: React.FC<SceneProps> = ({ f, d }) => {
  const tug = Math.sin(f / 5) * 18;
  return (
    <Store f={f}>
      <Person x={830 + tug} y={960} frame={f} scale={1.1} shirt="#4f7fc9" hair="none" cap="#2a2535" arms="forward" talk eyes="angry" />
      <Hero x={1140 + tug} y={960} frame={f} scale={1.1} facing={-1} arms="forward" eyes="wide" mouth="o" scarf="#3f6fd6" />
      <g transform={`translate(${985 + tug} 772)`}>
        <rect x={-22} y={-30} width={44} height={56} rx={6} fill="#b8bcc8" />
        <rect x={-22} y={-18} width={44} height={30} fill="#e0342a" />
        <text y={4} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fff" fontFamily={FONT}>BEANS</text>
      </g>
      <Bubble f={f} start={2} x={620} y={400} tx={830} ty={640} text="Hey! Put it down! That's the last one!" kind="speech" w={620} size={44} cps={1.5} />
    </Store>
  );
};

// ---------------------------------------------------------------- s24 comment question: stay or run
export const Choice: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#0d0b14" />
    <Stars f={f} n={80} />
    <line x1={960} y1={150} x2={960} y2={1000} stroke="#fff" strokeWidth={4} opacity={0.3} />
    {/* stay: fireplace with furniture */}
    <g transform="translate(480 0)">
      <g transform="translate(60 230)"><rect x={-200} y={760} width={400} height={30} fill="#5a3b2c" />
      {Array.from({ length: 6 }).map((_, i) => {
        const h = 70 + Math.sin(f / 3 + i) * 20;
        return <path key={i} d={`M ${-90 + i * 36} 760 q 18 ${-h} 36 0`} fill={i % 2 ? '#ff8a2a' : '#ffcf4a'} opacity={0.9} />;
      })}
      <rect x={-60} y={730} width={120} height={20} rx={4} fill="#7a5236" /></g>
      <Hero x={-260} y={1000} frame={f} scale={0.8} arms="forward" eyes="normal" mouth="flat" scarf="#3f6fd6" />
    </g>
    <g transform="translate(1440 0)">
      <Plane x={0} y={620} s={0.6} rot={-12} />
      <Hero x={0} y={1000} frame={f} scale={0.8} run arms="run" eyes="wide" mouth="grin" scarf="#3f6fd6" />
    </g>
    <BigText x={480} y={400} text="STAY" frame={f} start={d * 0.1} size={110} color="#ffb347" />
    <BigText x={1440} y={400} text="RUN" frame={f} start={d * 0.3} size={110} color="#7fd3ff" />
    <g transform="translate(960 175)" opacity={ease(f, d * 0.45, d * 0.55)}>
      <rect x={-330} y={-50} width={660} height={100} rx={50} fill="#fff" />
      <circle cx={-270} cy={0} r={30} fill="#e0342a" />
      <text x={30} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#1a1626">TELL ME IN THE COMMENTS</text>
    </g>
  </g>
);

// ---------------------------------------------------------------- s25 frozen globe: nowhere is warm
export const FrozenGlobe: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Space f={f} id="s25" />
    <DarkGlobe x={960} y={560} r={360} f={f} frost={ease(f, 0, d * 0.5)} id="fg" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <path key={i} d={`M ${960 + Math.cos(a) * 360} ${560 + Math.sin(a) * 360} l ${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke="#dff0ff" strokeWidth={6} opacity={ease(f, d * 0.3, d * 0.5)} />;
    })}
    <BigText x={960} y={1010} text="NOWHERE IS WARM" frame={f} start={d * 0.4} size={80} color="#bfe3ff" />
    <Thermo f={f} from={-20} to={-25} dur={d} />
    <StoryClock f={f} title="TIME" value="DAY 8" />
  </g>
);

// ---------------------------------------------------------------- s26 zoom to Iceland — heat from below
export const ToIceland: React.FC<SceneProps> = ({ f, d }) => {
  const g = ease(f, d * 0.4, d * 0.6);
  return (
    <g>
      <Space f={f} id="s26" />
      <DarkGlobe x={960} y={640} r={520} f={0} frost={1} id="ti" />
      <g transform={`translate(900 300) scale(${0.9 + g * 0.3})`}>
        <circle r={200} fill="#ff8a3d" opacity={0.15 * g + 0.05 * Math.sin(f / 5)} />
        <path d={ICELAND} fill={g > 0.5 ? '#ff9a3d' : '#e8f2ff'} stroke="#fff" strokeWidth={3} />
        <path d="M -20 -10 L 0 -50 L 20 -10 Z" fill="#5a3020" />
        <circle cx={0} cy={-52} r={10} fill="#ff6a2a" opacity={g} />
        <Steam x={0} y={-56} f={f} s={0.4} />
      </g>
      <BigText x={960} y={980} text="ICELAND" frame={f} start={d * 0.6} size={120} color="#ffb347" />
    </g>
  );
};

// ---------------------------------------------------------------- s27 geothermal cross-section
export const Geothermal: React.FC<SceneProps> = ({ f, d }) => {
  const flow = (f * 4) % 60;
  return (
    <g>
      <rect width={W} height={H} fill="#05040c" />
      <Stars f={f} n={60} maxY={300} />
      <rect x={0} y={420} width={W} height={660} fill="#3a2a24" />
      <rect x={0} y={640} width={W} height={440} fill="#4a2a1e" />
      <rect x={0} y={880} width={W} height={200} fill="#ff5a1a" opacity={0.75} />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={(i * 150 + f * 2) % W} cy={940 + Math.sin(f / 10 + i) * 30} r={30 + rnd(i) * 20} fill="#ffb347" opacity={0.45} />)}
      <text x={1700} y={1020} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff3c0">MAGMA</text>
      <rect x={0} y={400} width={W} height={24} fill="#eaf4ff" />
      {/* pipe */}
      <path d="M 960 880 L 960 340" stroke="#c94a2a" strokeWidth={36} />
      <path d="M 960 880 L 960 340" stroke="#ff8a5a" strokeWidth={14} strokeDasharray="20 40" strokeDashoffset={flow} />
      {/* house */}
      <g transform="translate(960 400)">
        <rect x={-180} y={-200} width={360} height={200} fill="#c9a87a" />
        <path d="M -210 -200 L 0 -330 L 210 -200 Z" fill="#7a3a2a" />
        <path d="M -210 -200 L 0 -330 L 210 -200 L 180 -200 L 0 -310 L -180 -200 Z" fill="#eaf4ff" />
        <rect x={-130} y={-150} width={80} height={70} fill="#ffcf6a" />
        <rect x={50} y={-150} width={80} height={70} fill="#ffcf6a" />
        <rect x={-30} y={-110} width={60} height={110} fill="#5a3b2c" />
        <Steam x={120} y={-330} f={f} s={0.5} />
      </g>
      <Counter x={1500} y={300} title="ICELAND HOMES ON GEOTHERMAL" from={0} to={9} frame={f} start={d * 0.15} dur={d * 0.35} suffix=" / 10" color="#ffb347" />
      <Label x={1360} y={640} text="HOT WATER" f={f} start={d * 0.3} size={44} color="#ff8a5a" />
    </g>
  );
};

// ---------------------------------------------------------------- s28 the run on frozen roads
export const IceRun: React.FC<SceneProps> = ({ f, d }) => {
  const cars = [[300, '#d9a441'], [1100, '#4fa3a5'], [1800, '#c95f7d'], [2500, '#7c6fd6']] as const;
  const scroll = f * 7;
  return (
    <NightCity f={f} lights={0.05} frost={1}>
      <Road y={820} h={200} frame={f} speed={7} color="#5a6a7a" kerb="#c8d8e8" />
      <rect x={0} y={820} width={W} height={200} fill="#dff0ff" opacity={0.25} />
      {cars.map(([x, c], i) => {
        const cx = ((x - scroll) % 2800 + 2800) % 2800 - 400;
        return (
          <g key={i}>
            <Car x={cx} y={i % 2 ? 990 : 900} color={c} />
            <path d={`M ${cx - 120} ${(i % 2 ? 990 : 900) - 110} q 120 -30 240 0`} stroke="#fff" strokeWidth={10} opacity={0.8} fill="none" />
          </g>
        );
      })}
      <Hero x={960} y={960} frame={f} scale={1} run arms="run" eyes="wide" mouth="o" scarf="#3f6fd6" />
      {[0, 1, 2].map((i) => {
        const p = ((f / 20 + i / 3) % 1);
        return <circle key={i} cx={1020 + p * 60} cy={680 - p * 30} r={10 + p * 26} fill="#fff" opacity={(1 - p) * 0.5} />;
      })}
      <Snow f={f} n={60} speed={1.4} size={0.7} />
      <Thermo f={f} from={-28} to={-30} dur={d} />
      <StoryClock f={f} title="TIME" value="DAY 9" />
    </NightCity>
  );
};

// ---------------------------------------------------------------- s29 airport: last flight north
const Airport: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect width={W} height={H} fill="#06060f" />
    <Stars f={f} n={120} maxY={520} />
    <rect x={0} y={700} width={W} height={380} fill="#2a2e3a" />
    <rect x={0} y={700} width={W} height={380} fill="#dff0ff" opacity={0.12} />
    {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={i * 130 + 40} cy={1040} r={8} fill={i % 2 ? '#5fe08a' : '#ffcf4a'} opacity={0.5 + 0.5 * Math.sin(f / 4 + i)} />)}
    <g transform="translate(260 700)">
      <rect x={-40} y={-360} width={80} height={360} fill="#3a3e4a" />
      <rect x={-90} y={-430} width={180} height={80} rx={10} fill="#4a5060" />
      <rect x={-80} y={-420} width={160} height={50} fill="#ffcf6a" opacity={0.7} />
    </g>
    {children}
  </g>
);

export const LastFlight: React.FC<SceneProps> = ({ f, d }) => (
  <Airport f={f}>
    <Plane x={1250} y={680} s={1.5} />
    {/* stairs */}
    <g><path d="M 1000 940 L 1130 700 L 1170 700 L 1060 940 Z" fill="#4a4f60" />{Array.from({ length: 8 }).map((_, i) => <line key={i} x1={1000 + i * 16} y1={940 - i * 30} x2={1060 + i * 14} y2={940 - i * 30} stroke="#9aa0b4" strokeWidth={4} />)}<path d="M 1060 940 L 1170 700 L 1170 650" stroke="#e0e4ee" strokeWidth={5} fill="none" /></g>
    <Person x={1140} y={705} frame={f} scale={0.8} shirt="#1f2b4a" cap="#1f2b4a" arms="wave" talk eyes="wide" facing={-1} />
    {[0, 1, 2, 3].map((i) => (
      <Woman key={i} seed={i * 7 + 2} x={((i * 300 + f * 6) % 1200) - 100} y={960 + (i % 2) * 30} frame={f} run arms="run" scale={0.75} scarf="#5a7ad6" eyes="wide" mouth="o" />
    ))}
    <Bubble f={f} start={2} x={760} y={360} tx={1120} ty={560} text="Last flight north, boarding now! If you're coming, run!" kind="speech" w={720} size={44} cps={1.5} />
  </Airport>
);

// ---------------------------------------------------------------- s30 subscribe: hero sprints up the stairs
export const Subscribe: React.FC<SceneProps> = ({ f, d }) => {
  const p = ease(f, 0, d * 0.7);
  const hx = 600 + p * 480, hy = 960 - Math.max(0, p - 0.4) / 0.6 * 240;
  const bell = ease(f, d * 0.35, d * 0.45);
  return (
    <Airport f={f}>
      <Plane x={1250} y={680} s={1.5} />
      <g><path d="M 1000 940 L 1130 700 L 1170 700 L 1060 940 Z" fill="#4a4f60" />{Array.from({ length: 8 }).map((_, i) => <line key={i} x1={1000 + i * 16} y1={940 - i * 30} x2={1060 + i * 14} y2={940 - i * 30} stroke="#9aa0b4" strokeWidth={4} />)}<path d="M 1060 940 L 1170 700 L 1170 650" stroke="#e0e4ee" strokeWidth={5} fill="none" /></g>
      <Hero x={hx} y={hy} frame={f} scale={0.85} run={p < 1} arms="run" eyes="wide" mouth="grin" scarf="#3f6fd6" />
      <g transform={`translate(960 260) scale(${bell})`}>
        <rect x={-210} y={-50} width={420} height={100} rx={18} fill={f > d * 0.6 ? '#3a3846' : '#e0342a'} />
        <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">{f > d * 0.6 ? 'SUBSCRIBED' : 'SUBSCRIBE'}</text>
        <g transform={`translate(270 0) rotate(${Math.sin(f / 2) * 20 * (f > d * 0.6 ? 1 : 0)})`}>
          <path d="M -26 18 Q -26 -30 0 -30 Q 26 -30 26 18 Z" fill="#ffcf4a" />
          <circle cy={26} r={8} fill="#ffcf4a" />
        </g>
      </g>
    </Airport>
  );
};

void interpolate; void clamp; void BigSun; void Stars; void StreetLamp; void Buildings; void Ground; void Mountains; void W; void H;
