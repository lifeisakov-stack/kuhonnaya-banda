// s21–s42: noon, airport, CrowdStrike, neighbours, radio, data centres, supermarket, Frank
import React from 'react';
import { interpolate } from 'remotion';
import { W, H, FONT, clamp, ease, Sky, Globe, Badge, BigText, Counter, Window, Room, Road, Car, Plane, Ground, Buildings, Table, Moon } from '../lib/World';
import { Radio, Antenna, ServerRack, Shelves, Note, BlueDot, Speech, TypeLine, Spinner, Banknote } from '../lib/Tech';
import { SceneProps, talk, Frank, Maya, Folks, BedroomSet, StreetSet, HallSet, PhoneCU, Hero, Person, Woman, InBed } from './common';
import { GarageSet } from './A';
import { rnd } from '../lib/Person';

// ---------------------------------------------------------------- traffic light
const TrafficLight: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const ph = Math.floor(f / 45) % 3;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-8} y={-420} width={16} height={420} fill="#2a2833" />
      <rect x={-40} y={-560} width={80} height={200} rx={14} fill="#1f1d27" />
      {['#ff3b30', '#ffcc00', '#46e08a'].map((c, i) => (
        <g key={c}>
          <circle cx={0} cy={-520 + i * 60} r={22} fill={c} opacity={ph === i ? 1 : 0.18} />
          {ph === i && <circle cx={0} cy={-520 + i * 60} r={44} fill={c} opacity={0.25} />}
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- s21 noon traffic
export const Noon: React.FC<SceneProps> = ({ f, d }) => (
  <StreetSet f={f} tone="noon" seed={44} lamps={false}>
    <Road y={800} h={200} frame={f} speed={6} />
    <TrafficLight x={1500} y={800} f={f} />
    <Car x={((f * 7) % 2600) - 400} y={900} color="#d9452b" />
    <Car x={((f * 5 + 1300) % 2600) - 400} y={960} color="#4fa3a5" dir={-1} />
    <Hero x={560} y={1040} frame={f} arms="hold" holding="phone" mouth="flat" look={0.5} scale={0.9} />
    <Badge x={960} y={110} title="12:00 PM" frame={f} start={2} />
    <Badge x={1500} y={160} title="LIGHTS: TIMERS ✓" frame={f} start={d * 0.25} color="#46e08a" scale={0.75} />
    <Badge x={560} y={330} title="MAPS: ✕" frame={f} start={d * 0.65} color="#ff3b30" scale={0.85} />
  </StreetSet>
);

// ---------------------------------------------------------------- s22 blue dot on grey + satellite
export const BlueDotScene: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Sky colors={['#05061a', '#101236', '#22224a']} id="sat22" stars frame={f} />
    {/* satellite top-left */}
    <g transform={`translate(${380 + Math.sin(f / 40) * 20} 230) rotate(-20)`}>
      <rect x={-50} y={-30} width={100} height={60} rx={8} fill="#c9ccd6" />
      <rect x={-200} y={-22} width={130} height={44} fill="#2c4f9a" stroke="#9ab" strokeWidth={3} />
      <rect x={70} y={-22} width={130} height={44} fill="#2c4f9a" stroke="#9ab" strokeWidth={3} />
      <circle cx={0} cy={40} r={14} fill="#ddd" />
    </g>
    {[0, 1, 2, 3].map((i) => {
      const k = ((f / 18 + i / 4) % 1);
      return <circle key={i} cx={380 + (1180 - 380) * k} cy={270 + (560 - 270) * k} r={10} fill="#69d2ff" opacity={1 - k * 0.5} />;
    })}
    <line x1={380} y1={270} x2={1180} y2={560} stroke="#69d2ff" strokeWidth={3} strokeDasharray="12 14" opacity={0.6} />
    <g transform="translate(1260 620) rotate(6)">
      <rect x={-190} y={-380} width={380} height={760} rx={52} fill="#22202c" />
      <svg x={-174} y={-364} width={348} height={728} viewBox="0 0 348 728">
        <BlueDot w={348} h={728} f={f} />
      </svg>
    </g>
    <Badge x={560} y={110} title="GPS = SATELLITES" frame={f} start={4} color="#46e08a" />
    <Badge x={560} y={900} title="MAP = INTERNET" frame={f} start={d * 0.55} color="#ff3b30" />
  </g>
);

// ---------------------------------------------------------------- s23 lost delivery drivers
export const LostTrucks: React.FC<SceneProps> = ({ f, d }) => (
  <StreetSet f={f} tone="noon" seed={52} lamps={false}>
    <Road y={800} h={200} frame={0} speed={0} />
    <Car x={560} y={930} truck color="#e8a33d" />
    <Car x={1460} y={930} truck color="#7c6fd6" dir={-1} />
    <Person x={860} y={1010} frame={f} hair="none" cap="#2c6bd1" shirt="#e8a33d" arms="hold" holding="phone" mouth="flat" look={-0.5} scale={0.8} />
    <Person x={1150} y={1015} frame={f} hair="spiky" cap="#d9452b" shirt="#7c6fd6" arms="hips" mouth="sad" facing={-1} look={0.5} scale={0.8} />
    <Speech x={860} y={640} text="WHERE?" f={f} start={d * 0.3} size={40} />
    <Speech x={1160} y={620} text="???" f={f} start={d * 0.5} size={44} />
  </StreetSet>
);

// ---------------------------------------------------------------- s24 airport board
export const Airport: React.FC<SceneProps> = ({ f, d }) => {
  const rows = ['LONDON', 'TOKYO', 'NEW YORK', 'DUBAI', 'SYDNEY', 'PARIS'];
  return (
    <g>
      <Room wall="#cfd6e0" floor="#9aa4b2" />
      <rect x={0} y={520} width={W} height={300} fill="#8fc3e6" />
      <Plane x={480} y={700} s={1.1} />
      <Plane x={1500} y={720} s={0.9} rot={0} />
      <rect x={0} y={520} width={W} height={300} fill="#fff" opacity={0.15} />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={i * 250} y={520} width={10} height={300} fill="#6a7484" />)}
      <g transform="translate(560 90)">
        <rect x={0} y={0} width={800} height={400} rx={10} fill="#111" />
        <text x={30} y={50} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#f5b82e">DEPARTURES</text>
        {rows.map((r, i) => {
          const flip = f > d * 0.2 + i * 4;
          return (
            <g key={r}>
              <text x={30} y={110 + i * 48} fontFamily="monospace" fontWeight={700} fontSize={30} fill="#f2f2f2">{r}</text>
              <text x={770} y={110 + i * 48} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={30} fill={flip ? '#ff4a3d' : '#46e08a'}>{flip ? 'CANCELLED' : 'ON TIME'}</text>
            </g>
          );
        })}
      </g>
      <Folks f={f} n={6} x0={200} x1={1720} y={1010} rows={1} s={0.75} seed={8} mouth="sad" look={0} />
    </g>
  );
};

// ---------------------------------------------------------------- s25 CrowdStrike: wall of blue screens
export const BlueScreens: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#0d1020" />
    {Array.from({ length: 24 }).map((_, i) => {
      const c = i % 6, r = Math.floor(i / 6);
      const on = f > d * 0.12 + rnd(i) * d * 0.3;
      return (
        <g key={i} transform={`translate(${170 + c * 270} ${190 + r * 190})`}>
          <rect x={-120} y={-80} width={240} height={160} rx={8} fill="#1d1d26" />
          <rect x={-110} y={-70} width={220} height={140} rx={4} fill={on ? '#1f5fd6' : '#2a3a5a'} />
          {on && <text x={-80} y={-10} fontFamily={FONT} fontWeight={700} fontSize={48} fill="#fff">:(</text>}
          {on && [0, 1, 2].map((k) => <rect key={k} x={-80} y={14 + k * 16} width={140 - k * 30} height={7} rx={3} fill="#fff" opacity={0.7} />)}
        </g>
      );
    })}
    <rect width={W} height={H} fill="#000" opacity={0.25} />
    <Badge x={960} y={90} title="JULY 19, 2024" frame={f} start={2} color="#69d2ff" />
    <Counter x={960} y={960} title="COMPUTERS CRASHED" from={0} to={8500000} frame={f} start={d * 0.2} dur={d * 0.4} color="#ff4a3d" prefix="~" />
    {f > d * 0.65 && <Badge x={430} y={560} title="FLIGHTS GROUNDED" frame={f} start={d * 0.65} color="#f5b82e" scale={0.85} />}
    {f > d * 0.8 && <Badge x={1490} y={560} title="SURGERIES POSTPONED" frame={f} start={d * 0.8} color="#f5b82e" scale={0.85} />}
  </g>
);

// ---------------------------------------------------------------- s26 one company vs everything
export const Everything: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Sky colors={['#05061a', '#101236', '#1a1440']} id="space26" stars frame={f} />
    <g opacity={ease(f, d * 0.45, d * 0.6)}>
      <Globe x={960} y={600} r={330} frame={f} id="g26" lights={0} />
    </g>
    {f < d * 0.45 && <BigText x={960} y={420} text="ONE COMPANY." frame={f} start={4} size={100} color="#cfd6e6" />}
    {f < d * 0.45 && <BigText x={960} y={560} text="ONE MORNING." frame={f} start={d * 0.2} size={100} color="#cfd6e6" />}
    {f >= d * 0.45 && <BigText x={960} y={600} text="EVERYTHING." frame={f} start={d * 0.45} size={160} color="#ff4a3d" />}
    {f >= d * 0.75 && <Badge x={960} y={950} title="NOT BACK BY DINNER" frame={f} start={d * 0.75} color="#f5b82e" />}
  </g>
);

// ---------------------------------------------------------------- s27 knocking on doors
export const Knocking: React.FC<SceneProps> = ({ f, d }) => {
  const knock = f > d * 0.25 && f < d * 0.5 && Math.floor(f / 6) % 2 === 0;
  return (
    <HallSet f={f}>
      <Hero x={1290} y={960} frame={f} arms={knock ? 'forward' : 'down'} facing={1} look={1} mouth={f > d * 0.6 ? 'o' : 'flat'} scale={0.95} />
      {knock && <text x={1420} y={600} fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff">KNOCK</text>}
      <Speech x={1200} y={560} text="DO YOU KNOW|ANYTHING?" f={f} start={d * 0.62} size={36} />
      <Badge x={960} y={110} title="DAY 1 · 7:40 PM" frame={f} start={2} />
    </HallSet>
  );
};

// ---------------------------------------------------------------- s28 Maya
export const MeetMaya: React.FC<SceneProps> = ({ f, d }) => (
  <HallSet f={f}>
    <Maya x={500} y={960} frame={f} mouth={talk(f, d, 0.55, 0.95)} look={1} scale={0.95} arms={f > d * 0.6 ? 'hold' : 'down'} holding={f > d * 0.6 ? 'clipboard' : undefined} />
    <Hero x={1050} y={960} frame={f} facing={-1} look={-1} mouth="smile" scale={0.95} />
    <Badge x={960} y={110} title="3 YEARS · 0 CONVERSATIONS" frame={f} start={2} color="#f5b82e" scale={0.85} />
    <Badge x={500} y={330} title="MAYA · NURSE" frame={f} start={d * 0.35} color="#4fa3a5" scale={0.85} />
    <Speech x={560} y={560} text="WE'RE BACK ON|PAPER CHARTS." f={f} start={d * 0.7} size={32} />
  </HallSet>
);

// ---------------------------------------------------------------- s29 bed, no news
export const NoNews: React.FC<SceneProps> = ({ f, d }) => (
  <BedroomSet f={f} night clock="11:48">
    <InBed f={f} x={420} y={840} eyes="normal" />
    <Badge x={960} y={110} title="NEWS" value="NONE" frame={f} start={d * 0.3} color="#cfd6e6" />
  </BedroomSet>
);

// ---------------------------------------------------------------- kitchen
const KitchenSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Room wall="#d9c7a0" floor="#7a5a44" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 140} y={420} width={136} height={200} fill="#f2ead8" stroke="#d6c8a8" strokeWidth={2} />)}
    <rect x={0} y={100} width={W} height={220} fill="#9a6a46" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={40 + i * 320} y={120} width={290} height={180} rx={6} fill="#b07a52" />)}
    <Window x={1400} y={140} w={340} h={250} sky="#a8d4e6" />
    <rect x={0} y={620} width={W} height={40} fill="#5a4a3a" />
    <rect x={0} y={660} width={W} height={180} fill="#8a6446" />
    {children}
  </g>
);

// ---------------------------------------------------------------- s30 kitchen radio
export const KitchenRadio: React.FC<SceneProps> = ({ f, d }) => (
  <KitchenSet f={f}>
    <Radio x={760} y={620} s={1} f={f} />
    <Hero x={1250} y={980} frame={f} facing={-1} look={-1} arms="hips" mouth="o" scale={1} />
    <Badge x={960} y={110} title="DAY 2" frame={f} start={2} />
    <Badge x={760} y={330} title="POWER: ON ✓" frame={f} start={d * 0.2} color="#46e08a" scale={0.8} />
  </KitchenSet>
);

// ---------------------------------------------------------------- s31 radio message
export const RadioMessage: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#2a2030" />
    <Radio x={960} y={900} s={1.8} f={f} />
    <TypeLine x={960} y={240} text="GLOBAL NETWORK FAILURE." f={f} start={6} cps={1.4} size={64} color="#ffcf6a" />
    <TypeLine x={960} y={340} text="STAY CALM." f={f} start={d * 0.45} cps={1.2} size={64} color="#fff" />
    <TypeLine x={960} y={440} text="ENGINEERS ARE WORKING ON IT." f={f} start={d * 0.62} cps={1.6} size={56} color="#69d2ff" />
  </g>
);

// ---------------------------------------------------------------- s32 fixing by driving
export const ByDriving: React.FC<SceneProps> = ({ f, d }) => {
  const inside = f > d * 0.38 && f < d * 0.72;
  const many = f >= d * 0.72;
  if (inside)
    return (
      <g>
        <rect width={W} height={H} fill="#141826" />
        {[260, 620, 1300, 1660].map((x, i) => <ServerRack key={x} x={x} y={900} f={f} dead={0.6 - ease(f, d * 0.45, d * 0.7) * 0.5} seed={i * 9} />)}
        <Ground y={900} color="#1d2232" />
        <Person x={960} y={980} frame={f} hair="spiky" shirt="#e8a33d" helmet="#f5b82e" arms="forward" mouth="flat" look={-0.6} facing={-1} scale={0.95} />
        <Badge x={960} y={110} title="RESET BY HAND" frame={f} start={d * 0.4} color="#f5b82e" />
      </g>
    );
  return (
    <StreetSet f={f} tone="morning" seed={60} lamps={false}>
      <Road y={800} h={200} frame={f} speed={many ? 18 : 12} />
      {(many ? [0, 1, 2, 3, 4, 5] : [0]).map((i) => (
        <g key={i}>
          <Car x={((f * (9 + i) + i * 430) % 2600) - 400} y={many ? 880 + (i % 3) * 45 : 930} truck color="#f5f2ea" s={many ? 0.7 : 1} />
          <text x={((f * (9 + i) + i * 430) % 2600) - 400 - 30} y={(many ? 880 + (i % 3) * 45 : 930) - (many ? 70 : 100)} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={many ? 18 : 26} fill="#2c6bd1">NETWORK REPAIR</text>
        </g>
      ))}
      {!many && <Badge x={960} y={110} title="DAY 2" frame={f} start={2} />}
      {many && <Badge x={960} y={110} title="× THE WHOLE PLANET" frame={f} start={d * 0.72} color="#ff4a3d" />}
      {!many && <Badge x={1400} y={330} title="FACEBOOK DID THIS IN 2021" frame={f} start={d * 0.15} color="#cfd6e6" scale={0.7} />}
    </StreetSet>
  );
};

// ---------------------------------------------------------------- supermarket
const Market: React.FC<{ f: number; fill: number; children?: React.ReactNode }> = ({ f, fill, children }) => (
  <g>
    <rect width={W} height={H} fill="#d8dcd6" />
    {[180, 900, 1620].map((x) => <rect key={x} x={x - 120} y={40} width={240} height={14} rx={7} fill="#fff" opacity={0.9} />)}
    {[0, 1, 2].map((i) => <Shelves key={i} x={160 + i * 560} y={840} fill={fill} seed={i + 2} />)}
    <Ground y={840} color="#a6aaa4" />
    {children}
  </g>
);

// ---------------------------------------------------------------- s33 shelves thinning
export const ShelvesThin: React.FC<SceneProps> = ({ f, d }) => {
  const fill = interpolate(f, [0, d], [0.95, 0.3], clamp);
  return (
    <Market f={f} fill={fill}>
      <Folks f={f} n={4} x0={200} x1={1700} y={1000} rows={1} s={0.8} seed={14} arms="hold" mouth="o" />
      <Badge x={960} y={110} title="DAY 3" frame={f} start={2} />
      <Counter x={1560} y={110} title="STOCK" from={95} to={30} frame={f} start={4} dur={d * 0.9} suffix="%" color="#ff4a3d" scale={0.85} />
    </Market>
  );
};

// ---------------------------------------------------------------- s34 trucks can't talk to stores
export const CantTalk: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Sky colors={['#8fc3d6', '#c9e0dc', '#f5dcb8']} id="ct34" frame={f} />
    <Ground y={760} color="#8a8a96" />
    {/* warehouse left */}
    <rect x={80} y={380} width={620} height={380} fill="#9a8a7a" />
    <path d="M 60 390 L 390 260 L 720 390 Z" fill="#6a5a4a" />
    <text x={390} y={450} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#3a2a1a">WAREHOUSE</text>
    <Car x={300} y={880} truck color="#e8a33d" />
    <Car x={560} y={960} truck color="#4fa3a5" />
    {/* store right */}
    <rect x={1220} y={420} width={620} height={340} fill="#c9d6e0" />
    <rect x={1220} y={420} width={620} height={70} fill="#d9452b" />
    <text x={1530} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff">SUPERMARKET</text>
    <Woman seed={31} x={1530} y={940} frame={f} arms="hold" holding="phone" mouth="sad" facing={-1} look={-1} scale={0.85} />
    {/* broken link */}
    <path d={`M 760 560 Q 960 ${470 + Math.sin(f / 8) * 10} 1160 560`} fill="none" stroke="#69d2ff" strokeWidth={8} strokeDasharray="20 18" opacity={0.8} />
    <g transform={`translate(960 520) scale(${1 + 0.1 * Math.sin(f / 4)})`}>
      <circle r={60} fill="#ff3b30" />
      <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="#fff">✕</text>
    </g>
    <BigText x={960} y={210} text="EVERYONE READY. NOBODY CAN TALK." frame={f} start={d * 0.55} size={62} color="#fff" />
  </g>
);

// ---------------------------------------------------------------- s35 rice + cake
const RiceStack: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`translate(${x + (i % 2) * 8 - 4} ${y - i * 34}) rotate(${(rnd(i) - 0.5) * 8})`}>
        <rect x={-58} y={-32} width={116} height={34} rx={8} fill="#f2ead8" stroke="#c9b88a" strokeWidth={3} />
        <text x={0} y={-8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill="#c9452b">RICE</text>
      </g>
    ))}
  </g>
);
export const RiceCake: React.FC<SceneProps> = ({ f, d }) => {
  const n = Math.min(11, Math.floor(interpolate(f, [d * 0.25, d * 0.6], [1, 11], clamp)));
  return (
    <Market f={f} fill={0.3}>
      <rect x={1240} y={720} width={500} height={160} fill="#5a5a66" />
      <rect x={1240} y={700} width={500} height={24} fill="#7a7a86" />
      <Person x={900} y={1000} frame={f} hair="afro" shirt="#5fb36b" arms="hold" mouth="grin" scale={0.95} look={1} />
      <RiceStack x={1010} y={830} n={n} />
      {f > d * 0.7 && (
        <g transform="translate(1010 450)">
          <rect x={-60} y={-50} width={120} height={60} rx={8} fill="#f7c6d0" />
          <rect x={-60} y={-62} width={120} height={18} rx={8} fill="#fff" />
          <rect x={-3} y={-96} width={6} height={34} fill="#7c6fd6" />
          <path d={`M 0 -110 q ${5 + Math.sin(f) * 3} 8 0 14 q -5 -6 0 -14`} fill="#ffb03a" />
        </g>
      )}
      <Hero x={1500} y={1010} frame={f} facing={-1} look={-1} mouth="o" eyes="wide" scale={0.9} />
      <Counter x={960} y={110} title="BAGS OF RICE" from={1} to={11} frame={f} start={d * 0.25} dur={d * 0.35} color="#f5b82e" />
      {f > d * 0.72 && <Badge x={1010} y={290} title="+ 1 BIRTHDAY CAKE" frame={f} start={d * 0.72} color="#c95f7d" scale={0.8} />}
    </Market>
  );
};

// ---------------------------------------------------------------- s36 strange noises from the garage
export const GarageNoise: React.FC<SceneProps> = ({ f, d }) => {
  const words = ['BEEP', 'KRSHHH', 'BEEP-BEEP', '…OVER…'];
  return (
    <GarageSet f={f} tone="night" open={1}>
      {words.map((w, i) => {
        const t0 = d * 0.2 + i * d * 0.17;
        const k = ease(f, t0, t0 + 5) * (1 - ease(f, t0 + 30, t0 + 40));
        return k > 0 ? (
          <text key={w} x={720 + i * 230} y={380 - (i % 2) * 80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#ffcf6a" opacity={k} transform={`rotate(${(i % 2 ? 1 : -1) * 8} ${720 + i * 230} 380)`}>{w}</text>
        ) : null;
      })}
      <Badge x={960} y={110} title="DAY 4" frame={f} start={2} />
    </GarageSet>
  );
};

// ---------------------------------------------------------------- s37 this is Frank
export const ThisIsFrank: React.FC<SceneProps> = ({ f, d }) => (
  <GarageSet f={f} tone="night">
    <Frank x={1040} y={800} frame={f} scale={0.62} arms="wave" mouth="grin" look={1} />
    <Hero x={480} y={1000} frame={f} scale={0.85} look={1} mouth="o" />
    <Badge x={1320} y={880} title="FRANK · 71 · RETIRED ELECTRICIAN" frame={f} start={d * 0.15} color="#f5b82e" scale={0.75} />
    {f > d * 0.6 && <circle cx={1150} cy={40} r={80 + Math.sin(f / 4) * 6} fill="none" stroke="#ff4a3d" strokeWidth={6} />}
    {f > d * 0.6 && <Badge x={1500} y={170} title="“THE WEIRD ANTENNA GUY”" frame={f} start={d * 0.6} color="#ff4a3d" scale={0.7} />}
  </GarageSet>
);

// ---------------------------------------------------------------- s38 Frank speaks
export const FrankSpeaks: React.FC<SceneProps> = ({ f, d }) => (
  <GarageSet f={f} tone="night">
    <Frank x={1040} y={800} frame={f} scale={0.62} arms="hold" mouth={talk(f, d, 0.02, 0.9)} look={-1} facing={-1} />
    <Hero x={560} y={1000} frame={f} scale={0.85} look={1} mouth="smile" />
    <Speech x={1000} y={490} text="HAM RADIO, KID." f={f} start={4} size={40} />
  </GarageSet>
);

// ---------------------------------------------------------------- s39 ionosphere diagram
export const Ionosphere: React.FC<SceneProps> = ({ f, d }) => {
  const prog = ease(f, d * 0.12, d * 0.6);
  // zig-zag path: ground (250,880) -> sky (620,300) -> ground (990,840) -> sky (1360,300) -> ground (1700,880)
  const pts: [number, number][] = [[250, 860], [620, 300], [990, 820], [1360, 300], [1700, 860]];
  const segs = pts.length - 1;
  const upto = prog * segs;
  return (
    <g>
      <Sky colors={['#0d1033', '#1d2a5a', '#3a5a8a']} id="ion39" stars frame={f} />
      <path d="M -100 340 Q 960 120 2020 340 L 2020 230 Q 960 10 -100 230 Z" fill="#7c6fd6" opacity={0.35 + 0.08 * Math.sin(f / 10)} />
      <text x={960} y={160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#d8d0ff" letterSpacing={6}>IONOSPHERE</text>
      <path d="M -200 1300 Q 960 700 2120 1300 Z" fill="#2f6aa3" />
      <path d="M -200 1300 Q 400 820 900 900 L 900 1300 Z" fill="#5fae6e" />
      <path d="M 1500 1300 Q 1600 860 2120 1000 L 2120 1300 Z" fill="#5fae6e" />
      {pts.slice(0, -1).map((p, i) => {
        const k = Math.min(1, Math.max(0, upto - i));
        if (k <= 0) return null;
        const q = pts[i + 1];
        return <line key={i} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * k} y2={p[1] + (q[1] - p[1]) * k} stroke="#ffcf6a" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 16" />;
      })}
      <Antenna x={250} y={880} h={140} f={f} waves={false} />
      <Antenna x={1700} y={880} h={140} f={f} waves={false} />
      <Counter x={960} y={960} title="LICENSED HAM OPERATORS · U.S." from={0} to={700000} frame={f} start={d * 0.62} dur={d * 0.25} suffix="+" color="#f5b82e" />
    </g>
  );
};

// ---------------------------------------------------------------- s40 Frank is connected
export const Connected: React.FC<SceneProps> = ({ f, d }) => {
  const dest: [number, number, string][] = [[700, 330, 'OHIO'], [820, 820, 'CHILE'], [1560, 380, 'JAPAN']];
  const home: [number, number] = [620, 420];
  const end = f > d * 0.72;
  return (
    <g>
      <Sky colors={['#05061a', '#101236', '#1a1440']} id="sp40" stars frame={f} />
      <rect x={120} y={140} width={1680} height={820} rx={40} fill="#2f6aa3" opacity={0.5} />
      {['M 300 250 C 420 180 700 200 760 300 C 800 420 700 500 620 560 C 520 520 380 420 300 250 Z', 'M 640 600 C 720 600 800 700 760 840 C 720 900 680 900 650 820 C 620 740 600 650 640 600 Z', 'M 1000 220 C 1200 160 1500 200 1640 320 C 1600 420 1400 460 1200 420 C 1100 380 1000 300 1000 220 Z', 'M 1050 480 C 1150 470 1200 560 1150 700 C 1100 720 1050 640 1050 480 Z'].map((p, i) => (
        <path key={i} d={p} fill="#5fae6e" opacity={0.85} />
      ))}
      {dest.map(([x, y, n], i) => {
        const k = ease(f, d * 0.08 + i * d * 0.12, d * 0.2 + i * d * 0.12);
        const mx = (home[0] + x) / 2, my = Math.min(home[1], y) - 180;
        return (
          <g key={n}>
            <path d={`M ${home[0]} ${home[1]} Q ${mx} ${my} ${x} ${y}`} fill="none" stroke="#ffcf6a" strokeWidth={6} strokeDasharray="1600" strokeDashoffset={1600 * (1 - k)} />
            {k >= 1 && (
              <g>
                <circle cx={x} cy={y} r={16} fill="#ffcf6a" />
                <text x={x} y={y - 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">{n}</text>
              </g>
            )}
          </g>
        );
      })}
      <circle cx={home[0]} cy={home[1]} r={20} fill="#ff4a3d" />
      <text x={home[0] - 40} y={home[1] + 60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">FRANK</text>
      {end && (
        <g>
          <rect width={W} height={H} fill="#000" opacity={0.55} />
          <Badge x={960} y={480} title="FRANK'S CONNECTIONS" value="3 CONTINENTS" frame={f} start={d * 0.72} color="#ffcf6a" />
          <Badge x={960} y={700} title="YOUR 5G" value="0 BARS" frame={f} start={d * 0.8} color="#ff4a3d" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- s41 notes for Frank
export const NotesLine: React.FC<SceneProps> = ({ f, d }) => {
  const close = f > d * 0.55;
  if (close)
    return (
      <g>
        <rect width={W} height={H} fill="#3a2a30" />
        <ellipse cx={960} cy={560} rx={700} ry={380} fill="#ffcf6a" opacity={0.12} />
        <Note x={960} y={560} s={3} rot={-4} text="Tell my daughter|in Denver|I'm okay ♥" />
      </g>
    );
  return (
    <GarageSet f={f} tone="dusk">
      <Frank x={1060} y={800} frame={f} scale={0.62} arms="hold" mouth="smile" look={-1} facing={-1} />
      {Array.from({ length: 7 }).map((_, i) => {
        const x = 880 - i * 120;
        const p = { x, y: 900 + (i % 2) * 8, frame: f, scale: 0.66, look: 1, phase: i, arms: i === 0 ? ('forward' as const) : ('down' as const), mouth: 'flat' as const };
        return i % 2 ? <Woman key={i} seed={i + 60} {...p} /> : <Person key={i} hair={(['none', 'spiky', 'curly', 'afro'] as const)[i % 4]} shirt={['#4f7fc9', '#e07a4f', '#5fb36b', '#d9c25a'][i % 4]} {...p} />;
      })}
      <Note x={960} y={700} s={0.4} rot={-10} />
      <Badge x={960} y={110} title="SUNSET · DAY 4" frame={f} start={2} />
    </GarageSet>
  );
};

// ---------------------------------------------------------------- s42 comment + subscribe
export const WhoIsYourFrank: React.FC<SceneProps> = ({ f, d }) => {
  const pulse = 1 + Math.sin(f / 6) * 0.04;
  return (
    <StreetSet f={f} tone="dusk" seed={70}>
      <Hero x={600} y={1000} frame={f} scale={1.15} arms="point" mouth={talk(f, d, 0.0, 0.5)} look={1} />
      <BigText x={1220} y={330} text="WHO'S YOUR FRANK?" frame={f} start={6} size={84} color="#f5b82e" />
      <Badge x={1220} y={470} title="TELL US IN THE COMMENTS" frame={f} start={d * 0.2} color="#fff" scale={0.8} />
      {f > d * 0.55 && (
        <g transform={`translate(1220 690) scale(${pulse * ease(f, d * 0.55, d * 0.6)})`}>
          <rect x={-230} y={-55} width={460} height={110} rx={55} fill="#e2453a" />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#fff">SUBSCRIBE</text>
        </g>
      )}
    </StreetSet>
  );
};

void W; void H; void Window; void Car; void Buildings; void Table; void Moon; void Spinner; void Banknote; void PhoneCU; void BedroomSet; void Globe;
