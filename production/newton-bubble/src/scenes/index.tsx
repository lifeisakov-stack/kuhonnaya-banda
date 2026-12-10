// Scenes for "Newton vs the Market" — one component per script.json id (variants via props)
import React from 'react';
import { interpolate, staticFile } from 'remotion';
import { rnd } from '../lib/Person';
import { Roma, Tim } from '../lib/QPerson';
import { HostStudio, QCard, CardText, SubscribeBtn, Avatar, StudioBg, RX, TX } from './studio';
import { W, H, FONT, clamp, ease, Hud, Badge, BigText, Counter, Cloud, Sun, slam } from '../lib/World';
import {
  Newton, Gent, NightSky, Parchment, Wall, LondonSkyline, River, Ship, Coin, CoinRain, Share, Scroll, Candle, PropDefs, Bubble, Title, Stamp, Chart,
  GOLD, GOLD_D, INK, PAPER, RED, GREEN, Marker,
} from './props';

export type SceneProps = { f: number; d: number };
type SP = SceneProps;

// ------------------------------------------------------------------ helpers
const Rows: React.FC<{ f: number; n: number; y: number; x0?: number; x1?: number; rows?: number; scale?: number; seed?: number; arms?: any; mouth?: any; eyes?: any; bounce?: number; walk?: number }> = ({
  f, n, y, x0 = -60, x1 = W + 60, rows = 3, scale = 0.62, seed = 1, arms, mouth, eyes, bounce = 0, walk,
}) => {
  const out: React.ReactNode[] = [];
  const per = Math.ceil(n / rows);
  for (let r = rows - 1; r >= 0; r--)
    for (let i = 0; i < per; i++) {
      const id = r * per + i;
      if (id >= n) continue;
      const x = x0 + ((i + 0.5 + (r % 2) * 0.5) / per) * (x1 - x0) + (rnd(id + seed) - 0.5) * 40;
      const yy = y + r * 46;
      const b = bounce ? -Math.abs(Math.sin(f / 5 + id)) * bounce : 0;
      out.push(
        <Gent key={id} seed={id + seed} x={x} y={yy + b} f={f} scale={scale * (1 + r * 0.08)} facing={rnd(id * 2 + seed) > 0.5 ? 1 : -1}
          arms={typeof arms === 'function' ? arms(id) : arms ?? (rnd(id * 5) > 0.6 ? 'up' : 'down')} mouth={mouth} eyes={eyes} walk={walk} />
      );
    }
  return <>{out}</>;
};

const Tree: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -30 0 Q -20 -150 -40 -300 L 40 -300 Q 20 -150 30 0 Z" fill="#3a2a22" />
    <path d="M -10 -260 Q -120 -330 -200 -320 M 10 -260 Q 120 -340 200 -330" stroke="#3a2a22" strokeWidth={22} fill="none" strokeLinecap="round" />
    {Array.from({ length: 14 }).map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const sway = Math.sin(f / 30 + i) * 4;
      return <circle key={i} cx={Math.cos(a) * 190 + sway} cy={-380 + Math.sin(a) * 110} r={110 + rnd(i) * 30} fill={i % 3 ? '#2f5a3a' : '#3c6e46'} />;
    })}
    <circle cx={0} cy={-390} r={170} fill="#36643f" />
    {[[-120, -330], [90, -300], [150, -420], [-60, -450], [20, -330]].map(([ax, ay], i) => (
      <circle key={i} cx={ax} cy={ay} r={16} fill="#d33b2c" />
    ))}
  </g>
);

const Apple: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 18 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#d33b2c" />
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.25} ry={r * 0.15} fill="#fff" opacity={0.5} />
    <path d={`M 0 ${-r} q 4 -10 10 -12`} stroke="#3a2a22" strokeWidth={4} fill="none" />
    <path d={`M 3 ${-r - 6} q 12 -8 18 2 q -10 6 -18 -2 Z`} fill="#4f8a3a" />
  </g>
);

const Frame: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 40} y={-h / 2 - 40} width={w + 80} height={h + 80} rx={10} fill={GOLD_D} />
    <rect x={-w / 2 - 28} y={-h / 2 - 28} width={w + 56} height={h + 56} rx={6} fill={GOLD} />
    <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} fill={GOLD_D} />
    <clipPath id={`fr${x}${y}`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} />
    </clipPath>
    <g clipPath={`url(#fr${x}${y})`}>{children}</g>
  </g>
);

const Desk: React.FC<{ f: number; ledger?: boolean }> = ({ f, ledger = true }) => (
  <g>
    <rect x={260} y={760} width={1400} height={40} rx={8} fill="#6b4226" />
    <rect x={300} y={800} width={60} height={300} fill="#4a2c1a" />
    <rect x={1560} y={800} width={60} height={300} fill="#4a2c1a" />
    {ledger && (
      <g>
        <path d="M 760 760 L 960 740 L 1160 760 L 1160 700 L 960 690 L 760 700 Z" fill={PAPER} stroke="#8a6a3a" strokeWidth={3} />
        <line x1={960} y1={690} x2={960} y2={740} stroke="#8a6a3a" strokeWidth={3} />
        {[0, 1, 2].map((i) => <line key={i} x1={790} x2={930} y1={712 + i * 12} y2={708 + i * 12} stroke="#8a6a3a" strokeWidth={2} />)}
      </g>
    )}
    <Candle x={1380} y={760} f={f} />
    <g transform="translate(560 760)">
      <rect x={-30} y={-50} width={60} height={50} rx={8} fill="#2a2232" />
      <path d={`M 0 -50 Q 40 -150 ${70 + Math.sin(f / 10) * 4} -200`} stroke="#efe6d0" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

// ------------------------------------------------------------------ HOOK
const AppleScene: React.FC<SP> = ({ f, d }) => {
  const fallT = d * 0.3;
  const ay = f < fallT ? -330 + 760 : Math.min(870, 430 + 0.5 * 2.2 * (f - fallT) ** 2);
  return (
    <g>
      <NightSky f={f} id="appleSky" top="#101634" bottom="#47406e" />
      <circle cx={1500} cy={220} r={300} fill="url(#goldGlow)" opacity={0.25} />
      <circle cx={1500} cy={220} r={80} fill="#f3ecd2" />
      <circle cx={1475} cy={200} r={14} fill="#d9d0b0" />
      <circle cx={1520} cy={250} r={10} fill="#d9d0b0" />
      <rect x={-200} y={860} width={W + 400} height={400} fill="#1f3326" />
      <Tree x={700} y={880} f={f} s={1.15} />
      <Newton x={900} y={900} frame={f} scale={1.05} facing={-1} look={-0.3} eyes={f > fallT + 25 ? 'wide' : 'normal'} mouth={f > fallT + 25 ? 'o' : 'smile'} arms={f > fallT + 30 ? 'point' : 'down'} />
      <Apple x={820} y={ay} r={22} />
      {f > fallT + 20 && <path d={`M 820 ${ay - 60} V ${ay - 160}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={4} strokeDasharray="10 10" />}
      {f > d * 0.62 && (
        <g opacity={ease(f, d * 0.62, d * 0.72)}>
          <path d="M 1500 220 m -260 0 a 260 120 0 1 0 520 0 a 260 120 0 1 0 -520 0" fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="12 10" />
          <circle cx={1500 + Math.cos(f / 20) * 260} cy={220 + Math.sin(f / 20) * 120} r={14} fill={GOLD} />
        </g>
      )}
    </g>
  );
};

const Orbits: React.FC<SP> = ({ f, d }) => (
  <g>
    <NightSky f={f} id="orbSky" top="#050818" bottom="#1a1440" stars={200} />
    <circle cx={960} cy={540} r={260} fill="url(#goldGlow)" />
    <circle cx={960} cy={540} r={70} fill="#ffd36a" />
    {[160, 250, 350, 470].map((r, i) => {
      const a = f / (24 + i * 16) + i * 2;
      return (
        <g key={r}>
          <ellipse cx={960} cy={540} rx={r * 1.5} ry={r * 0.7} fill="none" stroke="#9fb2ff" strokeOpacity={0.3} strokeWidth={2} />
          <circle cx={960 + Math.cos(a) * r * 1.5} cy={540 + Math.sin(a) * r * 0.7} r={14 + i * 5} fill={['#c9a27a', '#4f8fd9', '#d9643a', '#e6c78a'][i]} />
        </g>
      );
    })}
    {/* rocket on a ballistic arc */}
    {(() => {
      const k = ease(f, d * 0.15, d * 0.6);
      const x = 120 + k * 1650;
      const y = 980 - Math.sin(k * Math.PI) * 820;
      const ang = Math.atan2(-Math.cos(k * Math.PI) * 820 * Math.PI, 1650) * (180 / Math.PI);
      return (
        <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={k > 0 && k < 1 ? 1 : 0}>
          <path d="M -60 -14 L 30 -14 Q 70 0 30 14 L -60 14 Z" fill="#e8e8f0" />
          <path d="M -60 -14 L -80 -34 L -50 -14 Z M -60 14 L -80 34 L -50 14 Z" fill={RED} />
          <path d={`M -62 -8 L ${-110 - (f % 6) * 6} 0 L -62 8 Z`} fill="#ffb03a" />
        </g>
      );
    })()}
    {/* prism */}
    {f > d * 0.55 && (
      <g opacity={ease(f, d * 0.55, d * 0.65)} transform="translate(1500 860)">
        <line x1={-500} y1={-20} x2={-40} y2={0} stroke="#fff" strokeWidth={8} />
        <path d="M -60 60 L 0 -70 L 60 60 Z" fill="#cfe9ff" fillOpacity={0.35} stroke="#fff" strokeWidth={4} />
        {['#ff4d3d', '#ff9f3d', '#ffe34d', '#4fd18b', '#3db8ff', '#6b5bff', '#b84dff'].map((c, i) => (
          <line key={c} x1={30} y1={0} x2={420} y2={-120 + i * 26} stroke={c} strokeWidth={10} />
        ))}
      </g>
    )}
    <Title y={140} text="F = G·m₁m₂ / r²" f={f} start={d * 0.08} size={60} color={GOLD} />
    <Title x={420} y={300} text="∫ f(x) dx" f={f} start={d * 0.4} size={56} />
  </g>
);

const Portrait: React.FC<SP & { badge?: string; sub?: string; gallery?: boolean; age?: boolean; hosts?: boolean }> = ({ f, d, badge, sub, age, hosts }) => (
  <g>
    <Wall color="#2a2033" floor="#3a2a22" />
    <circle cx={960} cy={420} r={520} fill="url(#goldGlow)" opacity={0.35} />
    <Frame x={960} y={420} w={520} h={560}>
      <rect x={-260} y={-280} width={520} height={560} fill="#1b2a3a" />
      <rect x={-260} y={-280} width={520} height={560} fill="url(#goldGlow)" opacity={0.25} />
      <Newton x={0} y={420} frame={f} scale={1.6} mouth="smile" />
    </Frame>
    {[360, 1560].map((x) => (
      <g key={x}>
        <rect x={x - 40} y={560} width={80} height={300} fill="#4a3a2a" />
        <Candle x={x} y={560} f={f + x} />
      </g>
    ))}
    {badge && <Badge x={960} y={830} title={badge} value={sub} frame={f} start={d * 0.25} color={GOLD} />}
    {hosts && <Roma x={300} y={960} frame={f} scale={1.1} arms="point" look={0.8} eyes="wide" mouth="o" />}
    {hosts && <Tim x={1620} y={960} frame={f} scale={1.1} facing={-1} arms="chin" look={0.8} mouth="smile" />}
    {age && <Counter x={1560} y={260} title="ВОЗРАСТ" from={0} to={77} frame={f} start={d * 0.12} dur={20} color={GOLD} />}
  </g>
);

const CrashHook: React.FC<SP> = ({ f, d }) => (
  <g>
    <Chart f={f} d={d} from={0} to={11} a={0.05} b={0.8} />
    {f > d * 0.55 && <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#redGlow)" opacity={0.35 + 0.15 * Math.sin(f)} />}
    <Stamp x={1350} y={300} text="−£££" f={f} start={Math.round(d * 0.7)} size={90} />
  </g>
);

const NotWar: React.FC<SP> = ({ f, d }) => {
  const k1 = d * 0.05, k2 = d * 0.3, k3 = d * 0.58;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#12101a" />
      {f >= k1 && f < k3 && (
        <g opacity={f < k2 ? 1 : 0.35}>
          {/* cannon */}
          <g transform="translate(560 640)">
            <rect x={-160} y={-40} width={320} height={80} rx={40} fill="#3a3a44" transform="rotate(-12)" />
            <circle cx={-60} cy={60} r={70} fill="#5a3a26" stroke="#2a1a12" strokeWidth={10} />
            {f < k2 && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={200 + i * 40 + (f - k1) * 3} cy={-90 - i * 14} r={40 + i * 10} fill="#8a8494" opacity={0.4} />)}
          </g>
          <Stamp x={560} y={300} text="НЕ ВОЙНА" f={f} start={Math.round(k1 + 10)} color="#cfc8e0" rot={-6} size={64} />
        </g>
      )}
      {f >= k2 && f < k3 && (
        <g>
          {/* roulette */}
          <g transform={`translate(1360 620) rotate(${f * 6})`}>
            <circle r={200} fill="#5a2a1a" />
            {Array.from({ length: 16 }).map((_, i) => (
              <path key={i} d={`M 0 0 L ${Math.cos((i / 16) * 6.283) * 180} ${Math.sin((i / 16) * 6.283) * 180} A 180 180 0 0 1 ${Math.cos(((i + 1) / 16) * 6.283) * 180} ${Math.sin(((i + 1) / 16) * 6.283) * 180} Z`} fill={i % 2 ? '#c8102e' : '#1a1a22'} />
            ))}
            <circle r={60} fill={GOLD_D} />
          </g>
          <Stamp x={1360} y={300} text="НЕ КАЗИНО" f={f} start={Math.round(k2 + 10)} color="#cfc8e0" rot={5} size={64} />
        </g>
      )}
      {f >= k3 && (
        <g>
          <circle cx={960} cy={560} r={420} fill="url(#goldGlow)" opacity={0.5} />
          <Share x={960} y={560} s={2.6 * Math.max(0.01, slam(f, k3, 14))} rot={-4 + Math.sin(f / 20) * 2} label="ОДНА АКЦИЯ" />
        </g>
      )}
    </g>
  );
};

const Promise: React.FC<SP> = ({ f, d }) => (
  <g>
    <Wall color="#1f2433" floor="#2a2230" />
    {/* modern viewer at phone vs Newton silhouette */}
    <rect x={1060} y={180} width={640} height={420} rx={20} fill="#0e1220" stroke="#3a4060" strokeWidth={6} />
    <g transform="translate(1060 180) scale(0.333 0.39)">
      <Chart f={f + 200} d={d} from={0} to={6} a={0} b={0.6} price={false} />
    </g>
    <Tim x={1660} y={960} frame={f} scale={1.05} facing={-1} arms="hips" mouth="smirk" />
    <Roma x={1330} y={970} frame={f} scale={1.1} arms="hold" holding="phone" eyes={f > d * 0.6 ? 'wide' : 'normal'} mouth={f > d * 0.6 ? 'o' : 'smile'} look={0.6} />
    <Newton x={500} y={900} frame={f} scale={1} facing={1} arms="point" mouth="flat" />
    <Badge x={500} y={170} title="1720" frame={f} start={d * 0.1} color={GOLD} />
    <Badge x={1380} y={110} title="СЕЙЧАС" frame={f} start={d * 0.55} color={GREEN} />
    <Title y={1010} text="= ТА ЖЕ ЛОВУШКА" f={f} start={d * 0.65} size={58} color={RED} />
  </g>
);

const GravityPrice: React.FC<SP> = ({ f, d }) => {
  const fallStart = d * 0.45;
  const k = f < fallStart ? 0 : Math.min(1, ((f - fallStart) / 26) ** 2);
  return (
    <g>
      <NightSky f={f} id="gpSky" top="#0c1028" bottom="#2a1e46" />
      <Apple x={560} y={220 + k * 640} r={60} />
      <g transform={`translate(1360 ${220 + k * 640}) rotate(${k * 30})`}>
        <circle r={110} fill="url(#goldGlow)" />
        <text textAnchor="middle" y={40} fontFamily={FONT} fontWeight={900} fontSize={120} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke">£</text>
      </g>
      <rect x={-200} y={930} width={W + 400} height={300} fill="#1a1626" />
      <Title y={150} text="ГРАВИТАЦИЯ" f={f} start={d * 0.08} size={84} color={GOLD} />
      {k > 0 && <path d={`M 960 300 V ${300 + k * 520}`} stroke={RED} strokeWidth={10} markerEnd="" />}
    </g>
  );
};

const TitleCard: React.FC<SP> = ({ f, d }) => (
  <g>
    <NightSky f={f} id="tSky" top="#06081a" bottom="#2a1a3a" stars={220} />
    <CoinRain f={f} n={30} seed={4} speed={7} />
    <circle cx={960} cy={480} r={600} fill="url(#goldGlow)" opacity={0.4 + 0.1 * Math.sin(f / 8)} />
    <Hud>
      <g transform={`translate(960 470) scale(${Math.max(0.01, slam(f, 4, 18))})`}>
        <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={GOLD} stroke={INK} strokeWidth={14} paintOrder="stroke" letterSpacing={6} style={{ filter: 'drop-shadow(0 0 30px #f2c14e88)' }}>
          НЬЮТОН
        </text>
        <text y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke" letterSpacing={4}>
          ПРОТИВ РЫНКА
        </text>
      </g>
      <g opacity={ease(f, 30, 45)}>
        <text x={960} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#cfc8e0" letterSpacing={10}>
          ПУЗЫРЬ ЮЖНЫХ МОРЕЙ · 1720
        </text>
      </g>
    </Hud>
    <Roma x={300} y={1050} frame={f} scale={1.1} arms="up" eyes="wide" mouth="o" look={0.5} />
    <Tim x={1620} y={1050} frame={f} scale={1.1} facing={-1} arms="chin" mouth="smirk" look={0.5} />
  </g>
);

// ------------------------------------------------------------------ ACT 1 — London
const London: React.FC<SP & { variant?: 'dawn' | 'debts' | 'war' }> = ({ f, d, variant = 'dawn' }) => (
  <g>
    <defs>
      <linearGradient id={`lsky${variant}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={variant === 'war' ? '#3a1a1a' : '#2a3a6a'} />
        <stop offset="0.7" stopColor={variant === 'war' ? '#a04a2a' : '#e8a070'} />
        <stop offset="1" stopColor="#f3d29a" />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#lsky${variant})`} />
    <Sun x={1500} y={600} r={120} />
    {[0, 1, 2, 3].map((i) => <Cloud key={i} x={((i * 600 + f * 0.6) % 2400) - 300} y={150 + i * 40} s={1.2} opacity={0.5} color="#ffe0c0" />)}
    <LondonSkyline y={700} color="#3a2a44" lit={0.3} f={f} />
    <River y={760} f={f} />
    <Ship x={300 + f * 0.8} y={820} s={0.55} f={f} />
    <Ship x={1500 - f * 0.5} y={880} s={0.4} f={f} flag="#1d3a8a" />
    {variant === 'dawn' && <Badge x={960} y={120} title="ЛОНДОН" value="1720" frame={f} start={d * 0.1} color={GOLD} />}
    {variant === 'war' && (
      <g>
        {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={200 + i * 170} cy={600 - (f * (1 + i % 3)) % 400} r={60 + (i % 4) * 20} fill="#5a4a4a" opacity={0.35} />)}
        <Badge x={960} y={120} title="ВОЙНА ЗА ИСПАНСКОЕ НАСЛЕДСТВО" frame={f} start={d * 0.08} color={RED} />
        {f > d * 0.55 && Array.from({ length: 18 }).map((_, i) => (
          <Scroll key={i} x={200 + rnd(i) * 1500} y={-200 + Math.min(820 + rnd(i * 3) * 120, (f - d * 0.55 - i * 2) * 26)} s={0.7} rot={rnd(i * 2) * 60 - 30} />
        ))}
      </g>
    )}
  </g>
);

const Debts: React.FC<SP> = ({ f, d }) => (
  <g>
    <Wall color="#3a2a33" floor="#3a2a22" />
    {/* treasury door with a crown */}
    <rect x={760} y={260} width={400} height={600} rx={20} fill="#4a2e1e" stroke="#2a1a12" strokeWidth={10} />
    <path d="M 900 200 L 920 150 L 960 190 L 1000 150 L 1020 200 Z" fill={GOLD} />
    <text x={960} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={GOLD}>КАЗНА</text>
    {/* queue of creditors waving bills */}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 160 + i * 130 + (i > 2 ? 900 : 0) - (i > 2 ? 390 : 0);
      return (
        <g key={i}>
          <Gent seed={i + 20} x={x} y={900} f={f} scale={0.85} arms="up" facing={i > 2 ? -1 : 1} mouth={i % 2 ? 'o' : 'flat'} eyes="angry" />
          <Scroll x={x + (i > 2 ? -50 : 50)} y={560 + Math.sin(f / 5 + i) * 10} s={0.45} rot={Math.sin(f / 6 + i) * 10} text="ДОЛГ" />
        </g>
      );
    })}
    <Counter x={960} y={110} title="ГОСДОЛГ БРИТАНИИ" from={0} to={50000000} frame={f} start={d * 0.15} dur={d * 0.6} prefix="≈£" color={RED} />
  </g>
);

const SouthSeaHouse: React.FC<SP & { glow?: boolean }> = ({ f, d }) => (
  <g>
    <defs>
      <linearGradient id="sshSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a2a5a" />
        <stop offset="1" stopColor="#c87a5a" />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sshSky)" />
    <circle cx={960} cy={420} r={700} fill="url(#goldGlow)" opacity={0.45 + 0.1 * Math.sin(f / 10)} />
    {/* building */}
    <rect x={460} y={340} width={1000} height={560} fill="#c9b48a" />
    <path d="M 420 350 L 960 150 L 1500 350 Z" fill="#b8a07a" stroke="#8a6a3a" strokeWidth={6} />
    {[540, 680, 820, 1100, 1240, 1380].map((x) => <rect key={x} x={x - 22} y={380} width={44} height={500} fill="#e8dcc0" />)}
    <rect x={890} y={600} width={140} height={300} rx={70} fill="#3a2a1a" />
    <rect x={560} y={265} width={800} height={70} rx={8} fill={INK} />
    <text x={960} y={315} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={GOLD} letterSpacing={3}>КОМПАНИЯ ЮЖНЫХ МОРЕЙ</text>
    <rect x={-200} y={900} width={W + 400} height={400} fill="#5a4a3a" />
    <Gent seed={31} x={300} y={960} f={f} scale={0.8} arms="point" eyes="wide" mouth="o" />
    <Gent seed={32} x={1620} y={960} f={f} scale={0.8} arms="cheer" facing={-1} mouth="grin" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = f / 30 + (i / 12) * Math.PI * 2;
      return <path key={i} d={`M 960 420 L ${960 + Math.cos(a) * 1400} ${420 + Math.sin(a) * 1400} L ${960 + Math.cos(a + 0.08) * 1400} ${420 + Math.sin(a + 0.08) * 1400} Z`} fill={GOLD} opacity={0.06} />;
    })}
  </g>
);

const Founded: React.FC<SP> = ({ f, d }) => {
  const k = ease(f, d * 0.35, d * 0.75);
  return (
    <g>
      <Parchment id="parchF" />
      <Badge x={960} y={110} title="ОСНОВАНА" value="1711" frame={f} start={d * 0.05} color={GOLD_D} />
      {/* state */}
      <g transform="translate(400 560)">
        <path d="M -40 -40 L -20 -90 L 0 -50 L 20 -90 L 40 -40 Z" fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
        <rect x={-170} y={-30} width={340} height={180} rx={14} fill="#3a2a44" />
        <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#fff">ГОСУДАРСТВО</text>
      </g>
      <g transform="translate(1520 560)">
        <rect x={-150} y={-30} width={300} height={180} rx={14} fill="#1d3a5a" />
        <text y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#fff">КОМПАНИЯ</text>
        <text y={95} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={GOLD}>ЮЖНЫХ МОРЕЙ</text>
      </g>
      <Scroll x={560 + k * 800} y={480 - Math.sin(k * Math.PI) * 120} s={0.8} rot={k * 20} text="ДОЛГИ" />
      <Share x={1360 - k * 800} y={760 + Math.sin(k * Math.PI) * 100} s={0.8} rot={-k * 10} />
      <text x={960} y={980} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#5a3a1a" opacity={ease(f, d * 0.6, d * 0.7)}>
        КРЕДИТОРЫ ПОЛУЧАЮТ АКЦИИ
      </text>
    </g>
  );
};

const SeaMap: React.FC<SP & { variant: 'monopoly' | 'spain' | 'ships' }> = ({ f, d, variant }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#1f4a66" />
    {Array.from({ length: 40 }).map((_, i) => (
      <path key={i} d={`M ${(rnd(i) * W + f * 0.8) % W} ${rnd(i * 3) * H} q 15 -10 30 0 q 15 10 30 0`} stroke="#9fd0e6" strokeOpacity={0.3} strokeWidth={3} fill="none" />
    ))}
    {/* South America */}
    <path d="M 1200 160 C 1380 140 1520 230 1560 360 C 1600 460 1500 520 1440 600 C 1380 700 1360 820 1300 960 C 1270 1000 1240 960 1240 900 C 1230 780 1180 680 1150 560 C 1120 440 1080 340 1110 240 C 1130 190 1160 165 1200 160 Z" fill="#c9b07a" stroke="#8a6a3a" strokeWidth={5} />
    {/* Britain */}
    <path d="M 300 160 C 340 140 380 180 370 230 C 390 280 360 330 320 340 C 290 320 270 280 280 240 C 260 210 270 170 300 160 Z" fill="#c9b07a" stroke="#8a6a3a" strokeWidth={5} />
    <text x={330} y={400} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#efe6d0">БРИТАНИЯ</text>
    <text x={1340} y={500} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#5a3a1a">ЮЖНАЯ АМЕРИКА</text>
    <path d="M 380 300 Q 800 400 1140 450" stroke="#fff" strokeWidth={6} strokeDasharray="18 14" strokeDashoffset={-f * 2} fill="none" opacity={0.8} />
    {variant === 'monopoly' && (
      <g>
        {[[1300, 300], [1250, 650], [1420, 420]].map(([x, y], i) => <Coin key={i} x={x} y={y + Math.sin(f / 8 + i) * 10} r={36} f={f + i * 9} />)}
        <Ship x={500 + ease(f, 0, d) * 500} y={560} s={0.6} f={f} />
        <Badge x={700} y={880} title="МОНОПОЛИЯ НА ТОРГОВЛЮ" frame={f} start={d * 0.12} color={GOLD} />
      </g>
    )}
    {variant === 'spain' && (
      <g>
        <g transform="translate(1340 640)">
          <rect x={-90} y={-100} width={180} height={140} fill="#8a6a5a" />
          {[-90, -30, 30].map((x) => <rect key={x} x={x} y={-130} width={40} height={30} fill="#8a6a5a" />)}
          <rect x={-4} y={-220} width={8} height={120} fill="#3a2a1a" />
          <g transform={`translate(4 -220)`}>
            <rect width={110} height={70} fill="#c60b1e" />
            <rect y={18} width={110} height={34} fill="#ffc400" />
          </g>
        </g>
        {f > d * 0.5 && Array.from({ length: 5 }).map((_, i) => <circle key={i} cx={1150 - (f - d * 0.5) * 8 - i * 30} cy={560 + Math.sin(i) * 20} r={14} fill="#2a2a2a" />)}
        <Stamp x={760} y={760} text="ИСПАНИЯ" f={f} start={Math.round(d * 0.2)} color="#ffc400" size={72} />
      </g>
    )}
    {variant === 'ships' && (
      <g>
        <Ship x={760} y={560} s={0.35} f={f} />
        <Badge x={700} y={180} title="КОРАБЛЕЙ" value="ЕДИНИЦЫ" frame={f} start={d * 0.1} color="#9fd0e6" />
        <Badge x={700} y={860} title="ПРИБЫЛЬ" value="КОПЕЙКИ" frame={f} start={d * 0.5} color={RED} />
      </g>
    )}
  </g>
);

const Storyteller: React.FC<SP> = ({ f, d }) => (
  <g>
    <Wall color="#2a2033" floor="#3a2a22" />
    <Spotlight />
    <Gent seed={40} x={960} y={900} f={f} scale={1.3} arms={f % 40 < 20 ? 'wave' : 'cheer'} mouth="grin" wig="#d9d2c4" tricorn={undefined} shirt="#1d3a5a" />
    {['ЗОЛОТО', 'СЕРЕБРО', 'ПОРТЫ', 'БОГАТСТВО'].map((t, i) => {
      const a = f / 25 + i * 1.57;
      return <Bubble key={t} x={960 + Math.cos(a) * 520} y={420 + Math.sin(a) * 200} r={110} f={f} label={t} />;
    })}
    {/* ignored ship */}
    <g opacity={0.5}>
      <Ship x={240} y={780} s={0.25} f={f} dark />
    </g>
  </g>
);

const Spotlight: React.FC = () => <path d="M 860 -100 L 1060 -100 L 1400 1000 L 520 1000 Z" fill="#fff6d0" opacity={0.1} />;

// ------------------------------------------------------------------ ACT 2 — the scheme
const Offer: React.FC<SP> = ({ f, d }) => (
  <g>
    <Parchment id="parchO" />
    <g transform="translate(960 560)">
      <Scroll x={0} y={0} s={3 * Math.max(0.01, slam(f, d * 0.1, 16))} text="ПРЕДЛОЖЕНИЕ" />
    </g>
    <Counter x={960} y={140} title="ГОСДОЛГ ПОД КОМПАНИЮ" from={0} to={31000000} frame={f} start={d * 0.45} dur={d * 0.35} prefix="≈£" color={RED} />
  </g>
);

const Step: React.FC<SP & { n: 1 | 2 | 3 }> = ({ f, d, n }) => {
  const k = ease(f, d * 0.2, d * 0.8);
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#12182a" />
      {[1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${360 + (i - 1) * 600} 120)`} opacity={i === n ? 1 : 0.3}>
          <circle r={56} fill={i === n ? GOLD : '#3a4060'} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={INK}>{i}</text>
        </g>
      ))}
      {n === 1 && (
        <g>
          {/* printing press */}
          <rect x={760} y={420} width={400} height={300} rx={20} fill="#5a3a26" />
          <rect x={800} y={380 + Math.abs(Math.sin(f / 6)) * 40} width={320} height={60} fill="#8a6a4a" />
          {Array.from({ length: 10 }).map((_, i) => {
            const t = ((f * 6 + i * 60) % 600) / 600;
            return <Share key={i} x={1160 + t * 700} y={640 - Math.sin(t * Math.PI) * 200} s={0.7} rot={t * 40} />;
          })}
          <Title y={960} text="ВЫПУСК НОВЫХ АКЦИЙ" f={f} start={d * 0.15} size={60} color={GOLD} />
        </g>
      )}
      {n === 2 && (
        <g>
          <Gent seed={51} x={600} y={880} f={f} scale={1.1} arms="hold" />
          <Gent seed={52} x={1320} y={880} f={f} scale={1.1} arms="hold" facing={-1} shirt="#1d3a5a" />
          <Scroll x={700 + k * 520} y={520 - Math.sin(k * Math.PI) * 120} s={0.7} text="ДОЛГ" />
          <Share x={1220 - k * 520} y={620 + Math.sin(k * Math.PI) * 120} s={0.8} />
          <Title y={960} text="ДОЛГОВЫЕ БУМАГИ → АКЦИИ" f={f} start={d * 0.15} size={56} color={GOLD} />
        </g>
      )}
      {n === 3 && (
        <g>
          {/* price gauge & how many shares for £1000 of debt */}
          {(() => {
            const price = 100 + k * 900;
            const need = Math.max(1, Math.round(1000 / price * 10));
            return (
              <g>
                <g transform="translate(520 640)">
                  <path d="M -260 0 A 260 260 0 0 1 260 0" stroke="#3a4060" strokeWidth={40} fill="none" />
                  <path d="M -260 0 A 260 260 0 0 1 260 0" stroke={GREEN} strokeWidth={40} fill="none" strokeDasharray={`${k * 817} 900`} />
                  <line x1={0} y1={0} x2={Math.cos(Math.PI - k * Math.PI) * 220} y2={-Math.sin(Math.PI - k * Math.PI) * 220} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
                  <text y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={GREEN}>£{Math.round(price)}</text>
                  <text y={150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#cfc8e0">ЦЕНА АКЦИИ</text>
                </g>
                <g transform="translate(1340 360)">
                  <text y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#cfc8e0">НУЖНО ОТДАТЬ ЗА ДОЛГ</text>
                  {Array.from({ length: need }).map((_, i) => <Share key={i} x={(i % 5) * 70 - 140} y={60 + Math.floor(i / 5) * 90} s={0.4} />)}
                </g>
                {f > d * 0.7 && (
                  <g opacity={ease(f, d * 0.7, d * 0.8)}>
                    <Coin x={1340} y={800} r={60} f={f} />
                    <Title x={1340} y={930} text="ОСТАТОК → ПУБЛИКЕ" f={f} start={d * 0.7} size={46} color={GOLD} />
                  </g>
                )}
              </g>
            );
          })()}
        </g>
      )}
    </g>
  );
};

const Engine: React.FC<SP & { must?: boolean }> = ({ f, d, must }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#141022" />
    {/* the machine: shares in, price up, cash out */}
    <g transform={`translate(960 540)`}>
      <g transform={`rotate(${f * 3})`}>
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-24} y={-230} width={48} height={60} fill={GOLD_D} transform={`rotate(${i * 30})`} />)}
        <circle r={190} fill={GOLD} stroke={GOLD_D} strokeWidth={10} />
        <circle r={60} fill={GOLD_D} />
      </g>
      <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={INK}>↑</text>
    </g>
    <g opacity={0.35}>
      <Ship x={300} y={800} s={0.35} f={f} dark />
      <line x1={180} y1={680} x2={420} y2={900} stroke={RED} strokeWidth={14} />
    </g>
    <Title x={340} y={300} text="ТОРГОВЛЯ" f={f} start={d * 0.08} size={48} color="#8f93b0" />
    <Title x={1560} y={300} text="РОСТ АКЦИЙ" f={f} start={d * 0.4} size={56} color={GREEN} />
    <CoinRain f={f} n={14} seed={8} from={d * 0.45} />
    {must && <BigText x={960} y={980} text="ЛЮБОЙ ЦЕНОЙ" frame={f} start={d * 0.5} size={110} color={RED} />}
  </g>
);

const Parliament: React.FC<SP> = ({ f, d }) => (
  <g>
    <Wall color="#3a1f24" floor="#2a1a1a" />
    {[0, 1, 2].map((r) => (
      <rect key={r} x={-200} y={600 + r * 90} width={W + 400} height={70} fill="#5a1f24" />
    ))}
    <Rows f={f} n={18} y={720} rows={3} scale={0.55} seed={60} arms={(id: number) => (f > d * 0.4 && id % 3 !== 0 ? 'up' : 'down')} mouth={f > d * 0.4 ? 'grin' : 'flat'} />
    <Badge x={960} y={120} title="ПАРЛАМЕНТ" value="7 АПРЕЛЯ 1720" frame={f} start={d * 0.08} color={GOLD} />
    <Stamp x={960} y={460} text="ОДОБРЕНО" f={f} start={Math.round(d * 0.35)} color={GREEN} />
  </g>
);

// ------------------------------------------------------------------ ACT 3 — mania
const PriceStep: React.FC<SP & { from: number; to: number; big?: string; markers?: Marker[]; red?: boolean }> = ({ f, d, from, to, big, markers, red }) => (
  <g>
    <Chart f={f} d={d} from={from} to={to} a={0.05} b={0.7} markers={markers} big={big} bigAt={0.7} red={red} />
    {!red && to > 3 && <CoinRain f={f} n={8} seed={Math.round(to * 10)} speed={6} />}
    {!red && (
      <g>
        <Tim x={1530} y={1040} frame={f} scale={1.0} arms="hips" mouth={to > 5 ? 'flat' : 'smirk'} look={-0.6} facing={-1} />
        <Roma x={1770} y={1040} frame={f} scale={1.0} arms={to > 3 ? 'cheer' : 'chin'} eyes={to > 5 ? 'hearts' : 'normal'} mouth={to > 3 ? 'grin' : 'smile'} look={-0.8} facing={-1} />
      </g>
    )}
  </g>
);

const Alley: React.FC<SP & { coffee?: boolean; panic?: boolean }> = ({ f, d, coffee, panic }) => (
  <g>
    {coffee ? (
      <g>
        <Wall color={panic ? '#3a1a1a' : '#4a3020'} floor="#3a2618" />
        {[300, 960, 1620].map((x) => (
          <g key={x}>
            <rect x={x - 110} y={260} width={220} height={260} fill="#1d2a48" stroke="#2a1a12" strokeWidth={12} />
            <line x1={x} x2={x} y1={260} y2={520} stroke="#2a1a12" strokeWidth={8} />
          </g>
        ))}
        <text x={960} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={GOLD} letterSpacing={4}>КОФЕЙНЯ «ДЖОНАТАН»</text>
      </g>
    ) : (
      <g>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#c99a6a" />
        {[0, 1].map((side) => (
          <g key={side}>
            {Array.from({ length: 5 }).map((_, i) => {
              const x = side ? W - 280 + i * 40 : -60 + i * 40;
              return <rect key={i} x={x} y={-100 + i * 30} width={340} height={1200} fill={i % 2 ? '#5a3a2a' : '#6a4a3a'} transform={`skewY(${side ? -8 : 8})`} />;
            })}
          </g>
        ))}
        <rect x={700} y={120} width={520} height={80} rx={10} fill={INK} />
        <text x={960} y={175} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={GOLD}>ПЕРЕУЛОК БИРЖИ</text>
      </g>
    )}
    {coffee && [500, 1420].map((x) => <rect key={x} x={x - 160} y={760} width={320} height={26} rx={8} fill="#6b4226" />)}
    <Rows f={f} n={coffee ? 16 : 28} y={coffee ? 820 : 740} rows={coffee ? 2 : 4} scale={coffee ? 0.75 : 0.55} seed={coffee ? 70 : 80} bounce={panic ? 8 : 3}
      arms={(id: number) => (panic ? 'up' : id % 3 === 0 ? 'wave' : id % 3 === 1 ? 'hold' : 'cheer')} mouth={panic ? 'o' : 'grin'} eyes={panic ? 'wide' : undefined} walk={coffee ? 0 : 0} />
    {/* flying paper */}
    {Array.from({ length: panic ? 22 : 12 }).map((_, i) => {
      const t = ((f * (panic ? 5 : 3) + i * 47) % 400) / 400;
      return <Share key={i} x={rnd(i) * W} y={panic ? 1000 - t * 1200 : 300 + Math.sin(f / 10 + i) * 80 + i * 20} s={0.4} rot={f * (i % 2 ? 3 : -3)} label={panic ? 'ПРОДАМ!' : 'АКЦИЯ'} tint={panic ? '#f3c9b9' : PAPER} />;
    })}
    {panic && <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={RED} opacity={0.12 + 0.06 * Math.sin(f / 2)} />}
  </g>
);

const Coachman: React.FC<SP & { ruined?: boolean }> = ({ f, d, ruined }) => (
  <g>
    <Wall color={ruined ? '#24222e' : '#3f3a5a'} floor="#2a2230" />
    {/* servant gets rich (or back to poor) */}
    <Gent seed={90} x={620} y={900} f={f} scale={1.2} arms={ruined ? 'down' : 'cheer'} mouth={ruined ? 'sad' : 'grin'} tricorn={ruined ? undefined : '#1d1a26'} wig={undefined} shirt={ruined ? '#5a4a3a' : '#7a3b8a'} crown={!ruined && f > d * 0.4} eyes={ruined ? 'normal' : 'hearts'} />
    <Gent seed={91} x={1300} y={900} f={f} scale={1.2} facing={-1} arms={ruined ? 'down' : 'hips'} mouth={ruined ? 'sad' : 'o'} wig="#d9d2c4" tricorn={undefined} shirt="#2f3a6f" eyes="wide" />
    {!ruined && <CoinRain f={f} n={12} seed={13} from={0} />}
    {!ruined && <Title y={160} text="НА БУМАГЕ" f={f} start={d * 0.62} size={70} color={GOLD} />}
    {ruined && Array.from({ length: 60 }).map((_, i) => <line key={i} x1={(rnd(i) * W + f * 2) % W} y1={(rnd(i * 3) * H + f * 22) % H} x2={(rnd(i) * W + f * 2) % W - 6} y2={(rnd(i * 3) * H + f * 22) % H + 30} stroke="#9fb2ff" strokeOpacity={0.4} strokeWidth={2} />)}
    {ruined && <Stamp x={960} y={300} text="РАЗОРЕНЫ" f={f} start={Math.round(d * 0.1)} />}
  </g>
);

const Bubbles: React.FC<SP & { legend?: boolean; paid?: boolean }> = ({ f, d, legend, paid }) => (
  <g>
    <NightSky f={f} id="bubSky" top="#141a3a" bottom="#3a2a5a" stars={60} />
    <LondonSkyline y={980} color="#1d1830" lit={0.4} f={f} />
    {!legend &&
      Array.from({ length: 14 }).map((_, i) => {
        const born = i * (d / 18);
        if (f < born) return null;
        const age = f - born;
        return <Bubble key={i} x={150 + rnd(i * 4) * 1620} y={900 - age * (2 + rnd(i) * 2)} r={50 + rnd(i * 2) * 70} f={f} label={['КОМПАНИЯ', 'ПРОЕКТ', 'ВЫГОДА!', '???', 'АКЦИИ', 'СКОРЕЕ!'][i % 6]} />;
      })}
    {legend && (
      <g>
        <Bubble x={960} y={500} r={330 + Math.sin(f / 12) * 10} f={f} />
        <Hud>
          <g opacity={ease(f, d * 0.15, d * 0.3)}>
            <text x={960} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">«ПРЕДПРИЯТИЕ</text>
            <text x={960} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">ОГРОМНОЙ ВЫГОДЫ,</text>
            <text x={960} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">СУТЬ КОТОРОГО</text>
            <text x={960} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">НИКТО НЕ ДОЛЖЕН ЗНАТЬ»</text>
          </g>
        </Hud>
        <Badge x={960} y={110} title="ЛЕГЕНДА" frame={f} start={d * 0.05} color="#cfc8e0" />
      </g>
    )}
    {paid && (
      <g>
        <Bubble x={960} y={460} r={300} f={f} label="???" />
        <Rows f={f} n={14} y={900} rows={2} scale={0.6} seed={100} arms="forward" mouth="grin" eyes="hearts" />
        {Array.from({ length: 10 }).map((_, i) => {
          const t = ((f * 3 + i * 40) % 200) / 200;
          return <Coin key={i} x={300 + i * 140 + (960 - 300 - i * 140) * t} y={780 - t * 320 - Math.sin(t * Math.PI) * 100} r={26} f={f + i * 7} />;
        })}
      </g>
    )}
  </g>
);

// ------------------------------------------------------------------ ACT 4 — Newton
const Study: React.FC<SP & { variant: 'half' | 'unknown' | 'sells' | 'profit' | 'income' | 'textbook' | 'letter' }> = ({ f, d, variant }) => (
  <g>
    <Wall color="#2c2236" floor="#3a2a22" />
    <rect x={1300} y={160} width={340} height={420} fill="#14203a" stroke="#4a2e1e" strokeWidth={16} />
    <circle cx={1500} cy={260} r={40} fill="#f3ecd2" />
    {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={1310 + rnd(i) * 320} cy={170 + rnd(i * 2) * 400} r={1.6} fill="#fff" opacity={0.7} />)}
    {/* bookshelf */}
    <rect x={160} y={140} width={420} height={600} fill="#4a2e1e" />
    {[0, 1, 2, 3].map((r) => Array.from({ length: 9 }).map((_, i) => <rect key={`${r}${i}`} x={180 + i * 44} y={160 + r * 145} width={36} height={120 - (i % 3) * 12} y2={0} fill={['#7a3b3b', '#3d5a80', '#4f6b3a', '#8a6a3a'][(i + r) % 4]} />))}
    <Newton x={960} y={760} frame={f} scale={1.05} arms={variant === 'sells' || variant === 'letter' ? 'forward' : variant === 'textbook' ? 'cheer' : variant === 'unknown' ? 'down' : 'hold'} mouth={variant === 'textbook' ? 'grin' : variant === 'letter' ? 'sad' : 'flat'} look={variant === 'unknown' ? 0.6 : undefined} />
    <Desk f={f} />
    {variant === 'half' && (
      <g transform="translate(1500 420)">
        {(() => {
          const k = ease(f, d * 0.25, d * 0.7) * 0.48;
          const a = k * Math.PI * 2;
          return (
            <g>
              <circle r={150} fill="#3a4060" stroke={INK} strokeWidth={6} />
              <path d={`M 0 0 L 0 -150 A 150 150 0 ${k > 0.5 ? 1 : 0} 1 ${Math.sin(a) * 150} ${-Math.cos(a) * 150} Z`} fill={GOLD} />
              <text y={220} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">≈ ПОЛОВИНА</text>
            </g>
          );
        })()}
      </g>
    )}
    {variant === 'unknown' && <Title y={140} text="?" f={f} start={d * 0.05} size={160} color={GOLD} />}
    {variant === 'sells' && (
      <g>
        <Stamp x={560} y={330} text="ПРОДАНО · 19.04" f={f} start={Math.round(d * 0.3)} size={56} />
        <Stamp x={1360} y={420} text="ПРОДАНО · 23.04" f={f} start={Math.round(d * 0.55)} size={56} rot={8} />
      </g>
    )}
    {variant === 'profit' && (
      <g>
        <CoinRain f={f} n={16} seed={21} from={d * 0.3} />
        <Counter x={960} y={150} title="ПРИБЫЛЬ НЬЮТОНА" from={0} to={20000} frame={f} start={d * 0.3} dur={d * 0.45} prefix="+£" color={GREEN} />
      </g>
    )}
    {variant === 'income' && (
      <g>
        {Array.from({ length: 7 }).map((_, i) => {
          const k = ease(f, d * 0.35 + i * 5, d * 0.35 + i * 5 + 8);
          return (
            <g key={i} transform={`translate(${520 + i * 145} ${1010})`} opacity={k}>
              {Array.from({ length: 6 }).map((_, j) => <ellipse key={j} cx={0} cy={-j * 16} rx={48} ry={16} fill={j % 2 ? GOLD : GOLD_D} stroke={INK} strokeWidth={2} />)}
              <text y={-130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">{i + 1} ГОД</text>
            </g>
          );
        })}
        <Badge x={960} y={130} title="ГОДОВОЙ ДОХОД" value="≈ £3 000" frame={f} start={d * 0.08} color={GOLD} />
      </g>
    )}
    {variant === 'textbook' && (
      <g>
        {['КУПИЛ ДЁШЕВО', 'ПРОДАЛ ДОРОГО', 'ВЫШЕЛ'].map((t, i) => (
          <Title key={t} x={480} y={240 + i * 90} text={`✓ ${t}`} f={f} start={d * (0.15 + i * 0.18)} size={50} color={GREEN} />
        ))}
      </g>
    )}
    {variant === 'letter' && (
      <g>
        <rect x={1180} y={300} width={620} height={300} rx={8} fill={PAPER} stroke="#8a6a3a" strokeWidth={4} transform="rotate(3 1490 450)" />
        <Hud>
          <g transform="rotate(3 1490 450)">
            {['«Я очень много', 'потерял на Компании', 'Южных морей»'].map((ln, i) => {
              const k = ease(f, d * (0.15 + i * 0.2), d * (0.3 + i * 0.2));
              return (
                <text key={i} x={1220} y={380 + i * 70} fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={44} fill="#3a2a1a" style={{ clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>
                  {ln}
                </text>
              );
            })}
          </g>
        </Hud>
      </g>
    )}
  </g>
);

const Mint: React.FC<SP> = ({ f, d }) => (
  <g>
    <Wall color="#2a2a33" floor="#3a3a40" />
    {/* coin press */}
    <g transform="translate(560 880)">
      <rect x={-120} y={-80} width={240} height={80} fill="#4a4a55" />
      <rect x={-30} y={-420 + Math.abs(Math.sin(f / 7)) * 60} width={60} height={300} fill="#6a6a75" />
      <rect x={-220} y={-460 + Math.abs(Math.sin(f / 7)) * 60} width={440} height={40} rx={20} fill="#3a3a44" />
    </g>
    {Array.from({ length: 8 }).map((_, i) => <Coin key={i} x={760 + i * 40} y={850 - i * 6} r={30} f={f + i * 4} />)}
    {/* counterfeiter behind bars */}
    <g>
      <Gent seed={120} x={1420} y={880} f={f} scale={1} arms="up" mouth="sad" eyes="wide" tricorn="#3a2a22" wig={undefined} shirt="#5a4a3a" />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={1220 + i * 80} y={420 + (1 - ease(f, d * 0.45, d * 0.6)) * -700} width={16} height={480} fill="#2a2a30" />)}
      <Title x={1420} y={340} text="ФАЛЬШИВОМОНЕТЧИК" f={f} start={d * 0.45} size={40} color={RED} />
    </g>
    <Badge x={960} y={110} title="КОРОЛЕВСКИЙ МОНЕТНЫЙ ДВОР" frame={f} start={d * 0.05} color={GOLD} />
  </g>
);

const Window: React.FC<SP & { variant: 'rising' | 'neighbors' | 'watching' | 'fomo' | 'ask' }> = ({ f, d, variant }) => (
  <g>
    <Wall color="#2c2236" floor="#3a2a22" />
    {/* big window to the street */}
    <rect x={820} y={110} width={900} height={620} fill="#c99a6a" />
    <clipPath id="winClip">
      <rect x={820} y={110} width={900} height={620} />
    </clipPath>
    <g clipPath="url(#winClip)">
      <LondonSkyline y={600} color="#6a4a5a" lit={0} />
      <rect x={820} y={600} width={900} height={200} fill="#5a4a3a" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Gent seed={130 + i} x={900 + i * 220} y={720 - Math.abs(Math.sin(f / 6 + i)) * 26} f={f} scale={0.55} arms="cheer" mouth="grin" eyes={variant === 'fomo' ? 'hearts' : undefined} />
          <Coin x={900 + i * 220} y={420 - ((f * 4 + i * 40) % 200)} r={20} f={f + i} />
        </g>
      ))}
    </g>
    <rect x={820} y={110} width={900} height={620} fill="none" stroke="#4a2e1e" strokeWidth={22} />
    <line x1={1270} y1={110} x2={1270} y2={730} stroke="#4a2e1e" strokeWidth={14} />
    <line x1={820} y1={420} x2={1720} y2={420} stroke="#4a2e1e" strokeWidth={14} />
    <Newton x={500} y={900} frame={f} scale={1.15} facing={1} look={0.8} arms={variant === 'fomo' ? 'hips' : 'down'} mouth={variant === 'watching' || variant === 'fomo' ? 'sad' : 'flat'} eyes={variant === 'fomo' ? 'angry' : undefined} sweat={variant === 'fomo'} />
    {variant === 'rising' && (
      <g transform="translate(160 120) scale(0.35)">
        <Chart f={f} d={d} from={3.4} to={4.6} a={0.1} b={0.8} markers={[{ m: 3.7, label: 'ПРОДАЛ', color: GOLD }]} />
      </g>
    )}
    {variant === 'neighbors' && <Counter x={1270} y={830} title="ЦЕНА АКЦИИ" from={600} to={950} frame={f} start={d * 0.05} dur={d * 0.4} prefix="£" color={GREEN} />}
    {variant === 'watching' && (
      <g>
        <Badge x={420} y={240} title="ЕГО ПРИБЫЛЬ" value="£20 000" frame={f} start={d * 0.1} color="#8f93b0" scale={0.8} />
        <Badge x={1270} y={830} title="У ДРУГИХ" value="× В РАЗЫ" frame={f} start={d * 0.5} color={GREEN} scale={0.9} />
      </g>
    )}
    {variant === 'fomo' && (
      <g>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#3aff8a" opacity={0.06 + 0.04 * Math.sin(f / 4)} />
        <BigText x={1270} y={900} text="FOMO" frame={f} start={d * 0.62} size={170} color={GREEN} />
      </g>
    )}
    {variant === 'ask' && (
      <g>
        <Hud>
          <g transform={`translate(1270 860) scale(${Math.max(0.01, slam(f, d * 0.1, 14))})`}>
            <rect x={-420} y={-80} width={840} height={150} rx={30} fill={INK} stroke={GOLD} strokeWidth={6} />
            <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={GOLD}>А ТЫ БЫ УДЕРЖАЛСЯ?</text>
          </g>
        </Hud>
        <Title y={1040} text="ПИШИ В КОММЕНТАРИЯХ" f={f} start={d * 0.5} size={40} color="#fff" />
        <Roma x={1750} y={1100} frame={f} scale={0.85} facing={-1} arms="chin" mouth="flat" look={0} />
      </g>
    )}
  </g>
);

const Breaks: React.FC<SP & { badge?: boolean }> = ({ f, d, badge = true }) => {
  const flash = (f % 50) < 3 && f > d * 0.2;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={flash ? '#d9e4ff' : '#140c18'} />
      <circle cx={960} cy={460} r={600} fill="url(#redGlow)" opacity={0.5} />
      {flash && <path d="M 1300 -50 L 1220 200 L 1300 210 L 1180 480" stroke="#fff" strokeWidth={10} fill="none" />}
      <Newton x={960} y={1180} frame={f} scale={2.4} eyes="wide" mouth="o" sweat look={0.2} />
      {badge && <Badge x={960} y={110} title="СЕРЕДИНА ИЮНЯ 1720" frame={f} start={d * 0.08} color={RED} />}
    </g>
  );
};

const BuysBack: React.FC<SP> = ({ f, d }) => (
  <g>
    <Chart f={f} d={d} from={5.2} to={6.0} a={0.05} b={0.5} markers={[{ m: 3.7, label: 'ПРОДАЛ', color: GOLD }, { m: 5.7, label: 'КУПИЛ СНОВА', color: RED, at: 0.55 }]} />
    <g transform="translate(1500 920) scale(0.7)">
      <Newton x={0} y={0} frame={f} arms="forward" eyes="hearts" mouth="grin" />
    </g>
  </g>
);

const Slide: React.FC<SP> = ({ f, d }) => (
  <Chart f={f} d={d} from={6.0} to={7.6} a={0.05} b={0.8} markers={[{ m: 5.7, label: 'КУПИЛ', color: RED }, { m: 6.8, label: 'ДОКУПИЛ', color: RED, at: 0.4 }, { m: 7.4, label: 'ЕЩЁ!', color: RED, at: 0.7 }]} />
);

const AllIn: React.FC<SP> = ({ f, d }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#120e1a" />
    {/* balance scale: everything on one side */}
    <g transform="translate(960 300)">
      <rect x={-12} y={0} width={24} height={600} fill={GOLD_D} />
      <g transform={`rotate(${ease(f, d * 0.2, d * 0.6) * 22})`}>
        <rect x={-500} y={-14} width={1000} height={28} rx={14} fill={GOLD} />
        <line x1={-460} y1={0} x2={-460} y2={200} stroke={GOLD_D} strokeWidth={6} />
        <line x1={460} y1={0} x2={460} y2={200} stroke={GOLD_D} strokeWidth={6} />
        <g transform="translate(-460 200)">
          <path d="M -120 0 Q 0 60 120 0 Z" fill={GOLD_D} />
          <Coin x={0} y={-30} r={30} f={f} />
        </g>
        <g transform="translate(460 200)">
          <path d="M -120 0 Q 0 60 120 0 Z" fill={GOLD_D} />
          {Array.from({ length: 6 }).map((_, i) => <Share key={i} x={(i % 3) * 60 - 60} y={-40 - Math.floor(i / 3) * 60} s={0.45} />)}
        </g>
      </g>
    </g>
    <Badge x={960} y={110} title="СЕНТЯБРЬ 1720" frame={f} start={d * 0.05} color={RED} />
    <Title y={1000} text="ПОЧТИ ВСЁ СОСТОЯНИЕ — В ОДНОЙ АКЦИИ" f={f} start={d * 0.4} size={52} color={RED} />
  </g>
);

// ------------------------------------------------------------------ ACT 5 — crash
const GravityOn: React.FC<SP> = ({ f, d }) => (
  <g>
    <Chart f={f} d={d} from={6.25} to={8.2} a={0.2} b={0.8} red />
    <g transform={`translate(1500 ${200 + Math.min(1, Math.max(0, (f - d * 0.2) / 30)) ** 2 * 600})`}>
      <Apple x={0} y={0} r={50} />
    </g>
  </g>
);

const Leak: React.FC<SP> = ({ f, d }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#141022" />
    {/* bucket with hole draining coins */}
    <g transform="translate(960 420)">
      <path d="M -220 -160 L 220 -160 L 170 220 L -170 220 Z" fill="#5a3a26" stroke="#2a1a12" strokeWidth={10} />
      <ellipse cy={-160} rx={220} ry={40} fill="#3a2418" />
      <ellipse cy={-160 + ease(f, 0, d) * 300} rx={200 - ease(f, 0, d) * 40} ry={34} fill={GOLD} opacity={1 - ease(f, d * 0.7, d)} />
    </g>
    {Array.from({ length: 30 }).map((_, i) => {
      const t = f - i * (d / 40);
      if (t < 0) return null;
      return <Coin key={i} x={960 + Math.sin(i) * 40} y={640 + t * 14} r={22} f={f + i} />;
    })}
    {[0, 1, 2].map((i) => (
      <Gent key={i} seed={140 + i} x={300 + i * 120 + (f > d * (0.2 + i * 0.2) ? (f - d * (0.2 + i * 0.2)) * -8 : 0)} y={900} f={f} scale={0.8} facing={-1} walk={f > d * (0.2 + i * 0.2) ? 1 : 0} run={f > d * (0.2 + i * 0.2)} arms="run" />
    ))}
  </g>
);

const NewtonLoss: React.FC<SP & { variant: 'counter' | 'bars' }> = ({ f, d, variant }) => (
  <g>
    <Wall color="#1f1a28" floor="#2a2230" />
    <Newton x={460} y={900} frame={f} scale={1.2} mouth="sad" eyes={variant === 'bars' ? 'closed' : 'normal'} arms="down" />
    {variant === 'counter' && (
      <g>
        <Counter x={1240} y={360} title="СОСТОЯНИЕ НЬЮТОНА" from={30000} to={20000} frame={f} start={d * 0.4} dur={d * 0.45} prefix="£" color={RED} scale={1.3} />
        <Title x={1240} y={620} text="1720 → 1721" f={f} start={d * 0.2} size={60} color="#cfc8e0" />
      </g>
    )}
    {variant === 'bars' && (
      <g>
        {(() => {
          const k = ease(f, d * 0.1, d * 0.7);
          const base = 30000, prof = 20000 * (1 - Math.min(1, k * 2)), cut = Math.max(0, k * 2 - 1) * 10000;
          const sc = 0.012;
          return (
            <g transform="translate(1000 860)">
              <rect x={0} y={-(base - cut) * sc} width={200} height={(base - cut) * sc} fill="#8f93b0" />
              <rect x={0} y={-(base - cut + prof) * sc} width={200} height={prof * sc} fill={GREEN} />
              {cut > 0 && <rect x={0} y={-base * sc} width={200} height={cut * sc} fill={RED} opacity={0.6} strokeDasharray="10 8" stroke={RED} strokeWidth={4} />}
              <text x={100} y={50} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#cfc8e0">СБЕРЕЖЕНИЯ</text>
            </g>
          );
        })()}
        <Title x={1500} y={300} text="− ВСЯ ПРИБЫЛЬ" f={f} start={d * 0.15} size={52} color={GREEN} />
        <Title x={1500} y={420} text="− ТРЕТЬ НАКОПЛЕНИЙ" f={f} start={d * 0.5} size={52} color={RED} />
      </g>
    )}
  </g>
);

const QuoteScene: React.FC<SP & { tease?: boolean }> = ({ f, d, tease }) => (
  <g>
    <NightSky f={f} id="qSky" top="#03040f" bottom="#1a1438" stars={260} />
    {[120, 220, 330].map((r, i) => {
      const a = f / (40 + i * 20) + i;
      return (
        <g key={r} opacity={0.6}>
          <ellipse cx={960} cy={360} rx={r * 2} ry={r * 0.5} fill="none" stroke="#9fb2ff" strokeOpacity={0.3} strokeWidth={2} />
          <circle cx={960 + Math.cos(a) * r * 2} cy={360 + Math.sin(a) * r * 0.5} r={10 + i * 4} fill={['#c9a27a', '#4f8fd9', '#d9643a'][i]} />
        </g>
      );
    })}
    <rect x={-200} y={900} width={W + 400} height={400} fill="#0f1a14" />
    <Newton x={tease ? 960 : 1600} y={tease ? 940 : 990} frame={f} scale={tease ? 0.9 : 0.75} facing={-1} look={tease ? 0 : -0.6} mouth={tease ? 'flat' : 'sad'} />
    {!tease && (
      <Hud>
        {['«Я могу рассчитать движение небесных тел.', 'Но не безумие людей»'].map((ln, i) => {
          const k = ease(f, d * (0.08 + i * 0.4), d * (0.3 + i * 0.4));
          return (
            <text key={i} x={900} y={640 + i * 90} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={i ? 64 : 50} fill={i ? GOLD : '#fff'} stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={k}>
              {ln}
            </text>
          );
        })}
        <text x={960} y={1040} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#8f93b0" opacity={ease(f, d * 0.7, d * 0.8)}>
          фраза приписывается Ньютону, документального подтверждения нет
        </text>
      </Hud>
    )}
    {tease && <Badge x={960} y={130} title="ПРИПИСЫВАЕТСЯ" frame={f} start={d * 0.1} color="#cfc8e0" />}
  </g>
);

// ------------------------------------------------------------------ ACT 6 — lessons
const Brain: React.FC<SP & { variant: 'why' | 'april' | 'psy' }> = ({ f, d, variant }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#141a2a" />
    {variant === 'april' ? (
      <g>
        <g transform="translate(160 120) scale(0.55)">
          <Chart f={f} d={d} from={0} to={3.8} a={0.05} b={0.5} markers={[{ m: 3.7, label: 'ВЫШЕЛ ВОВРЕМЯ', color: GREEN, at: 0.5 }]} />
        </g>
        <Newton x={1500} y={900} frame={f} scale={1.1} facing={-1} arms="point" mouth="smile" />
      </g>
    ) : (
      <g>
        {/* logic (gear) vs psychology (heart) on a scale */}
        <g transform="translate(960 380)">
          <rect x={-10} y={0} width={20} height={520} fill="#8f93b0" />
          <g transform={`rotate(${variant === 'psy' ? -ease(f, d * 0.2, d * 0.6) * 20 : Math.sin(f / 15) * 6})`}>
            <rect x={-480} y={-12} width={960} height={24} rx={12} fill="#cfc8e0" />
            <g transform="translate(-440 0)">
              <g transform={`rotate(${f * 2})`}>
                {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-16} y={-110} width={32} height={40} fill="#4f8fd9" transform={`rotate(${i * 45})`} />)}
                <circle r={80} fill="#4f8fd9" />
                <circle r={26} fill="#141a2a" />
              </g>
              <text y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#4f8fd9">ЛОГИКА</text>
            </g>
            <g transform="translate(440 0)">
              <path d={`M 0 60 C -140 -30 -70 -130 0 -60 C 70 -130 140 -30 0 60 Z`} fill={RED} transform={`scale(${1 + Math.sin(f / 4) * 0.06})`} />
              <text y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={RED}>ПСИХОЛОГИЯ</text>
            </g>
          </g>
        </g>
        {variant === 'why' && <Title y={160} text="ПОЧЕМУ ГЕНИЙ ПРОИГРАЛ?" f={f} start={d * 0.05} size={70} color={GOLD} />}
        {<Roma x={260} y={1020} frame={f} scale={1.0} arms="chin" mouth="flat" look={0.6} />}
        {<Tim x={1670} y={1020} frame={f} scale={1.0} facing={-1} arms="point" mouth="smile" look={0.6} />}
        {variant === 'psy' && <Stamp x={1150} y={920} text="ПСИХОЛОГИЯ ПОБЕДИЛА" f={f} start={Math.round(d * 0.5)} rot={-4} size={54} />}
      </g>
    )}
  </g>
);

const Lesson: React.FC<SP & { n: number; title: string; icon: 'crowd' | 'eyes' | 'pocket' | 'basket' }> = ({ f, d, n, title, icon }) => (
  <g>
    <Parchment id={`parchL${n}`} />
    <Hud>
      <g transform={`translate(260 300) scale(${Math.max(0.01, slam(f, 4, 16))})`}>
        <circle r={150} fill={INK} />
        <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={200} fill={GOLD}>{n}</text>
      </g>
      <text x={260} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#5a3a1a" letterSpacing={6} opacity={ease(f, 8, 18)}>УРОК</text>
    </Hud>
    <g transform="translate(1180 540)">
      {icon === 'crowd' && (
        <g>
          <Rows f={f} n={14} y={300} x0={-560} x1={560} rows={3} scale={0.55} seed={150} arms="up" mouth="o" eyes="wide" bounce={6} />
          <path d={`M -400 -150 Q 0 ${-300 - Math.sin(f / 8) * 40} 400 -150`} stroke={RED} strokeWidth={10} fill="none" />
          <Roma x={-80} y={400} frame={f} scale={0.75} arms="up" eyes="wide" mouth="o" bob />
        </g>
      )}
      {icon === 'eyes' && (
        <g>
          <Roma x={-220} y={320} frame={f} scale={1.1} look={1} eyes="hearts" mouth="o" arms="down" />
          <g transform="translate(220 100)">
            {Array.from({ length: 4 }).map((_, i) => <ellipse key={i} cx={0} cy={-i * 22} rx={70} ry={22} fill={i % 2 ? GOLD : GOLD_D} stroke={INK} strokeWidth={2} />)}
            <text y={-140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={INK}>ЧУЖАЯ ПРИБЫЛЬ</text>
          </g>
        </g>
      )}
      {icon === 'pocket' && (
        <g>
          <Roma x={-120} y={320} frame={f} scale={1.1} mouth="o" eyes="wide" arms="down" />
          <g transform={`translate(${60 + Math.sin(f / 6) * 10} 120)`}>
            <path d="M 0 0 q 60 -60 120 -20 l 20 60 q -40 20 -80 0 Z" fill="#2a2232" />
            <Coin x={100} y={-60 - ((f * 3) % 80)} r={24} f={f} />
          </g>
          <text x={0} y={-260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={INK}>???</text>
        </g>
      )}
      {icon === 'basket' && (
        <g>
          <path d="M -200 0 L 200 0 L 160 200 L -160 200 Z" fill="#8a6a3a" stroke="#5a3a1a" strokeWidth={8} />
          {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={-120 + i * 48} cy={-30 - (i % 2) * 30} r={44} fill="#efe6d0" stroke="#5a3a1a" strokeWidth={4} />)}
          <Tim x={-480} y={320} frame={f} scale={1.05} arms="point" mouth="smile" />
          <g transform={`rotate(${Math.sin(f / 5) * 8} 0 200)`}>
            <path d="M -200 -200 L 200 -200" stroke="#5a3a1a" strokeWidth={0} />
          </g>
        </g>
      )}
    </g>
    <Title x={1180} y={140} text={title} f={f} start={d * 0.12} size={58} color="#7a2a1a" stroke={PAPER} />
    {icon === 'basket' && <Stamp x={1180} y={760} text="СТАВКА" f={f} start={Math.round(d * 0.65)} />}
  </g>
);

const HistoryMontage: React.FC<SP & { notPast?: boolean }> = ({ f, d, notPast }) => {
  if (notPast)
    return (
      <g>
        <NightSky f={f} id="npSky" top="#0a0e24" bottom="#2a2050" />
        <Bubble x={960} y={520} r={260 + Math.sin(f / 10) * 12} f={f} label="1720 → 2026" />
        <Title y={950} text="ПУЗЫРИ НЕ ОСТАЛИСЬ В ПРОШЛОМ" f={f} start={d * 0.15} size={56} color={GOLD} />
      </g>
    );
  const seg = d / 3;
  const i = Math.min(2, Math.floor(f / seg));
  const lf = f - i * seg;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={['#2a1a2a', '#0e1a2a', '#141022'][i]} />
      {i === 0 && (
        <g transform={`translate(960 640) scale(${1 + lf / seg * 0.1})`}>
          <path d="M 0 0 V 360" stroke="#3f7a3a" strokeWidth={22} />
          <path d="M 0 200 Q -120 120 -140 20 Q -40 80 0 200 Z" fill="#4f8a3a" />
          <path d="M -90 0 Q -110 -170 -50 -220 Q 0 -150 0 -230 Q 0 -150 50 -220 Q 110 -170 90 0 Q 0 60 -90 0 Z" fill="#e2453a" />
          <Badge x={960} y={160} title="ГОЛЛАНДИЯ" value="1637" frame={lf} start={4} color="#e2453a" />
        </g>
      )}
      {i === 1 && (
        <g>
          <rect x={660} y={320} width={600} height={420} rx={30} fill="#d9d4c4" />
          <rect x={700} y={360} width={520} height={320} fill="#1a3a8a" />
          <text x={960} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#fff">.com</text>
          <rect x={900} y={740} width={120} height={60} fill="#b9b4a4" />
          <Badge x={960} y={160} title="ДОТКОМЫ" value="2000" frame={lf} start={4} color="#4f8fd9" />
        </g>
      )}
      {i === 2 && (
        <g>
          <g transform={`translate(${700 + lf * 4} ${800 - lf * 6}) rotate(-45)`}>
            <path d="M -80 -20 L 50 -20 Q 110 0 50 20 L -80 20 Z" fill="#e8e8f0" />
            <path d={`M -82 -12 L ${-150 - (f % 6) * 8} 0 L -82 12 Z`} fill="#ffb03a" />
          </g>
          <Coin x={1300} y={460} r={110} f={f} label="₿" />
                    <Badge x={960} y={160} title="МЕМЫ И МОНЕТЫ" value="20XX" frame={lf} start={4} color={GOLD} />
        </g>
      )}
    </g>
  );
};

const PeopleSame: React.FC<SP & { rules?: boolean }> = ({ f, d, rules }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#181424" />
    <rect x={0} y={0} width={960} height={H} fill="#c99a6a" opacity={0.25} />
    <Gent seed={170} x={480} y={880} f={f} scale={1.2} arms="cheer" mouth="grin" eyes="hearts" />
    <Roma x={1440} y={900} frame={f} scale={1.2} arms="hold" holding="phone" mouth="grin" eyes="hearts" />
    <Badge x={480} y={140} title="1720" frame={f} start={4} color={GOLD} />
    <Badge x={1440} y={140} title="СЕГОДНЯ" frame={f} start={d * 0.2} color={GREEN} />
    {!rules && <Title y={1010} text="ДЕКОРАЦИИ МЕНЯЮТСЯ. ЛЮДИ — НЕТ" f={f} start={d * 0.45} size={54} color="#fff" />}
    {rules && (
      <Hud>
        <g transform={`translate(960 560) scale(${Math.max(0.01, slam(f, d * 0.4, 14))})`}>
          <rect x={-400} y={-90} width={800} height={180} rx={20} fill={PAPER} stroke={GOLD_D} strokeWidth={8} />
          <text y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>ТВОИ ПРАВИЛА</text>
          <text y={50} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#5a3a1a">когда входить · когда выходить · сколько</text>
        </g>
      </Hud>
    )}
  </g>
);

const NextTime: React.FC<SP> = ({ f, d }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#141022" />
    <Rows f={f} n={20} y={760} rows={3} scale={0.6} seed={180} arms="up" mouth="o" bounce={8} />
    <Tim x={1250} y={1030} frame={f} scale={0.9} arms="hips" mouth="flat" facing={-1} />
    <Roma x={700} y={1030 - Math.abs(Math.sin(f / 5)) * 16} frame={f} scale={0.9} arms="up" eyes="hearts" mouth="grin" />
    <BigText x={960} y={260} text="ПОКУПАЙ, ПОКА НЕ ПОЗДНО!" frame={f} start={d * 0.08} size={84} color={GREEN} />
    {f > d * 0.55 && (
      <g opacity={ease(f, d * 0.55, d * 0.7)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#000" opacity={0.6} />
        <Newton x={960} y={900} frame={f} scale={1.3} arms="down" mouth="flat" />
      </g>
    )}
  </g>
);

const Fell: React.FC<SP> = ({ f, d }) => {
  const fallT = d * 0.12;
  const ay = f < fallT ? 300 : Math.min(640, 300 + 2.4 * (f - fallT) ** 2 * 0.5);
  const hit = ay >= 640;
  const end = d * 0.45;
  return (
    <g>
      <NightSky f={f} id="fellSky" top="#0c1028" bottom="#3a2a50" />
      <rect x={-200} y={860} width={W + 400} height={400} fill="#1f3326" />
      <Tree x={720} y={880} f={f} s={1.1} />
      <Newton x={900} y={900} frame={f} scale={1.05} facing={-1} eyes={hit ? 'closed' : 'normal'} mouth={hit ? 'o' : 'flat'} />
      {!hit && <Apple x={900} y={ay} r={22} />}
      {hit && f < end && <Apple x={960 + (f - fallT) * 3} y={880} r={22} />}
      {hit && [0, 1, 2].map((i) => <text key={i} x={900 + Math.cos(f / 6 + i * 2) * 70} y={580 + Math.sin(f / 6 + i * 2) * 20} fontSize={36} fill={GOLD}>★</text>)}
      {/* end card */}
      {f > end && (
        <g opacity={ease(f, end, end + 12)}>
          <Hud>
            <StudioBg f={f} poster="crash" />
            <Roma x={RX} y={1060} frame={f} scale={2.25} arms="wave" mouth="grin" look={0} />
            <Tim x={TX} y={1060} frame={f} scale={2.25} facing={-1} arms="point" mouth="smile" look={0} />
            <Avatar x={960} y={200} r={110} id="fellAv" />
            <QCard x={960} y={390} w={560} h={110} f={f} start={end + 6}><CardText text="КВАНТУМ КАПИТАЛ" size={46} /></QCard>
            <SubscribeBtn x={960} y={980} f={f} start={end + 16} />
          </Hud>
        </g>
      )}
    </g>
  );
};

const Cta: React.FC<SP> = ({ f, d }) => (
  <g>
    <NightSky f={f} id="ctaSky" top="#06081a" bottom="#1a1438" />
    <circle cx={960} cy={440} r={500} fill="url(#goldGlow)" opacity={0.3} />
    <Hud>
      <g transform={`translate(960 400) scale(${Math.max(0.01, slam(f, 4, 16))})`}>
<g>
          <clipPath id="avClip"><circle r={140} /></clipPath>
          <image href={staticFile('brand/avatar.jpg')} x={-140} y={-140} width={280} height={280} clipPath="url(#avClip)" />
          <circle r={140} fill="none" stroke={GOLD} strokeWidth={8} />
        </g>
      </g>
      <text x={960} y={650} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#fff" opacity={ease(f, 10, 20)}>КВАНТУМ КАПИТАЛ</text>
      <g transform={`translate(960 800) scale(${1 + Math.sin(f / 5) * 0.04})`} opacity={ease(f, d * 0.3, d * 0.4)}>
        <rect x={-230} y={-50} width={460} height={100} rx={20} fill="#e3242b" />
        <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#fff">ПОДПИШИСЬ</text>
      </g>
    </Hud>
    <Roma x={330} y={1060} frame={f} scale={1.15} arms="wave" mouth="grin" look={0.4} />
    <Tim x={1590} y={1060} frame={f} scale={1.15} facing={-1} arms="point" mouth="smile" look={0.4} />
  </g>
);


// ------------------------------------------------------------------ Квантум Капитал studio scenes (Roma & Tim as hosts)
const C = 960, CY = 190;
const SPromise: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="crash" R={{ arms: 'hold', holding: 'phone', mouth: 'smile', look: 0.6 }} R2={{ eyes: 'wide', mouth: 'o' }} T={{ arms: 'hips', mouth: 'smirk', look: -0.6 }} swap={0.6}
    over={<g>
      <QCard x={C - 470} y={CY} w={400} h={150} head="ЧАСТЬ 1" headC="#2E7BE6" f={f} start={d * 0.08}><CardText text="КАК?" sub="что случилось в 1720" size={50} /></QCard>
      <QCard x={C} y={CY} w={400} h={150} head="ЧАСТЬ 2" headC="#8B5CF6" f={f} start={d * 0.3}><CardText text="ФРАЗА" sub="по легенде" size={50} /></QCard>
      <QCard x={C + 470} y={CY} w={400} h={150} head="ЧАСТЬ 3" headC="#22B573" f={f} start={d * 0.6}><CardText text="ЛОВУШКА" sub="она ждёт и тебя" size={50} /></QCard>
    </g>} />
);
const SUnknown: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="up" R={{ arms: 'chin', mouth: 'flat' }} T={{ arms: 'chin', mouth: 'flat' }} T2={{ arms: 'point', facing: -1, mouth: 'smile' }} swap={0.5}
    over={<g>
      <QCard x={C} y={CY} w={720} h={160} head="ВОПРОС" f={f} start={4}><CardText text={f < d * 0.5 ? 'О ЧЁМ ОН ДУМАЛ?' : 'ЧТО ОН СДЕЛАЛ'} sub={f < d * 0.5 ? 'мы не знаем' : 'а вот это мы знаем'} size={52} /></QCard>
    </g>} />
);
const STextbook: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="up" R={{ arms: 'cheer', eyes: 'hearts', mouth: 'grin', jump: true }} T={{ arms: 'point', facing: -1, mouth: 'smile' }}
    over={<g>
      <QCard x={C} y={CY} w={1040} h={170} head="СДЕЛКА НЬЮТОНА" headC="#22B573" f={f} start={4}><CardText text="КУПИЛ ДЁШЕВО → ПРОДАЛ ДОРОГО" sub="как по учебнику ✓" size={42} subC="#22B573" /></QCard>
    </g>} />
);
const SBut: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="down" R={{ arms: 'chest', eyes: 'wide', mouth: 'o', look: 0 }} T={{ arms: 'chest', eyes: 'wide', mouth: 'o', look: 0 }}
    over={<g>
      <QCard x={C} y={CY} w={520} h={150} f={f} start={3}><CardText text="НО ДАЛЬШЕ…" size={64} color="#E2553A" /></QCard>
    </g>} />
);
const SCta: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="up" R={{ arms: 'wave', mouth: 'grin', look: 0 }} T={{ arms: 'point', facing: -1, mouth: 'smile', look: 0 }}
    over={<g>
      <g transform={`scale(1)`} opacity={ease(f, 2, 10)}><Avatar x={C} y={200} r={110} id="ctaAv" /></g>
      <QCard x={C} y={390} w={560} h={110} f={f} start={8}><CardText text="КВАНТУМ КАПИТАЛ" size={46} /></QCard>
      <SubscribeBtn x={C} y={980} f={f} start={d * 0.3} />
    </g>} />
);
const SFomo: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="up" R={{ arms: 'hold', holding: 'phone', eyes: 'hearts', mouth: 'o', look: 0.2 }} T={{ arms: 'hips', mouth: 'flat', look: -0.7 }} T2={{ arms: 'point', facing: -1, mouth: 'smirk' }} swap={0.5}
    over={<g>
      <QCard x={C} y={CY} w={760} h={170} head="У ЭТОГО ЕСТЬ ИМЯ" headC="#8B5CF6" f={f} start={d * 0.25}><CardText text="FOMO" sub="страх упустить выгоду" size={70} color="#8B5CF6" /></QCard>
    </g>} />
);
const SAsk: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="up" R={{ arms: 'forward', mouth: 'smile', look: 0 }} T={{ arms: 'chin', mouth: 'smirk', look: 0 }}
    over={<g>
      <QCard x={C} y={CY} w={780} h={170} head="ВОПРОС ТЕБЕ" f={f} start={4}><CardText text="А ТЫ БЫ УДЕРЖАЛСЯ?" sub="напиши в комментариях" size={52} /></QCard>
    </g>} />
);
const SWhy: React.FC<SP & { psy?: boolean }> = ({ f, d, psy }) => (
  <HostStudio f={f} d={d} poster="crash" R={{ arms: 'chin', mouth: 'flat' }} T={{ arms: psy ? 'point' : 'chin', facing: psy ? -1 : 1, mouth: psy ? 'smile' : 'flat' }}
    over={psy ? (
      <g>
        <QCard x={C - 310} y={CY} w={560} h={150} head="ЛОГИКА" headC="#2E7BE6" f={f} start={4}><CardText text="ВЫШЕЛ ВОВРЕМЯ" size={36} color="#2E7BE6" /></QCard>
        <QCard x={C + 310} y={CY} w={560} h={150} head="ПСИХОЛОГИЯ" headC="#E2553A" f={f} start={d * 0.35}><CardText text="КУПИЛ СНОВА В ИЮНЕ" size={36} color="#E2553A" /></QCard>
        <Stamp x={C} y={CY + 100} text="ПСИХОЛОГИЯ ПОБЕДИЛА" f={f} start={Math.round(d * 0.5)} rot={-4} size={50} />
      </g>
    ) : (
      <QCard x={C} y={CY} w={820} h={170} head="ВОПРОС" f={f} start={4}><CardText text="ПОЧЕМУ ГЕНИЙ ПРОИГРАЛ?" sub="не потому, что был глуп" size={50} /></QCard>
    )} />
);
const LESSON_POSE: Record<number, { R: any; T: any; R2?: any; T2?: any; poster: any }> = {
  1: { R: { arms: 'up', eyes: 'wide', mouth: 'o', jump: true }, T: { arms: 'point', facing: -1, mouth: 'smile' }, poster: 'crash' },
  2: { R: { arms: 'hold', holding: 'phone', eyes: 'hearts', mouth: 'o' }, T: { arms: 'hips', mouth: 'flat' }, T2: { arms: 'point', facing: -1, mouth: 'smirk' }, poster: 'up' },
  3: { R: { arms: 'chin', mouth: 'flat' }, T: { arms: 'chest', mouth: 'smile' }, R2: { eyes: 'wide', mouth: 'o' }, poster: 'q' },
  4: { R: { arms: 'cheer', mouth: 'grin' }, T: { arms: 'point', facing: -1, mouth: 'flat' }, R2: { arms: 'chest', eyes: 'wide', mouth: 'o' }, poster: 'down' },
};
const SLesson: React.FC<SP & { n: number; title: string; sub: string }> = ({ f, d, n, title, sub }) => {
  const p = LESSON_POSE[n];
  return (
    <HostStudio f={f} d={d} poster={p.poster} R={p.R} T={p.T} R2={p.R2} T2={p.T2} swap={0.6}
      over={<g>
        <QCard x={C} y={CY + 6} w={900} h={180} head={`УРОК ${n}`} headC={['', '#2E7BE6', '#8B5CF6', '#22B573', '#E2553A'][n]} f={f} start={4}><CardText text={title} sub={sub} size={48} /></QCard>
        {n === 4 && <Stamp x={C} y={400} text="СТАВКА" f={f} start={Math.round(d * 0.65)} />}
      </g>} />
  );
};
const SRules: React.FC<SP> = ({ f, d }) => (
  <HostStudio f={f} d={d} poster="flat" R={{ arms: 'chin', mouth: 'flat' }} R2={{ arms: 'up', mouth: 'grin' }} T={{ arms: 'point', facing: -1, mouth: 'smile' }} swap={0.6}
    over={<g>
      <QCard x={C} y={CY + 6} w={900} h={180} head="ТВОИ ПРАВИЛА" headC="#22B573" f={f} start={d * 0.35}><CardText text="БЕЗ ПРАВИЛ НЕ УСТОЯТЬ" sub="даже Ньютон не устоял" size={46} /></QCard>
    </g>} />
);

// ------------------------------------------------------------------ registry
const withDefs = (C: React.FC<SP>): React.FC<SP> => (p) => (
  <g>
    <PropDefs />
    <C {...p} />
  </g>
);
const v = <T,>(C: React.FC<SP & T>, extra: T): React.FC<SP> => withDefs((p) => <C {...p} {...extra} />);
const M = (C: React.FC<SP>) => withDefs(C);

export const MAP: Record<string, React.FC<SP>> = {
  apple: M(AppleScene),
  orbits: M(Orbits),
  genius: v(Portrait, { badge: 'ГЕНИЙ', sub: 'ИСААК НЬЮТОН', hosts: true }),
  crash_hook: M(CrashHook),
  not_war: M(NotWar),
  promise: M(SPromise),
  gravity: M(GravityPrice),
  title: M(TitleCard),
  london: v(London, { variant: 'dawn' }),
  war: v(London, { variant: 'war' }),
  debts: M(Debts),
  company: M(SouthSeaHouse),
  founded: M(Founded),
  monopoly: v(SeaMap, { variant: 'monopoly' }),
  problem: M(Storyteller),
  spain: v(SeaMap, { variant: 'spain' }),
  ships: v(SeaMap, { variant: 'ships' }),
  story: M(Storyteller),
  offer: M(Offer),
  step1: v(Step, { n: 1 }),
  step2: v(Step, { n: 2 }),
  step3: v(Step, { n: 3 }),
  engine: M(Engine),
  must_rise: v(Engine, { must: true }),
  parliament: M(Parliament),
  p128: v(PriceStep, { from: 0, to: 0.3 }),
  p350: v(PriceStep, { from: 0.3, to: 3.5 }),
  p600: v(PriceStep, { from: 3.5, to: 4.9 }),
  p950: v(PriceStep, { from: 4.9, to: 5.9 }),
  p1050: v(PriceStep, { from: 5.9, to: 6.25, big: '×8' }),
  alley: M(Alley),
  coffee: v(Alley, { coffee: true }),
  coachman: M(Coachman),
  bubbles: M(Bubbles),
  legend: v(Bubbles, { legend: true }),
  they_paid: v(Bubbles, { paid: true }),
  hero: v(Portrait, { badge: 'НАШ ГЕРОЙ', hosts: true }),
  newton77: v(Portrait, { badge: 'ПРЕЗИДЕНТ КОРОЛЕВСКОГО ОБЩЕСТВА', age: true }),
  mint: M(Mint),
  half: v(Study, { variant: 'half' }),
  unknown: M(SUnknown),
  sells: v(Study, { variant: 'sells' }),
  profit: v(Study, { variant: 'profit' }),
  income: v(Study, { variant: 'income' }),
  textbook: M(STextbook),
  but: M(SBut),
  cta: M(SCta),
  kept_rising: v(Window, { variant: 'rising' }),
  neighbors: v(Window, { variant: 'neighbors' }),
  watching: v(Window, { variant: 'watching' }),
  fomo: M(SFomo),
  ask: M(SAsk),
  breaks: M(Breaks),
  buys_back: M(BuysBack),
  slide: M(Slide),
  all_in: M(AllIn),
  gravity_on: M(GravityOn),
  leak: M(Leak),
  september: v(Alley, { coffee: true, panic: true }),
  quarter: v(PriceStep, { from: 8.2, to: 9.3, red: true, big: '< ¼' }),
  p124: v(PriceStep, { from: 9.3, to: 11, red: true }),
  ruined: v(Coachman, { ruined: true }),
  newton_loss: v(NewtonLoss, { variant: 'counter' }),
  lost_all: v(NewtonLoss, { variant: 'bars' }),
  letter: v(Study, { variant: 'letter' }),
  attributed: v(QuoteScene, { tease: true }),
  quote: M(QuoteScene),
  why: M(SWhy),
  april_right: v(Brain, { variant: 'april' }),
  psychology: v(SWhy, { psy: true }),
  lesson1: v(SLesson, { n: 1, title: 'ЦЕНУ ДВИГАЕТ ТОЛПА', sub: 'и сходит с ума дольше, чем ты ждёшь' }),
  lesson2: v(SLesson, { n: 2, title: 'САМАЯ ОПАСНАЯ СДЕЛКА', sub: 'та, что глядя на чужую прибыль' }),
  lesson3: v(SLesson, { n: 3, title: 'ОТКУДА У КОМПАНИИ ДЕНЬГИ?', sub: 'иначе — из твоего кармана' }),
  lesson4: v(SLesson, { n: 4, title: 'ВСЁ В ОДНУ БУМАГУ', sub: 'это не смелость, а ставка' }),
  not_past: v(HistoryMontage, { notPast: true }),
  history: M(HistoryMontage),
  people_same: M(PeopleSame),
  rules: M(SRules),
  next_time: M(NextTime),
  fell: M(Fell),
};
MAP.default = MAP.apple;
void H; void clamp; void interpolate;
