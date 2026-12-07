// s01–s20: hook, title, first morning
import React from 'react';
import { interpolate } from 'remotion';
import { W, H, FONT, clamp, ease, Sky, Globe, Badge, BigText, Counter, Table, Plant, Window, Room, Road, Car, Buildings, Ground } from '../lib/World';
import { BigPhone, StatusBar, Spinner, WifiIcon, Bars, Banknote, CreditCard, Radio, Antenna, NetMap, CardTerminal, ATM, Wallet, Coin, Sign, Bubble, Notif } from '../lib/Tech';
import { SceneProps, talk, Frank, Folks, BedroomSet, StreetSet, PhoneCU, Hero, Person, Woman, InBed, Bed } from './common';
import { rnd } from '../lib/Person';

// ---------------------------------------------------------------- s01 the world goes dark
export const WorldDark: React.FC<SceneProps> = ({ f, d }) => {
  const off = d * 0.42;
  const lights = 1 - ease(f, off, off + 3);
  return (
    <g>
      <Sky colors={['#05061a', '#0d1033', '#1a1440']} id="space1" stars frame={f} />
      {f > off && f < off + 40 && <circle cx={960} cy={560} r={330 + (f - off) * 30} fill="none" stroke="#ff4a3d" strokeWidth={Math.max(0, 30 - (f - off))} opacity={1 - (f - off) / 40} />}
      <Globe x={960} y={560} r={330} frame={f} id="g1" lights={lights} />
      {/* phones orbiting the globe: glowing, then all dead at once */}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = (i / 26) * Math.PI * 2 + f / 260;
        const px = 960 + Math.cos(a) * 430, py = 560 + Math.sin(a) * 430;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI + 90})`}>
            <rect x={-14} y={-24} width={28} height={48} rx={6} fill="#22202c" />
            <rect x={-11} y={-20} width={22} height={40} rx={4} fill={lights > 0.5 ? '#9fd0ff' : '#14121c'} />
            {lights > 0.5 && <circle r={34} fill="#9fd0ff" opacity={0.15} />}
            {lights <= 0.5 && <text y={8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#ff3b30">✕</text>}
          </g>
        );
      })}
      <Badge x={360} y={120} title="LOCAL TIME" value="3:12 AM" frame={f} start={2} />
      <Counter x={1500} y={120} title="PEOPLE ONLINE" from={6000000000} to={0} frame={f} start={off} dur={10} color="#ff4a3d" />
      {f < off && <Counter x={1500} y={120} title="PEOPLE ONLINE" from={6000000000} to={6000000000} frame={f} start={4} dur={1} color="#46e08a" />}
    </g>
  );
};

// ---------------------------------------------------------------- s02 you're asleep
export const Asleep: React.FC<SceneProps> = ({ f, d }) => {
  const dead = f > d * 0.35;
  return (
    <BedroomSet f={f} night clock="3:12">
      <InBed f={f} x={420} y={840} eyes="closed" snore />
      {dead && (
        <g transform="translate(1075 620)" opacity={ease(f, d * 0.35, d * 0.4)}>
          <WifiIcon x={0} y={0} s={0.7} off />
        </g>
      )}
    </BedroomSet>
  );
};

// ---------------------------------------------------------------- s03 $20 beats the card
export const CashVsCard: React.FC<SceneProps> = ({ f, d }) => {
  const k = ease(f, d * 0.15, d * 0.55);
  return (
    <g>
      <rect width={W} height={H} fill="#5a3a2a" />
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={0} y={i * 130} width={W} height={4} fill="#000" opacity={0.12} />)}
      {/* balance scale */}
      <g transform="translate(960 300)">
        <rect x={-14} y={0} width={28} height={600} fill="#c9a24a" />
        <rect x={-120} y={590} width={240} height={30} rx={8} fill="#a8822a" />
        <g transform={`rotate(${-14 * k})`}>
          <rect x={-520} y={-10} width={1040} height={20} rx={10} fill="#d6b04a" />
          <line x1={-480} y1={0} x2={-480} y2={200} stroke="#d6b04a" strokeWidth={6} />
          <line x1={480} y1={0} x2={480} y2={200} stroke="#d6b04a" strokeWidth={6} />
          <g transform={`translate(-480 200) rotate(${14 * k})`}>
            <path d="M -180 0 Q 0 80 180 0 Z" fill="#c9a24a" />
            <Banknote x={0} y={-60} s={0.9} rot={-6} />
          </g>
          <g transform={`translate(480 200) rotate(${14 * k})`}>
            <path d="M -180 0 Q 0 80 180 0 Z" fill="#c9a24a" />
            <CreditCard x={0} y={-80} s={0.8} rot={8} cracked={ease(f, d * 0.5, d * 0.6)} />
          </g>
        </g>
        <circle r={22} fill="#e8c35a" />
      </g>
      <Badge x={960} y={110} title="BY LUNCH" frame={f} start={2} />
      <BigText x={480} y={980} text="$20" frame={f} start={d * 0.55} size={110} color="#7dffb0" />
      <BigText x={1440} y={980} text="DECLINED" frame={f} start={d * 0.62} size={90} color="#ff5a4f" />
    </g>
  );
};

// ---------------------------------------------------------------- garage across the street (Frank)
export const GarageSet: React.FC<{ f: number; tone?: 'dusk' | 'night' | 'morning'; open?: number; children?: React.ReactNode }> = ({ f, tone = 'dusk', open = 1, children }) => (
  <StreetSet f={f} tone={tone === 'morning' ? 'morning' : tone} seed={31} lamps={false}>
    {/* house */}
    <rect x={560} y={330} width={800} height={460} fill="#b48a6a" />
    <path d="M 520 340 L 960 120 L 1400 340 Z" fill="#6a3a2a" />
    <Antenna x={1150} y={215} h={175} f={f} />
    <Window x={640} y={420} w={180} h={150} sky={tone === 'morning' ? '#a8d4e6' : '#ffd88a'} />
    {/* garage opening with warm light */}
    <rect x={900} y={460} width={400} height={330} fill="#2a1d18" />
    <rect x={900} y={460} width={400} height={330} fill="#ffcf6a" opacity={0.55 * open} />
    <rect x={900} y={460} width={400} height={330 * (1 - open)} fill="#8a6a5a" />
    {Array.from({ length: Math.round(6 * (1 - open)) }).map((_, i) => <rect key={i} x={900} y={470 + i * 52} width={400} height={4} fill="#000" opacity={0.15} />)}
    {open > 0.3 && (
      <g>
        <rect x={960} y={640} width={280} height={20} fill="#6a4a2a" />
        <rect x={975} y={660} width={16} height={130} fill="#6a4a2a" />
        <rect x={1210} y={660} width={16} height={130} fill="#6a4a2a" />
        <Radio x={1100} y={640} s={0.5} f={f} ham />
      </g>
    )}
    <ellipse cx={1100} cy={800} rx={420} ry={40} fill="#ffcf6a" opacity={0.12 * open} />
    {children}
  </StreetSet>
);

// ---------------------------------------------------------------- s04 Frank teaser
export const FrankTeaser: React.FC<SceneProps> = ({ f, d }) => (
  <GarageSet f={f} tone="dusk">
    <Frank x={1020} y={800} frame={f} scale={0.62} arms="hold" mouth={talk(f, d, 0.55, 0.95)} look={1} />
    <Badge x={960} y={110} title="DAY 4" frame={f} start={2} />
    <Badge x={540} y={880} title="FRANK · 71" frame={f} start={d * 0.42} color="#f5b82e" />
  </GarageSet>
);

// ---------------------------------------------------------------- s05 the day-38 text
export const Day38Tease: React.FC<SceneProps> = ({ f, d }) => (
  <PhoneCU f={f} bg="#1e1a30" time="3:12" off={false}>
    <rect x={0} y={0} width={348} height={728} fill="#141a2e" />
    <text x={174} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={300} fontSize={88} fill="#fff">3:12</text>
    <g opacity={ease(f, d * 0.3, d * 0.36)}>
      <rect x={20} y={300} width={308} height={110} rx={22} fill="#f2f1f7" opacity={0.95} />
      <rect x={36} y={322} width={60} height={60} rx={14} fill="#46e08a" />
      <rect x={110} y={330} width={160} height={16} rx={8} fill="#1a1824" opacity={0.8} />
      <rect x={110} y={360} width={190} height={12} rx={6} fill="#4a4858" opacity={0.5} />
      <rect x={110} y={382} width={120} height={12} rx={6} fill="#4a4858" opacity={0.5} />
    </g>
    <text x={174} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#fff" opacity={ease(f, d * 0.55, d * 0.6)}>?</text>
    <Badge x={960} y={110} title="DAY 38" frame={f} start={2} color="#46e08a" />
  </PhoneCU>
);

// ---------------------------------------------------------------- s06 title
export const Title: React.FC<SceneProps> = ({ f, d }) => {
  const glitch = Math.floor(f / 3) % 7 === 0 ? 8 : 0;
  return (
    <g>
      <rect width={W} height={H} fill="#0b0a14" />
      <g opacity={0.6}>
        <NetMap f={f} alive={1 - ease(f, 0, d * 0.5)} seed={9} />
      </g>
      <g transform={`translate(${glitch} 0)`}>
        <BigText x={960} y={430} text="WHAT IF THE INTERNET" frame={f} start={4} size={92} color="#fff" />
        <BigText x={960} y={580} text="DIED TOMORROW?" frame={f} start={14} size={130} color="#ff4a3d" />
      </g>
      <Badge x={960} y={800} title="HOUR BY HOUR" frame={f} start={d * 0.6} color="#69d2ff" />
    </g>
  );
};

// ---------------------------------------------------------------- s07 alarm
export const Alarm: React.FC<SceneProps> = ({ f, d }) => {
  const up = f > d * 0.45;
  const ring = !up && f > d * 0.05;
  return (
    <BedroomSet f={f} clock="7:00">
      {!up ? (
        <InBed f={f} x={420} y={840} eyes={f > d * 0.2 ? 'normal' : 'closed'} />
      ) : (
        <>
          <Bed x={420} y={840} />
          <Hero x={760} y={900} frame={f} arms="hold" holding="phone" mouth="flat" look={0.4} eyes="sleep" />
        </>
      )}
      {ring &&
        [0, 1, 2].map((i) => {
          const k = ((f / 10 + i / 3) % 1);
          return <circle key={i} cx={1075} cy={690} r={20 + k * 90} fill="none" stroke="#ffe08a" strokeWidth={5 * (1 - k)} opacity={1 - k} />;
        })}
      <Badge x={960} y={110} title="DAY 1" value="7:00 AM" frame={f} start={2} />
      {up && <Badge x={1500} y={300} title="CLOCK: STILL WORKS" frame={f} start={d * 0.6} color="#46e08a" scale={0.8} />}
    </BedroomSet>
  );
};

// ---------------------------------------------------------------- s08 refresh / restart
export const Refresh: React.FC<SceneProps> = ({ f, d }) => {
  const restart = f > d * 0.62;
  const pull = f > d * 0.3 && f < d * 0.62;
  return (
    <PhoneCU f={f} time="7:02" screen={restart ? '#000' : '#f2f1f7'}>
      {!restart ? (
        <g>
          <rect x={0} y={0} width={348} height={728} fill="#f2f1f7" />
          <text x={30} y={130} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#1a1824">Messages</text>
          {pull && <Spinner x={174} y={200} r={26} f={f} color="#6a6880" />}
          <text x={174} y={pull ? 300 : 260} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#8a8898">No new messages</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={0.35}>
              <circle cx={60} cy={(pull ? 380 : 340) + i * 90} r={28} fill="#cfcfd8" />
              <rect x={104} y={(pull ? 366 : 326) + i * 90} width={190} height={14} rx={7} fill="#cfcfd8" />
              <rect x={104} y={(pull ? 388 : 348) + i * 90} width={130} height={10} rx={5} fill="#dfdfe6" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <circle cx={174} cy={330} r={46} fill="none" stroke="#fff" strokeWidth={10} />
          <rect x={169} y={270} width={10} height={60} rx={5} fill="#fff" />
          <rect x={74} y={460} width={200} height={8} rx={4} fill="#333" />
          <rect x={74} y={460} width={200 * ease(f, d * 0.65, d * 0.95)} height={8} rx={4} fill="#fff" />
        </g>
      )}
      <Badge x={960} y={110} title={restart ? 'RESTART. OBVIOUSLY.' : 'REFRESH'} frame={f} start={restart ? d * 0.62 : 2} scale={0.9} />
    </PhoneCU>
  );
};

// ---------------------------------------------------------------- s09 no signal, call fails
export const NoSignal: React.FC<SceneProps> = ({ f, d }) => {
  const calling = f > d * 0.4;
  return (
    <g>
      <Room wall="#4d7c78" floor="#6b4a3a" />
      <Window x={1180} y={210} w={300} h={300} sky="#a8d4e6" />
      <Hero x={1330} y={900} frame={f} arms="hold" holding="phone" mouth={calling ? 'o' : 'flat'} eyes={f > d * 0.75 ? 'wide' : 'normal'} look={-0.6} facing={-1} />
      <g transform="translate(330 330)">
        <g opacity={ease(f, 4, 10)}><WifiIcon x={0} y={0} s={1.2} off /></g>
        <g opacity={ease(f, d * 0.12, d * 0.18)} transform="translate(250 30)"><Bars x={0} y={0} s={1.3} off /></g>
        <g opacity={ease(f, d * 0.22, d * 0.28)}>
          <text x={560} y={10} fontFamily={FONT} fontWeight={900} fontSize={80} fill="#fff">5G</text>
          <line x1={550} y1={-60} x2={690} y2={30} stroke="#ff3b30" strokeWidth={12} strokeLinecap="round" />
        </g>
      </g>
      {calling && (
        <g transform="translate(560 640)">
          <BigPhone x={0} y={0} w={240} h={420} f={f} hand={false} rot={-6}>
            <rect width={208} height={388} fill="#1c2236" />
            <circle cx={104} cy={120} r={44} fill="#c95f7d" />
            <text x={104} y={136} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff">M</text>
            <text x={104} y={210} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#fff">Mom</text>
            <text x={104} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={f > d * 0.65 ? '#ff5a4f' : '#aab'}>{f > d * 0.65 ? 'Call Failed' : 'Calling…'}</text>
            <circle cx={104} cy={330} r={28} fill="#ff3b30" />
          </BigPhone>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- s10 everywhere
export const Everywhere: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Sky colors={['#05061a', '#101236', '#1a1440']} id="space10" stars frame={f} />
    <Globe x={960} y={600} r={360} frame={f + 300} id="g10" lights={0} />
    {Array.from({ length: 22 }).map((_, i) => {
      const t0 = d * 0.25 + i * 3;
      const k = ease(f, t0, t0 + 6);
      const a = rnd(i * 3) * Math.PI * 2, rr = rnd(i * 7) * 300;
      const x = 960 + Math.cos(a) * rr, y = 600 + Math.sin(a) * rr * 0.9;
      return (
        <g key={i} opacity={k} transform={`translate(${x} ${y}) scale(${k})`}>
          <circle r={22} fill="#ff3b30" opacity={0.25 + 0.2 * Math.sin(f / 5 + i)} />
          <text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#ff3b30">✕</text>
        </g>
      );
    })}
    <Badge x={960} y={110} title="EVERY COUNTRY. AT ONCE." frame={f} start={d * 0.55} color="#ff4a3d" />
  </g>
);

// ---------------------------------------------------------------- s11 calendar rewind to Oct 2021
export const Rewind2021: React.FC<SceneProps> = ({ f, d }) => {
  const years = ['2026', '2025', '2024', '2023', '2022', '2021'];
  const idx = Math.min(years.length - 1, Math.floor(interpolate(f, [d * 0.1, d * 0.55], [0, years.length - 1], clamp)));
  return (
    <g>
      <rect width={W} height={H} fill="#1e1b30" />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={0} y={((i * 90 + f * 40) % 1200) - 60} width={W} height={6} fill="#fff" opacity={0.05} />)}
      <g transform="translate(960 520)">
        <rect x={-260} y={-300} width={520} height={600} rx={24} fill="#f2ead8" />
        <rect x={-260} y={-300} width={520} height={150} rx={24} fill="#d9452b" />
        <rect x={-260} y={-190} width={520} height={40} fill="#d9452b" />
        <text x={0} y={-200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff">{idx === years.length - 1 ? 'OCTOBER' : '· · ·'}</text>
        <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={230} fill="#2a2638">{idx === years.length - 1 ? '4' : ''}</text>
        <text x={0} y={220} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#d9452b">{years[idx]}</text>
      </g>
      <BigText x={960} y={980} text="IT ALREADY HAPPENED" frame={f} start={d * 0.6} size={76} color="#f5b82e" />
    </g>
  );
};

// ---------------------------------------------------------------- s12 three apps vanish
export const AppsVanish: React.FC<SceneProps> = ({ f, d }) => {
  const apps: [string, string][] = [['#3b5bdb', 'FACEBOOK'], ['#c2418f', 'INSTAGRAM'], ['#2fb35a', 'WHATSAPP']];
  return (
    <g>
      <rect width={W} height={H} fill="#141224" />
      <g opacity={0.55}>
        <NetMap f={f} alive={0.9} seed={21} />
      </g>
      {apps.map(([c, n], i) => {
        const t0 = d * 0.35 + i * 6;
        const k = 1 - ease(f, t0, t0 + 10);
        const x = 560 + i * 400;
        return (
          <g key={n} transform={`translate(${x} 470) scale(${0.6 + 0.4 * k})`} opacity={k}>
            <rect x={-110} y={-110} width={220} height={220} rx={52} fill={c} />
            <rect x={-110} y={-110} width={220} height={110} rx={52} fill="#fff" opacity={0.12} />
            <text x={0} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">{n}</text>
            {k < 1 && Array.from({ length: 10 }).map((_, j) => {
              const a = (j / 10) * Math.PI * 2;
              return <rect key={j} x={Math.cos(a) * (1 - k) * 260} y={Math.sin(a) * (1 - k) * 260} width={30} height={30} fill={c} opacity={k} />;
            })}
          </g>
        );
      })}
      <Counter x={960} y={110} title="HOURS OFFLINE" from={0} to={6} frame={f} start={d * 0.5} dur={d * 0.35} color="#ff4a3d" prefix="~" />
      <Badge x={960} y={900} title="ONE ROUTINE COMMAND" frame={f} start={d * 0.7} color="#f5b82e" />
    </g>
  );
};

// ---------------------------------------------------------------- s13 badge doesn't open the door
export const BadgeDenied: React.FC<SceneProps> = ({ f, d }) => {
  const tap = d * 0.4;
  const bounce = f > tap ? Math.max(0, 1 - (f - tap) / 20) * Math.sin((f - tap) / 2) * 30 : 0;
  return (
    <g>
      <rect width={W} height={H} fill="#9aa6b8" />
      {/* glass office facade */}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={i * 250 - 40} y={0} width={230} height={820} fill="#6f8aa6" opacity={0.6} />
      ))}
      <Ground y={820} color="#7a7f8a" />
      <rect x={760} y={360} width={400} height={460} fill="#24364a" />
      <rect x={765} y={365} width={193} height={455} fill="#7fb6d6" opacity={0.35} />
      <rect x={962} y={365} width={193} height={455} fill="#7fb6d6" opacity={0.35} />
      <rect x={1200} y={560} width={60} height={90} rx={8} fill="#2a2833" />
      <circle cx={1230} cy={590} r={14} fill={f > tap ? '#ff3b30' : '#ffcf6a'} />
      {f > tap && <circle cx={1230} cy={590} r={34} fill="#ff3b30" opacity={0.3 * (Math.floor(f / 6) % 2)} />}
      <Woman seed={22} x={1330 + bounce} y={960} frame={f} arms={f > tap - 10 && f < tap + 14 ? 'point' : 'down'} facing={-1} eyes={f > tap ? 'wide' : 'normal'} mouth={f > tap ? 'o' : 'flat'} scale={0.95} look={-1} />
      <Person x={1640} y={980} frame={f} hair="spiky" shirt="#4f7fc9" facing={-1} arms="hips" mouth="sad" scale={0.95} />
      <Badge x={960} y={110} title="ACCESS DENIED" frame={f} start={tap + 2} color="#ff3b30" />
      <Badge x={500} y={300} title="NEW YORK TIMES, 2021" frame={f} start={6} color="#cfd6e6" scale={0.7} />
    </g>
  );
};

// ---------------------------------------------------------------- s14 the map is gone
export const MapGone: React.FC<SceneProps> = ({ f, d }) => {
  const wipe = ease(f, d * 0.35, d * 0.75);
  return (
    <g>
      <rect width={W} height={H} fill="#e9e3d0" />
      {Array.from({ length: 9 }).map((_, i) => <rect key={`h${i}`} x={0} y={70 + i * 120} width={W} height={34} fill="#fff" stroke="#cfc6ae" strokeWidth={3} />)}
      {Array.from({ length: 12 }).map((_, i) => <rect key={`v${i}`} x={60 + i * 165} y={0} width={34} height={H} fill="#fff" stroke="#cfc6ae" strokeWidth={3} />)}
      {Array.from({ length: 14 }).map((_, i) => {
        const gone = rnd(i * 5) < wipe;
        return (
          <g key={i} opacity={gone ? 0 : 1}>
            <rect x={120 + rnd(i) * 1600} y={110 + rnd(i + 30) * 820} width={150} height={36} rx={8} fill="#2c6bd1" />
            <text x={195 + rnd(i) * 1600} y={136 + rnd(i + 30) * 820} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill="#fff">{['BANK', 'SHOP', 'HOME', 'CAFE', 'SCHOOL', 'MOM', 'WORK'][i % 7]}</text>
          </g>
        );
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const x = ((f * (2 + i) * (1 - wipe) + i * 330) % 2000) - 40;
        return <rect key={i} x={x} y={77 + (i % 4) * 240} width={40} height={20} rx={5} fill={['#d9452b', '#f5b82e', '#4fa3a5'][i % 3]} />;
      })}
      {wipe > 0.6 && Array.from({ length: 6 }).map((_, i) => (
        <text key={i} x={300 + i * 260} y={500 + Math.sin(f / 9 + i) * 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#d9452b" opacity={ease(f, d * 0.75, d * 0.8)}>?</text>
      ))}
      <BigText x={960} y={560} text="THE MAP IS GONE" frame={f} start={d * 0.62} size={120} color="#ff4a3d" />
    </g>
  );
};

// ---------------------------------------------------------------- s15 phones to the sky
export const PhonesUp: React.FC<SceneProps> = ({ f, d }) => (
  <StreetSet f={f} tone="morning">
    <Car x={1600} y={880} color="#4fa3a5" />
    <Folks f={f} n={9} x0={60} x1={1860} y={900} rows={2} s={0.66} seed={3} arms="up" holding="phone" mouth="o" look={0} skip={[4]} />
    <Hero x={960} y={980} frame={f} arms={f > d * 0.5 ? 'up' : 'hold'} holding="phone" mouth={f > d * 0.7 ? 'flat' : 'o'} look={0} scale={0.8} />
    <Badge x={960} y={110} title="8:00 AM" frame={f} start={2} />
    <Badge x={1500} y={300} title="HAS NEVER HELPED" frame={f} start={d * 0.75} color="#f5b82e" scale={0.8} />
  </StreetSet>
);

// ---------------------------------------------------------------- cafe interior
export const CafeSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Room wall="#3f6b66" floor="#5a3f33" />
    <rect x={1360} y={150} width={380} height={300} rx={10} fill="#1c1a28" />
    <text x={1550} y={210} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#f2ead8">MENU</text>
    {['LATTE  4.50', 'FLAT WHITE  4', 'CROISSANT  3', 'TEA  2.50'].map((m, i) => (
      <text key={m} x={1550} y={270 + i * 44} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={26} fill="#cfc8b8">{m}</text>
    ))}
    {[300, 700, 1100].map((x) => (
      <g key={x}>
        <line x1={x} y1={0} x2={x} y2={110} stroke="#1d1a2a" strokeWidth={3} />
        <circle cx={x} cy={120} r={22} fill="#ffe3a0" />
        <circle cx={x} cy={120} r={60} fill="#ffe3a0" opacity={0.12} />
      </g>
    ))}
    <rect x={120} y={260} width={160} height={200} rx={8} fill="#6a4a3a" />
    <rect x={150} y={290} width={100} height={140} rx={6} fill="#c9a27a" />
    <Woman seed={7} x={700} y={780} frame={f} scale={0.85} arms="hold" hair="pony" shirt="#e8a33d" />
    {/* counter in front of the barista */}
    <rect x={300} y={640} width={920} height={300} fill="#7a5236" />
    <rect x={280} y={620} width={960} height={30} rx={6} fill="#9a6a46" />
    <rect x={380} y={560} width={70} height={60} rx={8} fill="#3a3a44" />
    <rect x={392} y={572} width={46} height={20} rx={3} fill="#9fd0ff" opacity={0.6} />
    {children}
  </g>
);

// ---------------------------------------------------------------- s16 card machine error
export const CardError: React.FC<SceneProps> = ({ f, d }) => (
  <CafeSet f={f}>
    <CardTerminal x={960} y={630} s={1} f={f} err={f > d * 0.45} text={f > d * 0.45 ? 'CONNECTION ERROR' : 'PROCESSING …'} />
    <Hero x={1420} y={990} frame={f} arms="forward" facing={-1} mouth={f > d * 0.5 ? 'o' : 'smile'} eyes={f > d * 0.5 ? 'wide' : 'normal'} look={-1} scale={0.95} />
    <Badge x={960} y={110} title="8:20 AM" frame={f} start={2} />
  </CafeSet>
);

// ---------------------------------------------------------------- s17 cash only
export const CashOnly: React.FC<SceneProps> = ({ f, d }) => {
  const drop = ease(f, d * 0.55, d * 0.62);
  return (
    <CafeSet f={f}>
      <CardTerminal x={960} y={630} f={f} err />
      <Hero x={1420} y={990} frame={f} arms="down" facing={-1} mouth="sad" look={-1} scale={0.95} />
      <g transform={`translate(760 ${-200 + 560 * drop}) rotate(${Math.sin(f / 6) * 3 * drop})`}>
        <line x1={-120} y1={-220} x2={-120} y2={-60} stroke="#2a2638" strokeWidth={4} />
        <line x1={120} y1={-220} x2={120} y2={-60} stroke="#2a2638" strokeWidth={4} />
        <Sign x={0} y={0} w={420} h={130} text="CASH ONLY" size={64} />
      </g>
      <Badge x={960} y={110} title="CARDS NEED THE INTERNET" frame={f} start={4} color="#69d2ff" scale={0.9} />
    </CafeSet>
  );
};

// ---------------------------------------------------------------- s18 wallet
export const WalletScene: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#3a2a22" />
    <ellipse cx={960} cy={600} rx={700} ry={360} fill="#ffcf8a" opacity={0.1} />
    <Wallet x={960} y={620} s={1.6} open={ease(f, d * 0.15, d * 0.3)} />
    {f > d * 0.35 && <Coin x={1420} y={820} r={60} label="1" />}
    {f > d * 0.42 && <Coin x={1560} y={760} r={60} label="1" />}
    <Counter x={960} y={110} title="CASH ON YOU" from={0} to={2} frame={f} start={d * 0.35} dur={d * 0.15} prefix="$" color="#f5b82e" />
  </g>
);

// ---------------------------------------------------------------- s19 ATM line
export const AtmLine: React.FC<SceneProps> = ({ f, d }) => (
  <StreetSet f={f} tone="morning" seed={18} lamps={false}>
    <rect x={1500} y={300} width={420} height={490} fill="#6a6a7a" />
    <ATM x={1700} y={790} s={1} f={f} out />
    {/* single-file queue, front person nearest the ATM */}
    {Array.from({ length: 9 }).map((_, i) => {
      const x = 1450 - i * 160;
      const y = 900 + (i % 2) * 6;
      const p = { x, y, frame: f, scale: 0.68, facing: 1 as const, look: 1, phase: i, mouth: i % 3 ? ('flat' as const) : ('sad' as const), arms: i % 4 === 1 ? ('hips' as const) : i % 4 === 2 ? ('hold' as const) : ('down' as const), holding: i % 4 === 2 ? ('phone' as const) : undefined };
      return i % 2 ? <Woman key={i} seed={i + 40} {...p} /> : <Person key={i} hair={(['spiky', 'none', 'curly'] as const)[i % 3]} shirt={['#4f7fc9', '#e07a4f', '#5fb36b', '#d9c25a'][i % 4]} {...p} />;
    })}
    <Counter x={480} y={120} title="PEOPLE IN LINE" from={0} to={40} frame={f} start={d * 0.4} dur={d * 0.4} color="#f5b82e" />
  </StreetSet>
);

// ---------------------------------------------------------------- s20 rule #1
export const CashKing: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#1d3a2a" />
    {Array.from({ length: 18 }).map((_, i) => {
      const y = ((f * (4 + rnd(i) * 4) + rnd(i + 3) * 1400) % 1400) - 200;
      return <Banknote key={i} x={rnd(i * 7) * W} y={y} s={0.45} rot={Math.sin(f / 10 + i) * 30} />;
    })}
    <Hero x={960} y={1000} frame={f} crown arms="cheer" mouth="grin" scale={1.1} />
    <BigText x={960} y={260} text="RULE #1" frame={f} start={6} size={90} color="#f5b82e" />
    <BigText x={960} y={390} text="PAPER MONEY = RICH" frame={f} start={d * 0.5} size={100} color="#7dffb0" />
  </g>
);

void Table; void Plant; void Road; void Buildings; void Ground; void StatusBar; void Bubble; void Notif;
