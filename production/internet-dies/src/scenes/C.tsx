// s43–s62: weeks one to three, Tonga, day 38, the text, ending
import React from 'react';
import { interpolate } from 'remotion';
import { W, H, FONT, clamp, ease, Sky, Badge, BigText, Counter, Window, Ground, Cloud, Sun } from '../lib/World';
import { NetMap, ATM, Notif, Sign, Newspaper, Spinner, WifiIcon } from '../lib/Tech';
import { SceneProps, talk, Frank, Maya, Baker, Folks, BedroomSet, StreetSet, PhoneCU, Hero, Person, Woman, InBed, Bed } from './common';
import { GarageSet } from './A';
import { rnd } from '../lib/Person';

const Loaf: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={36} fill="#c98a3a" />
    <ellipse cx={0} cy={-8} rx={62} ry={26} fill="#dca050" />
    {[-30, 0, 30].map((dx) => <path key={dx} d={`M ${dx - 12} -22 Q ${dx} -6 ${dx + 12} -22`} fill="none" stroke="#a86a2a" strokeWidth={5} strokeLinecap="round" />)}
  </g>
);

// ---------------------------------------------------------------- s43 Maya's clipboard list
export const MayaList: React.FC<SceneProps> = ({ f, d }) => {
  const items = ['MEDICINE', 'CAR', 'KIDS'];
  return (
    <StreetSet f={f} tone="morning" seed={80}>
      <Folks f={f} n={6} x0={900} x1={1820} y={890} rows={2} s={0.62} seed={21} look={-1} facing={-1} />
      <Maya x={600} y={980} frame={f} arms="hold" holding="clipboard" mouth={talk(f, d, 0.4, 0.95)} look={1} scale={0.9} />
      <g transform="translate(250 230)">
        <rect x={0} y={0} width={420} height={320} rx={14} fill="#f4ecd8" stroke="#8a6a4a" strokeWidth={6} opacity={ease(f, d * 0.3, d * 0.36)} />
        {items.map((it, i) => {
          const t0 = d * 0.42 + i * d * 0.15;
          const k = ease(f, t0, t0 + 6);
          return (
            <g key={it} opacity={k}>
              <rect x={30} y={50 + i * 85} width={44} height={44} rx={6} fill="none" stroke="#2a2638" strokeWidth={4} />
              <path d={`M 38 ${72 + i * 85} l 12 14 l 22 -28`} fill="none" stroke="#3fae5a" strokeWidth={7} strokeLinecap="round" />
              <text x={96} y={86 + i * 85} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#2a2638">{it}</text>
            </g>
          );
        })}
      </g>
      <Badge x={960} y={110} title="WEEK 1" frame={f} start={2} />
    </StreetSet>
  );
};

// ---------------------------------------------------------------- s44 the third-floor baker
export const BakerScene: React.FC<SceneProps> = ({ f, d }) => {
  const out = f > d * 0.45;
  return (
    <StreetSet f={f} tone="morning" seed={90} lamps={false}>
      <rect x={560} y={120} width={800} height={670} fill="#b07a5a" />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <Window key={`${r}${c}`} x={620 + c * 260} y={160 + r * 200} w={160} h={130} sky={r === 0 && c === 1 ? '#ffd88a' : '#9fc6d6'} />
      )))}
      <text x={960} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff" opacity={0.7}>3RD FLOOR</text>
      <rect x={880} y={620} width={160} height={170} fill="#5a3b2c" />
      <Baker x={960} y={800} frame={f} scale={0.62} arms="hold" mouth={out ? 'grin' : 'flat'} look={1} />
      {out && <Loaf x={1035} y={655} s={0.5} />}
      <Hero x={1400} y={980} frame={f} facing={-1} look={-1} mouth={out ? 'o' : 'smile'} eyes={out ? 'wide' : 'normal'} scale={0.85} />
      {f > d * 0.7 && Array.from({ length: 4 }).map((_, i) => {
        const k = ((f / 30 + i / 4) % 1);
        return <path key={i} d={`M ${1020 + i * 14} ${640 - k * 90} q 10 -14 0 -28`} fill="none" stroke="#fff" strokeWidth={4} opacity={(1 - k) * 0.7} />;
      })}
      <Badge x={960} y={60} title="NEVER SAYS HELLO" frame={f} start={2} color="#cfd6e6" scale={0.75} />
      {f > d * 0.7 && <Badge x={1400} y={420} title="REALLY GOOD BREAD" frame={f} start={d * 0.7} color="#f5b82e" scale={0.85} />}
    </StreetSet>
  );
};

// ---------------------------------------------------------------- s45 evenings outside
export const EveningTalk: React.FC<SceneProps> = ({ f, d }) => (
  <StreetSet f={f} tone="dusk" seed={70}>
    {/* string lights */}
    <path d="M 0 420 Q 480 520 960 420 Q 1440 520 1920 420" fill="none" stroke="#2a2638" strokeWidth={3} />
    {Array.from({ length: 24 }).map((_, i) => {
      const x = i * 82 + 20; const t = (x % 960) / 960; const y = 420 + Math.sin(t * Math.PI) * 100;
      return <circle key={i} cx={x} cy={y + 10} r={9} fill="#ffd88a" opacity={0.7 + 0.3 * Math.sin(f / 7 + i)} />;
    })}
    {/* steps / bench */}
    <rect x={300} y={860} width={520} height={30} rx={6} fill="#6a4a3a" />
    <rect x={1100} y={860} width={520} height={30} rx={6} fill="#6a4a3a" />
    <Woman seed={11} x={420} y={960} frame={f} mouth={talk(f, d, 0.1, 0.45)} look={1} scale={0.8} />
    <Maya x={640} y={960} frame={f} mouth={f > d * 0.5 ? 'grin' : 'smile'} look={-1} facing={-1} scale={0.8} />
    <Baker x={1240} y={960} frame={f} mouth={talk(f, d, 0.5, 0.9)} look={1} arms="hold" scale={0.8} />
    <Hero x={1480} y={960} frame={f} mouth={f > d * 0.6 ? 'grin' : 'smile'} look={-1} facing={-1} scale={0.8} />
    <Frank x={960} y={1010} frame={f} mouth="smile" look={0} scale={0.85} />
  </StreetSet>
);

// ---------------------------------------------------------------- s46 screen time zero
export const ScreenTime: React.FC<SceneProps> = ({ f, d }) => (
  <BedroomSet f={f} night clock="10:30">
    <InBed f={f} x={420} y={840} eyes="closed" snore />
    <Counter x={960} y={110} title="SCREEN TIME / DAY" from={7} to={0} frame={f} start={6} dur={d * 0.35} suffix=" H" color="#69d2ff" />
    {f > d * 0.55 && <Badge x={1450} y={300} title="SLEEP: BEST IN YEARS" frame={f} start={d * 0.55} color="#46e08a" scale={0.8} />}
  </BedroomSet>
);

// ---------------------------------------------------------------- s47 week two is hard
export const WeekTwo: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Sky colors={['#1a1520', '#3a2a35', '#5a3a3a']} id="w2" frame={f} />
    {Array.from({ length: 7 }).map((_, i) => <Cloud key={i} x={((i * 320 + f * 1.5) % 2300) - 200} y={120 + (i % 3) * 90} s={1.6} color="#2a2028" opacity={0.95} seed={i} />)}
    <Ground y={800} color="#2a2228" />
    <Folks f={f} n={5} x0={300} x1={1620} y={980} rows={1} s={0.8} seed={33} mouth="sad" look={0} />
    <BigText x={960} y={520} text="WEEK 2 IS HARD." frame={f} start={d * 0.35} size={130} color="#ff4a3d" />
  </g>
);

// ---------------------------------------------------------------- s48 pharmacy / payroll / closed shops
export const HardTimes: React.FC<SceneProps> = ({ f, d }) => {
  const panel = f < d * 0.33 ? 0 : f < d * 0.66 ? 1 : 2;
  if (panel === 0)
    return (
      <g>
        <rect width={W} height={H} fill="#e2ece8" />
        <rect x={0} y={620} width={W} height={60} fill="#fff" />
        <rect x={0} y={680} width={W} height={400} fill="#c9d6d2" />
        <rect x={700} y={120} width={520} height={120} rx={12} fill="#3fae5a" />
        <text x={960} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#fff">PHARMACY</text>
        <Woman seed={50} x={760} y={630} frame={f} shirt="#f0eadf" arms="hold" holding="clipboard" mouth="sad" scale={0.8} />
        <Hero x={1300} y={1000} frame={f} facing={-1} look={-1} mouth="flat" scale={0.9} />
        <Sign x={1100} y={420} w={520} h={100} text="CAN'T VERIFY Rx" size={48} />
      </g>
    );
  if (panel === 1)
    return (
      <g>
        <rect width={W} height={H} fill="#22202c" />
        <g transform="translate(960 520) rotate(-3)">
          <rect x={-420} y={-220} width={840} height={440} rx={14} fill="#f4ecd8" />
          <text x={-370} y={-140} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#2a2638">PAYCHECK</text>
          <line x1={-370} y1={-110} x2={370} y2={-110} stroke="#2a2638" strokeWidth={3} />
          <text x={-370} y={-30} fontFamily={FONT} fontWeight={700} fontSize={32} fill="#5a5868">STATUS:</text>
          <text x={-370} y={60} fontFamily={FONT} fontWeight={900} fontSize={84} fill="#d9452b">PENDING…</text>
          <Spinner x={300} y={40} r={46} f={f} color="#d9452b" />
        </g>
      </g>
    );
  return (
    <StreetSet f={f} tone="noon" seed={95} lamps={false}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${160 + i * 560} 0)`}>
          <rect x={0} y={400} width={480} height={390} fill={['#c95f7d', '#4fa3a5', '#d9a441'][i]} />
          <rect x={30} y={500} width={420} height={290} fill="#7a7a86" />
          {Array.from({ length: 9 }).map((_, k) => <rect key={k} x={30} y={500 + k * 32} width={420} height={4} fill="#000" opacity={0.2} />)}
          <Sign x={240} y={460} w={260} h={70} text="CLOSED" size={40} />
        </g>
      ))}
    </StreetSet>
  );
};

// ---------------------------------------------------------------- s49 one-page newspaper
export const PaperBoy: React.FC<SceneProps> = ({ f, d }) => {
  const close = f > d * 0.5;
  if (close)
    return (
      <g>
        <rect width={W} height={H} fill="#3a3040" />
        <Newspaper x={960} y={560} s={1.9} rot={-3} />
        <Badge x={960} y={110} title="ONE PAGE · FREE" frame={f} start={d * 0.5} color="#f5b82e" />
      </g>
    );
  return (
    <StreetSet f={f} tone="morning" seed={100}>
      <Person x={760} y={980} frame={f} hair="spiky" cap="#6a4a3a" shirt="#d9c25a" arms="forward" mouth={talk(f, d, 0.05, 0.45)} look={1} scale={0.85} />
      <Newspaper x={900} y={720} s={0.28} rot={8} />
      <Folks f={f} n={4} x0={1050} x1={1800} y={980} rows={1} s={0.8} seed={44} look={-1} facing={-1} arms="hold" />
      <Badge x={960} y={110} title="LIKE IT'S 1925" frame={f} start={4} color="#cfd6e6" />
    </StreetSet>
  );
};

// ---------------------------------------------------------------- s50 the map rebuilds
export const Rebuild: React.FC<SceneProps> = ({ f, d }) => {
  const alive = interpolate(f, [d * 0.15, d * 0.95], [0.05, 0.65], clamp);
  const tags: [string, number][] = [['BANKS', 0.3], ['HOSPITALS', 0.6], ['AIRPORTS', 0.85]];
  return (
    <g>
      <rect width={W} height={H} fill="#0b0a14" />
      <NetMap f={f} alive={alive} seed={9} labels />
      {tags.map(([t, at], i) => (
        <Badge key={t} x={420 + i * 540} y={960} title={t} value="✓" frame={f} start={d * at} color="#46e08a" scale={0.8} />
      ))}
      <Badge x={960} y={90} title="WEEK 3" frame={f} start={2} />
    </g>
  );
};

// ---------------------------------------------------------------- s51 ATM works, people clap
export const AtmWorks: React.FC<SceneProps> = ({ f, d }) => {
  const works = f > d * 0.2;
  return (
    <StreetSet f={f} tone="noon" seed={18} lamps={false}>
      <rect x={1500} y={300} width={420} height={490} fill="#6a6a7a" />
      <ATM x={1700} y={790} f={f} out={!works} />
      <Folks f={f} n={6} x0={200} x1={1300} y={960} rows={2} s={0.7} seed={52} arms={works ? 'cheer' : 'down'} mouth={works ? 'grin' : 'flat'} look={1} />
      <Hero x={1420} y={1000} frame={f} arms={works ? 'cheer' : 'down'} mouth={works ? 'grin' : 'o'} look={1} scale={0.8} />
      {works && Array.from({ length: 6 }).map((_, i) => (
        <text key={i} x={300 + i * 180} y={640 - ((f + i * 9) % 40)} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" opacity={0.8}>👏</text>
      ))}
    </StreetSet>
  );
};

// ---------------------------------------------------------------- s52 your internet last in line
export const LastInLine: React.FC<SceneProps> = ({ f, d }) => (
  <PhoneCU f={f} bg="#2a2440" time="WEEK 3">
    <rect width={348} height={728} fill="#141a2e" />
    <g transform="translate(174 330)"><WifiIcon x={0} y={0} s={1.3} off /></g>
    <Spinner x={174} y={470} r={30} f={f} />
    <text x={174} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#8a8aa6">Still connecting…</text>
    <Badge x={960} y={110} title="YOUR INTERNET: LAST IN LINE" frame={f} start={d * 0.4} color="#ff4a3d" />
  </PhoneCU>
);

// ---------------------------------------------------------------- s53 Tonga volcano cuts the cable
export const Volcano: React.FC<SceneProps> = ({ f, d }) => {
  const boom = d * 0.4;
  const snap = d * 0.65;
  const k = ease(f, boom, boom + 30);
  return (
    <g>
      <rect width={W} height={H} fill="#0b2a44" />
      <rect x={0} y={0} width={W} height={300} fill="#5a6a7a" />
      <rect x={0} y={290} width={W} height={20} fill="#9fd0e6" opacity={0.5} />
      {/* plume above water */}
      {f > boom && Array.from({ length: 10 }).map((_, i) => (
        <circle key={i} cx={960 + (rnd(i) - 0.5) * 300 * k} cy={290 - k * (60 + i * 26)} r={60 + k * 60 + i * 6} fill="#6a6a70" opacity={0.85 - i * 0.05} />
      ))}
      {/* seabed + underwater volcano */}
      <path d="M 0 1000 L 1920 1000 L 1920 1080 L 0 1080 Z" fill="#2a2018" />
      <path d="M 600 1000 L 880 560 L 1040 560 L 1320 1000 Z" fill="#3a2a22" />
      <path d="M 880 560 L 1040 560 L 990 600 L 930 600 Z" fill="#ff6a2a" opacity={0.7 + 0.3 * Math.sin(f / 3)} />
      {f > boom && Array.from({ length: 12 }).map((_, i) => {
        const t = ((f - boom) / 20 + i / 12) % 1;
        return <circle key={i} cx={960 + (rnd(i + 3) - 0.5) * 120} cy={560 - t * 260} r={14 + t * 30} fill="#cfd6e6" opacity={(1 - t) * 0.6} />;
      })}
      {/* cable along the seabed; snaps */}
      {f < snap ? (
        <path d="M 0 960 C 400 950 500 990 960 980 C 1400 970 1500 950 1920 960" fill="none" stroke="#f5b82e" strokeWidth={10} />
      ) : (
        <g>
          <path d={`M 0 960 C 400 950 500 990 ${860 - 40 * ease(f, snap, snap + 10)} ${990 + 20 * ease(f, snap, snap + 10)}`} fill="none" stroke="#f5b82e" strokeWidth={10} />
          <path d={`M ${1080 + 40 * ease(f, snap, snap + 10)} ${995} C 1400 970 1500 950 1920 960`} fill="none" stroke="#f5b82e" strokeWidth={10} />
          {f < snap + 20 && <circle cx={970} cy={985} r={(f - snap) * 8} fill="#fff" opacity={1 - (f - snap) / 20} />}
        </g>
      )}
      <Badge x={960} y={110} title="TONGA · JANUARY 2022" frame={f} start={2} color="#f5b82e" />
      {f > snap && <Badge x={1560} y={860} title="CABLE CUT" frame={f} start={snap} color="#ff3b30" scale={0.85} />}
    </g>
  );
};

// ---------------------------------------------------------------- s54 repair ship + 38 days
export const RepairShip: React.FC<SceneProps> = ({ f, d }) => {
  const sx = interpolate(f, [0, d], [-200, 1500], clamp);
  return (
    <g>
      <Sky colors={['#7fb6c9', '#b7d7d6', '#f1dcc0']} id="sea54" frame={f} />
      <Sun x={1600} y={200} r={70} />
      <rect x={0} y={620} width={W} height={460} fill="#2f6aa3" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M ${((i * 200 - f * 3) % 2200) - 100} ${680 + (i % 4) * 90} q 30 -14 60 0 t 60 0`} fill="none" stroke="#9fd0ff" strokeWidth={4} opacity={0.6} />
      ))}
      <g transform={`translate(${sx} ${620 + Math.sin(f / 10) * 6})`}>
        <path d="M -220 0 L 220 0 L 180 70 L -190 70 Z" fill="#d9452b" />
        <rect x={-150} y={-90} width={180} height={90} fill="#f2f2f2" />
        <rect x={-120} y={-70} width={40} height={30} fill="#69a2c9" />
        <rect x={-60} y={-70} width={40} height={30} fill="#69a2c9" />
        <rect x={60} y={-150} width={14} height={150} fill="#3a3a44" />
        <line x1={67} y1={-150} x2={190} y2={-20} stroke="#3a3a44" strokeWidth={6} />
        <circle cx={190} cy={10} r={36} fill="none" stroke="#f5b82e" strokeWidth={10} />
        <text x={-10} y={45} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#fff">CABLE REPAIR</text>
      </g>
      <Counter x={560} y={110} title="DAYS TO GET THERE" from={0} to={10} frame={f} start={6} dur={d * 0.35} color="#f5b82e" />
      <Counter x={1360} y={110} title="TONGA OFFLINE" from={0} to={38} frame={f} start={d * 0.45} dur={d * 0.4} suffix=" DAYS" color="#ff4a3d" />
    </g>
  );
};

// ---------------------------------------------------------------- s55 day 38
export const Day38: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#07060e" />
    <BigText x={960} y={600} text="DAY 38" frame={f} start={d * 0.35} size={220} color="#46e08a" />
  </g>
);

// ---------------------------------------------------------------- porch
const PorchSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <StreetSet f={f} tone="noon" seed={31} lamps={false}>
    <rect x={200} y={380} width={1520} height={420} fill="#b48a6a" />
    <path d="M 160 400 L 960 220 L 1760 400 Z" fill="#6a3a2a" />
    <rect x={200} y={760} width={1520} height={60} fill="#8a6446" />
    {[260, 760, 1160, 1660].map((x) => <rect key={x} x={x} y={400} width={24} height={360} fill="#e9e2d4" />)}
    <Window x={420} y={470} w={220} h={170} sky="#9fc6d6" />
    <Window x={1280} y={470} w={220} h={170} sky="#9fc6d6" />
    {children}
  </StreetSet>
);

// ---------------------------------------------------------------- s56 every pocket buzzes
export const Buzz: React.FC<SceneProps> = ({ f, d }) => {
  const bz = d * 0.72;
  const on = f > bz;
  const jit = (i: number) => (on ? Math.sin(f * 3 + i) * 3 : 0);
  const cast = [
    <Woman key="w" seed={11} x={420 + jit(1)} y={900} frame={f} mouth={on ? 'o' : 'smile'} eyes={on ? 'wide' : 'normal'} look={1} scale={0.75} />,
    <Frank key="fr" x={760 + jit(2)} y={900} frame={f} mouth={on ? 'o' : talk(f, d, 0.05, 0.6)} eyes={on ? 'wide' : 'normal'} look={1} scale={0.75} />,
    <Hero key="h" x={1060 + jit(3)} y={900} frame={f} arms="hold" mouth={on ? 'o' : 'grin'} eyes={on ? 'wide' : 'normal'} look={-1} scale={0.75} />,
    <Maya key="m" x={1340 + jit(4)} y={900} frame={f} mouth={on ? 'o' : 'smile'} eyes={on ? 'wide' : 'normal'} look={-1} facing={-1} scale={0.75} />,
    <Baker key="b" x={1580 + jit(5)} y={900} frame={f} mouth={on ? 'o' : 'smile'} eyes={on ? 'wide' : 'normal'} look={-1} facing={-1} scale={0.75} />,
  ];
  return (
    <PorchSet f={f}>
      {cast}
      <rect x={1150} y={800} width={110} height={100} rx={6} fill="#7a5236" /><g transform="translate(1205 790)"><ellipse cx={0} cy={0} rx={46} ry={24} fill="#c98a3a" /><ellipse cx={0} cy={-5} rx={40} ry={18} fill="#dca050" /></g>
      {on && [420, 760, 1060, 1340, 1580].map((x, i) => (
        <g key={i}>
          {[0, 1].map((k) => <path key={k} d={`M ${x + 60 + k * 14} ${780} q 10 -12 0 -24`} fill="none" stroke="#fff" strokeWidth={5} opacity={Math.floor(f / 3 + i) % 2 ? 1 : 0.3} />)}
        </g>
      ))}
      {on && <BigText x={960} y={300} text="BZZT! BZZT! BZZT!" frame={f} start={bz} size={96} color="#46e08a" />}
      <Badge x={960} y={110} title="DAY 38 · 3:12 PM" frame={f} start={2} color="#46e08a" />
    </PorchSet>
  );
};

// ---------------------------------------------------------------- s57 the flood of notifications
export const Flood: React.FC<SceneProps> = ({ f, d }) => {
  const apps: [string, string, string][] = [['MAIL', '200 new emails', '#3a7bff'], ['GROUP CHAT', '900 messages', '#2fb35a'], ['BANK', 'Payment received', '#d9a441'], ['NEWS', '38 days of headlines', '#d9452b'], ['MOM', 'CALL ME!!!', '#c95f7d'], ['WEATHER', 'It rained. Twice.', '#69d2ff']];
  const shake = Math.sin(f * 2.5) * Math.min(6, f / 4);
  return (
    <g transform={`translate(${shake} 0)`}>
      <PhoneCU f={f} bg="#3a1a20" time="3:12" off={false}>
        <rect width={348} height={728} fill="#141a2e" />
        {apps.map(([t, b, c], i) => {
          const start = 4 + i * (d * 0.1);
          const slot = Math.floor(interpolate(f, [start, d], [0, 6], clamp));
          return <Notif key={t} x={10} y={90 + ((slot + (5 - i)) % 7) * 100} w={328} title={t} body={b} f={f} start={start} color={c} />;
        })}
        <rect width={348} height={728} fill="#ff4a1a" opacity={ease(f, d * 0.6, d) * 0.18} />
      </PhoneCU>
      <Counter x={960} y={100} title="UNREAD" from={0} to={1100} frame={f} start={4} dur={d * 0.75} color="#ff4a3d" />
      {f > d * 0.7 && Array.from({ length: 5 }).map((_, i) => {
        const k = ((f / 14 + i / 5) % 1);
        return <path key={i} d={`M ${760 + i * 100} ${1000 - k * 200} q 14 -20 0 -40 q -14 -20 0 -40`} fill="none" stroke="#ff8a4a" strokeWidth={6} opacity={(1 - k) * 0.7} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- s58 scroll to the very first text
export const FirstText: React.FC<SceneProps> = ({ f, d }) => {
  const scroll = interpolate(f, [d * 0.05, d * 0.45], [0, 1], { ...clamp });
  return (
    <PhoneCU f={f} bg="#1e1a30" time="3:13" off={false}>
      <rect width={348} height={728} fill="#f2f1f7" />
      <g transform={`translate(0 ${-2000 * (1 - scroll)})`}>
        {Array.from({ length: 30 }).map((_, i) => (
          <rect key={i} x={i % 2 ? 120 : 20} y={130 + i * 70} width={200} height={44} rx={20} fill={i % 2 ? '#3a7bff' : '#d9d8e2'} />
        ))}
      </g>
      {scroll >= 1 && (
        <g>
          <text x={174} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill="#8a8898">DAY 1 · 3:12 AM</text>
          <rect x={20} y={150} width={290} height={150} rx={24} fill="#d9d8e2" opacity={ease(f, d * 0.48, d * 0.55)} />
          <text x={40} y={190} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#1a1824" opacity={ease(f, d * 0.55, d * 0.6)}>YOUR CARRIER</text>
          {[0, 1, 2].map((k) => <rect key={k} x={40} y={212 + k * 26} width={240 - k * 50} height={12} rx={6} fill="#8a8898" opacity={ease(f, d * 0.55, d * 0.6)} />)}
        </g>
      )}
      <Badge x={960} y={110} title="THE VERY FIRST TEXT" frame={f} start={d * 0.5} color="#f5b82e" />
    </PhoneCU>
  );
};

// ---------------------------------------------------------------- s59 the message
export const TheMessage: React.FC<SceneProps> = ({ f, d }) => {
  const txt = 'We are aware of minor service disruptions. We apologize for any inconvenience.';
  const n = Math.floor(interpolate(f, [6, d * 0.8], [0, txt.length], clamp));
  const words = txt.slice(0, n).split(' ');
  const lines: string[] = [];
  let cur = '';
  words.forEach((w) => {
    if ((cur + ' ' + w).trim().length > 24) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w;
  });
  lines.push(cur.trim());
  return (
    <g>
      <rect width={W} height={H} fill="#f2f1f7" />
      <text x={960} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#8a8898">YOUR CARRIER · DAY 1 · 3:12 AM</text>
      <rect x={360} y={250} width={1200} height={120 + lines.length * 92} rx={56} fill="#d9d8e2" />
      {lines.map((l, i) => (
        <text key={i} x={420} y={350 + i * 92} fontFamily={FONT} fontWeight={800} fontSize={66} fill="#1a1824">{l}</text>
      ))}
      {f > d * 0.85 && <BigText x={960} y={960} text="“MINOR.”" frame={f} start={d * 0.85} size={110} color="#ff4a3d" />}
    </g>
  );
};

// ---------------------------------------------------------------- s60 laughter, then heads down
export const Laugh: React.FC<SceneProps> = ({ f, d }) => {
  const down = f > d * 0.58;
  const lean = (i: number) => (down ? 0 : Math.sin(f / 4 + i) * 6);
  const st = { arms: down ? ('hold' as const) : ('cheer' as const), holding: down ? ('phone' as const) : undefined, mouth: down ? ('flat' as const) : ('grin' as const), eyes: down ? ('normal' as const) : ('closed' as const), look: 0 };
  return (
    <PorchSet f={f}>
      <Woman seed={11} x={420} y={900 + lean(1)} frame={f} {...st} scale={0.75} />
      <Frank x={760} y={900 + lean(2)} frame={f} {...st} scale={0.75} />
      <Hero x={1060} y={900} frame={f} arms="down" mouth={down ? 'flat' : 'grin'} eyes={down ? 'normal' : 'closed'} look={down ? -1 : 0} scale={0.75} />
      <Maya x={1340} y={900 + lean(4)} frame={f} {...st} facing={-1} scale={0.75} />
      <Baker x={1580} y={900 + lean(5)} frame={f} {...st} facing={-1} scale={0.75} />
      {!down && [0, 1].map((k) => (
        <circle key={k} cx={760 + (k ? 22 : -22)} cy={900 - 0.75 * 1.25 * 205 + 10 + ((f * 3 + k * 20) % 60)} r={6} fill="#69d2ff" opacity={0.9} />
      ))}
      {!down && <BigText x={960} y={260} text="HA HA HA HA" frame={f} start={4} size={90} color="#f5b82e" />}
      {down && <rect width={W} height={H} fill="#1a1838" opacity={ease(f, d * 0.58, d * 0.8) * 0.45} />}
    </PorchSet>
  );
};

// ---------------------------------------------------------------- s61 put it away
export const PutAway: React.FC<SceneProps> = ({ f, d }) => {
  const away = f > d * 0.62;
  return (
    <PorchSet f={f}>
      <rect width={W} height={H} fill="#1a1838" opacity={0.3} />
      <Frank x={760} y={900} frame={f} arms="hold" holding="phone" mouth="flat" look={0} scale={0.75} />
      <Hero x={1060} y={900} frame={f} arms={away ? 'down' : 'hold'} holding={away ? undefined : 'phone'} mouth={away ? 'smile' : 'flat'} look={f > d * 0.3 ? -1 : 0} scale={0.75} facing={-1} />
    </PorchSet>
  );
};

// ---------------------------------------------------------------- s62 tomorrow morning / end card
export const Tomorrow: React.FC<SceneProps> = ({ f, d }) => {
  const card = f > d * 0.6;
  if (!card)
    return (
      <BedroomSet f={f} clock="7:00">
        {f < d * 0.25 ? <InBed f={f} x={420} y={840} eyes={f > d * 0.12 ? 'normal' : 'closed'} /> : (
          <>
            <Bed x={420} y={840} />
            <Hero x={760} y={900} frame={f} arms="hold" holding="phone" mouth="smile" look={0.4} />
          </>
        )}
        <Badge x={960} y={110} title="TOMORROW" value="7:00 AM" frame={f} start={2} color="#46e08a" />
      </BedroomSet>
    );
  return (
    <StreetSet f={f} tone="dusk" seed={70}>
      <Hero x={420} y={1000} frame={f} scale={1.1} arms="wave" mouth="grin" look={1} />
      <Frank x={1500} y={1000} frame={f} scale={1.05} arms="wave" mouth="grin" look={-1} facing={-1} />
      <BigText x={960} y={300} text="LEARN YOUR NEIGHBOR'S NAME" frame={f} start={d * 0.6} size={70} color="#f5b82e" />
      <BigText x={960} y={420} text="WHILE IT'S STILL OPTIONAL." frame={f} start={d * 0.7} size={62} color="#fff" />
      <Badge x={960} y={620} title="WAKE UP TOMORROW" frame={f} start={d * 0.8} color="#ff6a3d" />
    </StreetSet>
  );
};

void W; void H; void Window; void Sign; void GarageSet; void Person;
