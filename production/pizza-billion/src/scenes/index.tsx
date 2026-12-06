// «Пицца за миллиард» — Shorts 9:16 for Quantum Capital. One component per script.json id + screen-space Overlay.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Hero, Person } from '../lib/Person';
import { P, Sky, Sun, Ground, Room, Window, Table, Palm, Door, Plant, Spot, Lamp, Cloud, FONT, clamp, ease, slam } from '../lib/World';
import { Pizza, PizzaBox, Coin, CoinRain, CoinPile, Monitor, Chart, Thought, Tag } from '../lib/Money';
import { ST, SC, LEAD, FPS, wordsOf, atWord } from '../timeline';
import { SW, SH } from '../format';

export type SceneProps = { f: number; d: number };

// ---------------------------------------------------------------- shared backdrops
const Stage: React.FC<{ f: number; tint?: string }> = ({ f, tint = '#2a1d3f' }) => (
  <g>
    <defs>
      <radialGradient id="stageG" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stopColor={tint} />
        <stop offset="1" stopColor="#0b0912" />
      </radialGradient>
    </defs>
    <rect x={-200} y={-200} width={2400} height={1500} fill="url(#stageG)" />
    {Array.from({ length: 18 }).map((_, i) => (
      <circle key={i} cx={620 + ((i * 97) % 700)} cy={180 + ((i * 53) % 500) + Math.sin(f / 30 + i) * 8} r={2 + (i % 3)} fill="#ffd36a" opacity={0.25 + 0.2 * Math.sin(f / 15 + i)} />
    ))}
    <rect x={-200} y={860} width={2400} height={400} fill="#120e1c" />
    <ellipse cx={960} cy={870} rx={420} ry={40} fill="#ffd36a" opacity={0.08} />
  </g>
);

const Desk: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => (
  <g>
    <Table x={x - 210} y={y} w={420} color="#6e4a33" />
    {children}
  </g>
);

const Kitchen: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Room wall="#3f5f73" floor="#6b4a3a" />
    <Window x={1020} y={250} w={240} h={260} sky="#9fd0e0" />
    <Palm x={1180} y={560} s={0.5} color="#2f6a4a" frame={f} />
    <Plant x={700} y={850} s={0.9} />
    <Lamp x={760} y={600} on />
  </g>
);

// ---------------------------------------------------------------- s01 hook: two glowing pizzas, slices vanish
const S01: React.FC<SceneProps> = ({ f, d }) => {
  const eat = Math.floor(interpolate(f, [d * 0.62, d * 0.95], [0, 8], clamp));
  return (
    <g>
      <Stage f={f} />
      <Spot x={960} y={300} w={520} opacity={0.3} />
      <Hero x={960} y={860} frame={f} scale={1} arms="hold" holding="pizza" mouth={eat > 0 ? 'grin' : 'o'} eyes={eat > 0 ? 'normal' : 'wide'} look={0.6} />
      <Desk x={960} y={880}>
        <PizzaBox x={820} y={760} w={160} open={1} missing={eat} glow />
        <PizzaBox x={1100} y={760} w={160} open={1} missing={Math.max(0, eat - 3)} glow />
      </Desk>
      <CoinRain f={f} start={4} x0={660} x1={1260} n={26} />
    </g>
  );
};

// ---------------------------------------------------------------- s02 Florida, May 2010: hero walks in, dreams of pizza
const S02: React.FC<SceneProps> = ({ f, d }) => {
  const stop = d * 0.45;
  const x = interpolate(f, [0, stop], [760, 960], clamp);
  const walking = f < stop;
  return (
    <g>
      <Sky colors={P.day} id="flSky" frame={f} clouds={5} />
      <Sun x={1180} y={200} r={70} />
      <Cloud x={780} y={260} s={0.8} />
      <Ground y={830} color="#d9c18a" />
      <rect x={-100} y={760} width={2200} height={70} fill="#4fb3c9" opacity={0.9} />
      <rect x={-100} y={760} width={2200} height={6} fill="#fff" opacity={0.5} />
      <Palm x={700} y={840} s={0.9} color="#2f6a4a" frame={f} />
      <Palm x={1230} y={850} s={1.05} color="#2a5f42" frame={f + 20} />
      <Hero x={x} y={880} frame={f} walk={walking ? 1 : 0} arms={walking ? 'down' : 'hips'} mouth={walking ? 'smile' : 'o'} look={0.3} />
      <Thought x={x + 120} y={420} f={f} start={stop - 6} r={95}>
        <Pizza x={0} y={0} r={62} tilt={0.6} spin={f * 0.6} />
      </Thought>
    </g>
  );
};

// ---------------------------------------------------------------- s03 strange internet coins nobody wants
const S03: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Kitchen f={f} />
    <Desk x={1000} y={900}>
      <Monitor x={1000} y={770} sw={250} sh={160} glow="#f7b733">
        {[0, 1, 2].map((i) => (
          <Coin key={i} x={60 + i * 65} y={80 + Math.sin(f / 10 + i) * 10} r={26} spin={f / 40 + i * 0.2} />
        ))}
      </Monitor>
    </Desk>
    <Hero x={850} y={900} frame={f} arms={f > d * 0.5 ? 'up' : 'hold'} holding={f > d * 0.5 ? 'none' : 'coin'} mouth={f > d * 0.5 ? 'flat' : 'smile'} look={0.8} />
    {f > d * 0.5 &&
      [0, 1, 2, 3].map((i) => (
        <Coin key={i} x={760 + i * 70} y={420 + Math.sin(f / 9 + i * 1.7) * 18} r={24} spin={f / 25 + i * 0.3} opacity={ease(f, d * 0.5 + i * 3, d * 0.5 + i * 3 + 8)} />
      ))}
    {f > d * 0.72 && <Tag x={1000} y={560} text="1 ₿ ≈ $0,004" color="#7c6fd6" size={30} />}
  </g>
);

// ---------------------------------------------------------------- s04 forum post, four days of silence
const POST = 'Отдам 10 000 ₿ за 2 пиццы';
const S04: React.FC<SceneProps> = ({ f, d }) => {
  const typed = Math.floor(interpolate(f, [6, d * 0.38], [0, POST.length], clamp));
  const second = f > d * 0.55;
  const cursor = Math.floor(f / 8) % 2 === 0;
  return (
    <g>
      <Kitchen f={f} />
      <rect x={-100} y={-100} width={2200} height={1300} fill="#0b0912" opacity={second ? 0.25 : 0.55} />
      <Desk x={960} y={980}>
        <Monitor x={960} y={840} sw={500} sh={330}>
          <rect x={0} y={0} width={500} height={44} fill="#2b3a55" />
          <text x={18} y={30} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#cfd8ea">
            bitcointalk · форум
          </text>
          <rect x={18} y={64} width={464} height={150} rx={8} fill="#18202f" stroke="#3a4a68" strokeWidth={2} />
          <text x={34} y={112} fontFamily={FONT} fontWeight={800} fontSize={27} fill="#fff">
            {POST.slice(0, Math.min(typed, 12))}
          </text>
          <text x={34} y={156} fontFamily={FONT} fontWeight={800} fontSize={27} fill="#f7b733">
            {typed > 12 ? POST.slice(12, typed) : ''}
            {typed < POST.length && cursor ? '|' : ''}
          </text>
          <text x={34} y={198} fontFamily={FONT} fontWeight={600} fontSize={18} fill="#8fa0bf">
            18 мая 2010
          </text>
          {f > d * 0.42 && (
            <text x={250} y={270} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#ff6a5a" opacity={ease(f, d * 0.42, d * 0.42 + 6)}>
              Ответов: 0
            </text>
          )}
        </Monitor>
      </Desk>
      {second && (
        <g>
          <Hero x={1150} y={1000} frame={f} scale={0.95} arms="hips" mouth="sad" eyes={Math.floor(f / 20) % 3 === 0 ? 'closed' : 'normal'} look={-0.7} facing={-1} />
          {/* crickets */}
          {[0, 1].map((i) => (
            <text key={i} x={760 + i * 90} y={600 - ((f + i * 20) % 40) * 1.2} fontFamily={FONT} fontWeight={700} fontSize={30} fill="#9fe6ff" opacity={0.7 * (1 - ((f + i * 20) % 40) / 40)}>
              кри-кри
            </text>
          ))}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- s05 delivery: door, courier, two pizzas, $41
const S05: React.FC<SceneProps> = ({ f, d }) => {
  const open = ease(f, 6, 20);
  const cut = d * 0.55;
  if (f < cut) {
    const cx = interpolate(f, [12, cut * 0.7], [1090, 1010], clamp);
    return (
      <g>
        <Kitchen f={f} />
        <Door x={1040} y={850} color="#7a4a35" open={open} />
        <Person x={cx} y={880} frame={f} walk={f < cut * 0.7 && f > 12 ? 1 : 0} facing={-1} cap="#d9452b" shirt="#d9452b" pants="#2a2a36" arms="forward" mouth="smile" phase={2} />
        <PizzaBox x={cx - 95} y={720} w={140} open={0} />
        <PizzaBox x={cx - 95} y={700} w={140} open={0} />
        <Hero x={800} y={890} frame={f} arms={f > cut * 0.5 ? 'cheer' : 'down'} mouth={f > cut * 0.5 ? 'grin' : 'o'} eyes={f > cut * 0.5 ? 'hearts' : 'wide'} look={0.8} />
      </g>
    );
  }
  const g = f - cut;
  return (
    <g>
      <Kitchen f={f} />
      <Hero x={960} y={880} frame={f} arms="hold" holding="pizza" mouth="grin" eyes={g > 30 ? 'closed' : 'normal'} blush />
      <Desk x={960} y={900}>
        <PizzaBox x={820} y={780} w={160} open={ease(g, 0, 10)} missing={1} />
        <PizzaBox x={1100} y={780} w={160} open={ease(g, 4, 14)} />
      </Desk>
    </g>
  );
};

// ---------------------------------------------------------------- s06 price of the pizzas climbs (chart)
const PTS: [number, number][] = [
  [0, 0.02], [0.18, 0.03], [0.3, 0.12], [0.38, 0.09], [0.5, 0.26], [0.6, 0.2], [0.7, 0.55], [0.78, 0.4], [0.88, 0.62], [1, 0.95],
];
const S06: React.FC<SceneProps> = ({ f, d }) => {
  const t13 = atWord('s06', 'тринадцат', d * 0.4);
  const t17 = atWord('s06', 'семнадцат', d * 0.72);
  const k = interpolate(f, [0, t13, t17, d], [0, 0.4, 0.75, 0.88], clamp);
  return (
    <g>
      <Stage f={f} tint="#12324a" />
      <Chart x={680} y={760} w={560} h={430} k={k} pts={PTS} />
      <Hero x={820} y={900} frame={f} arms="hold" holding="pizza" mouth={f > t17 ? 'o' : 'smile'} eyes={f > t13 ? 'wide' : 'normal'} look={0.9} />
      <Desk x={1080} y={920}>
        <PizzaBox x={1080} y={800} w={190} open={1} missing={2} glow />
      </Desk>
      {f > t13 && <CoinRain f={f} start={t13} x0={700} x1={1240} n={f > t17 ? 22 : 10} />}
    </g>
  );
};

// ---------------------------------------------------------------- s07 December 2024: one billion
const S07: React.FC<SceneProps> = ({ f, d }) => {
  const tb = atWord('s07', 'миллиард', d * 0.75);
  return (
    <g>
      <Stage f={f} tint={f > tb ? '#4a3208' : '#2a1d3f'} />
      <Spot x={960} y={260} w={600} opacity={f > tb ? 0.45 : 0.25} />
      <Hero x={960} y={880} frame={f} arms={f > tb ? 'up' : 'hold'} holding={f > tb ? 'none' : 'pizza'} mouth="o" eyes="wide" sweat={f > tb} />
      <Desk x={960} y={900}>
        <PizzaBox x={820} y={780} w={160} open={1} missing={4} glow />
        <PizzaBox x={1100} y={780} w={160} open={1} missing={6} glow />
        <CoinPile x={960} y={800} k={0.45 * ease(f, tb, tb + 30)} w={340} />
      </Desk>
      <CoinRain f={f} start={0} x0={640} x1={1280} n={f > tb ? 40 : 14} speed={f > tb ? 13 : 8} />
    </g>
  );
};

// ---------------------------------------------------------------- s08 no regrets: the pizza proved bitcoin is money
const S08: React.FC<SceneProps> = ({ f, d }) => {
  const morph = ease(f, d * 0.62, d * 0.78);
  return (
    <g>
      <Kitchen f={f} />
      <Hero x={940} y={880} frame={f} arms="hold" holding={morph > 0.5 ? 'coin' : 'pizza'} mouth="smile" look={0.4} />
      {/* big pizza turning into a coin above */}
      <g opacity={ease(f, d * 0.45, d * 0.52)}>
        <g opacity={1 - morph}>
          <Pizza x={960} y={440} r={80} tilt={0.9} spin={f * 0.8} glow />
        </g>
        <Coin x={960} y={440} r={80 * morph + 1} spin={f / 50} opacity={morph} />
      </g>
      {f > d * 0.2 && <Tag x={880} y={470} text="не жалеет" color="#4fa3a5" size={26} />}
    </g>
  );
};

// ---------------------------------------------------------------- s09 your move: dinner or 10 000 coins?
const S09: React.FC<SceneProps> = ({ f, d }) => {
  void d;
  return (
    <g>
      <Stage f={f} tint="#2a2050" />
      <Hero x={960} y={880} frame={f} arms="hips" mouth="flat" look={Math.sin(f / 12)} />
      <Desk x={960} y={900}>
        <PizzaBox x={810} y={780} w={160} open={1} glow />
        <CoinPile x={1110} y={782} k={1} w={170} />
      </Desk>
      <Thought x={960} y={420} f={f} start={4} r={100}>
        <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#7c6fd6">
          ?
        </text>
      </Thought>
    </g>
  );
};

// ---------------------------------------------------------------- s10 final: he ate a billion — and made coins into money
const S10: React.FC<SceneProps> = ({ f, d }) => {
  void d;
  return (
    <g>
      <Stage f={f} tint="#3a2a08" />
      <Spot x={960} y={240} w={560} opacity={0.4} />
      <Hero x={960} y={880} frame={f} arms="hold" holding="coin" mouth="grin" crown={f > 40} look={0.2} />
      <Coin x={960} y={420} r={90} spin={f / 60} />
      <CoinRain f={f} start={10} x0={640} x1={1280} n={16} speed={6} />
    </g>
  );
};

export const MAP: Record<string, React.FC<SceneProps>> = {
  s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10, default: S01,
};

// ================================================================ screen-space overlay (1080x1920): counter, badges, captions
const fmtRu = (n: number) => '$' + Math.round(n).toLocaleString('ru-RU').replace(/ |,/g, ' ');

// price counter value per scene (null = hidden). Values: 10 000 BTC × price (May 2010 ≈ $41; 2013 ≥ $100/BTC → $1M; Dec 2017 ≈ $19.7k → ~$197M; Dec 2024 $100k → $1B)
const priceAt = (id: string, lf: number, d: number): number | null => {
  switch (id) {
    case 's01':
      return 1e9;
    case 's05':
      return lf > d * 0.55 ? 41 : null;
    case 's06': {
      const t13 = atWord('s06', 'тринадцат', d * 0.4);
      const t17 = atWord('s06', 'семнадцат', d * 0.72);
      if (lf < t13) return 41;
      if (lf < t17) return interpolate(lf, [t13, t13 + 18], [41, 1e6], { ...clamp, easing: Easing.out(Easing.cubic) });
      return interpolate(lf, [t17, t17 + 20], [1e6, 1.97e8], { ...clamp, easing: Easing.out(Easing.cubic) });
    }
    case 's07': {
      const tb = atWord('s07', 'миллиард', d * 0.75);
      return interpolate(lf, [tb - 26, tb + 2], [1.97e8, 1e9], { ...clamp, easing: Easing.in(Easing.cubic) });
    }
    case 's08':
    case 's10':
      return 1e9;
    default:
      return null;
  }
};

const BADGES: Record<string, [string, string]> = {
  s02: ['МАЙ 2010', 'ФЛОРИДА'],
  s03: ['БИТКОИН', 'почти ничего не стоит'],
  s09: ['А ТЫ?', 'пиши в комментарии'],
};
const YEAR: Record<string, (lf: number, d: number) => string | null> = {
  s05: () => '22 МАЯ 2010',
  s06: (lf, d) => (lf < atWord('s06', 'тринадцат', d * 0.4) ? '2010' : lf < atWord('s06', 'семнадцат', d * 0.72) ? '2013' : '2017'),
  s07: () => 'ДЕКАБРЬ 2024',
};

const Shadowed: React.FC<{ x: number; y: number; size: number; color?: string; children: React.ReactNode; weight?: number; anchor?: 'middle' | 'start' }> = ({ x, y, size, color = '#fff', children, weight = 900, anchor = 'middle' }) => (
  <g>
    <text x={x + 5} y={y + 7} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill="#000" opacity={0.55}>
      {children}
    </text>
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={color} stroke="#0d0b14" strokeWidth={size * 0.09} paintOrder="stroke">
      {children}
    </text>
  </g>
);

const PriceCard: React.FC<{ v: number; lf: number; year: string | null; pulse: number }> = ({ v, lf, year, pulse }) => {
  const k = slam(lf, 0, 14);
  const big = v >= 1e9;
  const color = big ? '#ffd23f' : v > 1e5 ? '#46e08a' : '#ffffff';
  return (
    <g transform={`translate(${SW / 2} 300) scale(${(0.5 + 0.5 * Math.min(1.2, k)) * (1 + pulse * 0.12)})`}>
      <rect x={-430} y={-120} width={860} height={220} rx={34} fill="#0d0b14" opacity={0.82} />
      <rect x={-430} y={-120} width={860} height={220} rx={34} fill="none" stroke={color} strokeOpacity={0.7} strokeWidth={5} />
      <text x={0} y={-58} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing={4} fill="#cfc8e0">
        {year ? `ЦЕНА 2 ПИЦЦ · ${year}` : 'ЦЕНА 2 ПИЦЦ'}
      </text>
      <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={v >= 1e8 ? 104 : 116} fill={color} style={{ filter: `drop-shadow(0 0 18px ${color}aa)` }}>
        {fmtRu(v)}
      </text>
    </g>
  );
};

const Caption: React.FC<{ id: string; lf: number }> = ({ id, lf }) => {
  const ws = wordsOf(id);
  const t = (lf - LEAD) / FPS;
  // chunks of up to 3 words / 16 chars
  const chunks: { i0: number; i1: number }[] = [];
  let i0 = 0;
  for (let i = 0; i < ws.length; i++) {
    const len = ws.slice(i0, i + 1).reduce((a, w) => a + w[0].length + 1, 0);
    const endSentence = /[.!?:—]$/.test(ws[i][0]);
    if (i - i0 + 1 >= 3 || len > 14 || endSentence || i === ws.length - 1) {
      chunks.push({ i0, i1: i });
      i0 = i + 1;
    }
  }
  const ci = chunks.findIndex((c, j) => t >= ws[c.i0][1] - 0.05 && (j === chunks.length - 1 || t < ws[chunks[j + 1].i0][1] - 0.05));
  if (ci < 0 || t > ws[ws.length - 1][2] + 0.6) return null;
  const c = chunks[ci];
  const words = ws.slice(c.i0, c.i1 + 1);
  const startF = LEAD + ws[c.i0][1] * FPS;
  const k = slam(lf, startF, 8);
  const chars = words.reduce((a, w) => a + w[0].replace(/[—]/g, '').length, 0) + (words.length - 1) * 0.6;
  const size = Math.min(84, 900 / (chars * 0.68));
  return (
    <g transform={`translate(${SW / 2} 1470) scale(${0.7 + 0.3 * Math.min(1.15, k)})`}>
      <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} letterSpacing={1}>
        {words.map((w, j) => {
          const active = t >= w[1] - 0.05 && t < w[2] + 0.1;
          const txt = w[0].replace(/[—]/g, '').toUpperCase();
          return (
            <tspan key={j} fill={active ? '#ffd23f' : '#ffffff'} stroke="#0d0b14" strokeWidth={size * 0.15} paintOrder="stroke" dx={j ? size * 0.22 : 0}>
              {txt}
            </tspan>
          );
        })}
      </text>
    </g>
  );
};

export const Overlay: React.FC = () => {
  const fr = useCurrentFrame();
  let idx = SC.length - 1;
  for (let i = 0; i < SC.length; i++) if (fr < ST[SC[i].id] + SC[i].frames) { idx = i; break; }
  const s = SC[idx];
  const id = s.id;
  const lf = fr - ST[id];
  const d = s.frames;
  const v = priceAt(id, lf, d);
  const prevV = idx > 0 ? priceAt(SC[idx - 1].id, SC[idx - 1].frames - 1, SC[idx - 1].frames) : null;
  const cardIn = prevV === null ? lf : lf + 30; // no re-slam when the card stays on screen
  const tb = id === 's07' ? atWord('s07', 'миллиард', d * 0.75) : -999;
  const pulse = lf >= tb && lf < tb + 14 ? Math.exp(-(lf - tb) / 4) : 0;
  const badge = BADGES[id];
  const year = YEAR[id]?.(lf, d) ?? null;
  // s04: day counter instead of price
  const day = id === 's04' ? Math.min(4, 1 + Math.floor(interpolate(lf, [d * 0.42, d * 0.92], [0, 4], clamp))) : 0;
  // final card
  const endK = id === 's10' ? ease(lf, d - 70, d - 50) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`}>
        {v !== null && endK < 1 && <PriceCard v={v} lf={cardIn} year={year} pulse={pulse} />}
        {badge && (
          <g transform={`translate(${SW / 2} 300) scale(${0.5 + 0.5 * Math.min(1.15, slam(lf, 2, 14))})`}>
            <rect x={-380} y={-100} width={760} height={190} rx={30} fill="#0d0b14" opacity={0.8} />
            <rect x={-380} y={-100} width={760} height={12} rx={6} fill="#ff6a3d" />
            <Shadowed x={0} y={10} size={76}>{badge[0]}</Shadowed>
            <text x={0} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} fill="#cfc8e0">
              {badge[1]}
            </text>
          </g>
        )}
        {id === 's04' && day > 0 && (
          <g transform={`translate(${SW / 2} 300) scale(${0.6 + 0.4 * slam(lf, d * 0.42 + (day - 1) * ((d * 0.5) / 4), 10)})`}>
            <rect x={-300} y={-100} width={600} height={190} rx={30} fill="#0d0b14" opacity={0.82} />
            <Shadowed x={0} y={36} size={110} color="#9fe6ff">{`ДЕНЬ ${day}`}</Shadowed>
          </g>
        )}
        {id === 's01' && lf > 0 && (
          <g opacity={ease(lf, 10, 18)}>
            <Shadowed x={SW / 2} y={500} size={58} color="#fff">САМАЯ ДОРОГАЯ ПИЦЦА</Shadowed>
          </g>
        )}
        {endK > 0 && (
          <g opacity={endK} transform={`translate(${SW / 2} 330) scale(${0.85 + 0.15 * endK})`}>
            <rect x={-460} y={-150} width={920} height={280} rx={40} fill="#0d0b14" opacity={0.85} />
            <rect x={-460} y={-150} width={920} height={280} rx={40} fill="none" stroke="#ffd23f" strokeWidth={5} />
            <Shadowed x={0} y={-20} size={92} color="#ffd23f">QUANTUM</Shadowed>
            <Shadowed x={0} y={78} size={92} color="#ffffff">CAPITAL</Shadowed>
          </g>
        )}
        {endK > 0 && (
          <g opacity={ease(lf, d - 45, d - 35)}>
            <Shadowed x={SW / 2} y={590} size={50} color="#ff6a3d">подпишись — деньги без скуки</Shadowed>
          </g>
        )}
        <Caption id={id} lf={lf} />
      </svg>
    </AbsoluteFill>
  );
};
