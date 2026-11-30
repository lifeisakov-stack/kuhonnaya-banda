// Sets (backgrounds) for ink-doc scenes. Each set draws the environment; actors and props are layered on top by InkVideo.
import React from 'react';
import { INK, PAL, ink, rnd, Box, Glow, Poly, W, H, SceneCtx, lerp, clamp01 } from './core';
import { CashStack, Bundle, Item } from './props';
import { Sky, Wall, Floor, Window, Shelf, Frame, Door, HangLamp, DeskLamp, Desk, Plant, Column, Counter, Monitor, Car, Building, Skyline, Shop, StreetLamp, Container, Crane, Water, Ship, Chandelier, Darken, Sepia } from './blocks';
import { Guy } from './Guy';

type SetFn = (c: SceneCtx) => React.ReactNode;
const o = (c: SceneCtx, k: string) => c.o[k] as never;

// ---------- reusable interiors
const Office: React.FC<{ c: SceneCtx; wall?: string; dark?: boolean; lamp?: boolean; view?: string }> = ({ c, wall = '#7a8a7a', dark, lamp, view = 'day' }) => (
  <g>
    <Wall y1={780} color={wall} tex="plaster" />
    <Window x={1320} y={170} w={340} h={360} view={dark ? 'night' : view} blinds />
    <Shelf x={150} y={200} w={360} h={560} fill="files" seed={3} />
    <Frame x={700} y={240} w={180} h={130} />
    <rect x={560} y={560} width={110} height={220} fill="#6a6a62" {...ink(3)} />
    {[0, 1, 2].map((i) => <g key={i}><rect x={566} y={568 + i * 70} width={98} height={64} fill="#7a7a72" {...ink(2)} /><rect x={600} y={590 + i * 70} width={30} height={8} fill="#c9c3b8" {...ink(1)} /></g>)}
    <Floor y={780} color="#6e5a46" tex="boards" />
    {lamp !== false && <DeskLamp x={1200} y={760} face={-1} />}
    {dark && <Darken o={0.42} />}
    {dark && <Glow x={1150} y={700} r={420} o={0.55} />}
  </g>
);
const DeskFront: React.FC<{ y?: number; w?: number; dark?: boolean }> = ({ y = 760, w = 680, dark }) => (
  <g>
    <Desk x={960} y={y} w={w} h={240} />
    <Item k="paper" x={800} y={y - 12} s={1} />
    {dark && <rect x={960 - w / 2} y={y} width={w} height={260} fill="#0c0a14" opacity={0.35} />}
  </g>
);

const Basement: React.FC<{ c: SceneCtx }> = ({ c }) => (
  <g>
    <Wall y1={800} color={o(c, 'dark') ? '#4a4a44' : '#6a675c'} tex="brick" />
    {[300, 1000, 1620].map((x, i) => <path key={i} d={`M${x} -20 V800`} stroke="#5a5048" strokeWidth={26} />)}
    <path d="M-100 120 H2100" stroke="#5a5a5a" strokeWidth={22} />
    <path d="M-100 120 H2100" fill="none" {...ink(2)} />
    <Floor y={800} color="#55524a" tex="tiles" />
    {o(c, 'stacks') && (
      <g>
        <CashStack x={330} y={860} s={1.6} rows={7} seed={1} />
        <CashStack x={1600} y={860} s={1.7} rows={7} seed={2} />
        <CashStack x={700} y={820} s={1.1} rows={6} seed={3} />
        <CashStack x={1250} y={820} s={1.15} rows={6} seed={4} />
        <CashStack x={120} y={1000} s={1.4} rows={5} seed={5} />
        <CashStack x={1820} y={1000} s={1.4} rows={5} seed={6} />
      </g>
    )}
    <HangLamp x={960} y={160} len={180} f={c.f} bare o={o(c, 'dark') ? 0.7 : 1} />
    {o(c, 'dark') && <Darken o={0.35} />}
  </g>
);

// ---------- maps
const PLACES: Record<string, [number, number]> = { us: [900, 390], mx: [720, 610], dc: [1180, 380], co: [1130, 870], ae: [1180, 560], pk: [1330, 520] };
const NA = [380, 150, 620, 120, 900, 160, 1150, 170, 1320, 260, 1290, 330, 1220, 360, 1200, 450, 1100, 500, 1020, 520, 980, 580, 900, 560, 860, 640, 920, 720, 980, 770, 1040, 800, 1000, 820, 900, 760, 800, 700, 700, 660, 600, 560, 560, 460, 480, 360, 400, 260];
const SA = [1040, 830, 1120, 800, 1220, 840, 1320, 900, 1340, 980, 1300, 1100, 1200, 1160, 1100, 1120, 1060, 1000, 1030, 900];
const MapAm: React.FC<{ c: SceneCtx }> = ({ c }) => {
  const m = (c.o.map ?? {}) as { routes?: [string, string, string][]; pins?: string[]; envelope?: boolean };
  return (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#4a6260" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#hatchL)" opacity={0.5} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M-100 ${i * 100} H${W + 100} M${i * 170} -100 V${H + 100}`} stroke="#d8cfb4" strokeWidth={1} opacity={0.15} />)}
      <Poly pts={NA} fill="#c9b48a" sw={3.5} />
      <Poly pts={SA} fill="#c9b48a" sw={3.5} />
      <path d="M560 470 Q760 500 1000 500" fill="none" stroke="#7a4a2a" strokeWidth={3} strokeDasharray="12 8" />
      <path d="M560 470 Q760 500 1000 500" fill="none" {...ink(0)} />
      {[[700, 300], [1000, 280], [820, 420], [1100, 420]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q20 -10 40 0 q20 10 40 0`} fill="none" stroke="#8a6a4a" strokeWidth={2} />)}
      <text x={880} y={330} fontSize={44} fontFamily="Georgia, serif" fontWeight={700} fill="#4a3624" opacity={0.85}>USA</text>
      <text x={640} y={660} fontSize={36} fontFamily="Georgia, serif" fontWeight={700} fill="#4a3624" opacity={0.85}>MEXICO</text>
      <text x={1120} y={960} fontSize={32} fontFamily="Georgia, serif" fontWeight={700} fill="#4a3624" opacity={0.85}>COLOMBIA</text>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#7a5a30" opacity={0.12} />
      {(m.routes ?? []).map(([a, b, col], i) => {
        const [x1, y1] = PLACES[a], [x2, y2] = PLACES[b];
        const mx = (x1 + x2) / 2 + (i % 2 ? 120 : -120), my = (y1 + y2) / 2;
        const len = 900;
        const prog = clamp01(c.f / 45);
        return (
          <g key={i}>
            <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={col} strokeWidth={30} opacity={0.35} filter="url(#blur6)" strokeDasharray={len} strokeDashoffset={len * (1 - prog)} />
            <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - prog)} />
            {Array.from({ length: 6 }).map((_, j) => {
              const t = ((c.f / 60 + j / 6) % 1) * prog;
              const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
              const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
              return m.envelope ? <Item key={j} k="envelope" x={px} y={py} s={0.7} /> : <Bundle key={j} x={px} y={py} w={40} h={12} />;
            })}
          </g>
        );
      })}
      {(m.pins ?? []).map((p) => <g key={p}><circle cx={PLACES[p][0]} cy={PLACES[p][1]} r={14} fill="#c4402e" {...ink(3)} /></g>)}
      {[[640, 520], [760, 700], [980, 420], [1160, 300]].map(([x, y], i) => <Guy key={i} a={{ k: 'man', x, y, s: 0.28, seed: i + 2 }} f={c.f} d={c.d} />)}
    </g>
  );
};

// crude world continents (equirectangular-ish)
const WORLD: number[][] = [
  [180, 180, 520, 140, 640, 200, 600, 330, 520, 420, 470, 470, 400, 400, 300, 330, 200, 260],
  [470, 500, 560, 520, 620, 600, 600, 740, 540, 860, 500, 820, 480, 660],
  [860, 180, 1060, 150, 1120, 230, 1040, 300, 960, 330, 880, 300],
  [900, 360, 1080, 350, 1140, 460, 1100, 620, 1020, 720, 960, 640, 900, 500],
  [1100, 160, 1600, 140, 1760, 240, 1700, 360, 1560, 420, 1420, 440, 1320, 500, 1220, 420, 1140, 320],
  [1560, 640, 1720, 620, 1760, 720, 1640, 760, 1560, 720],
];
const MapWorld: React.FC<{ c: SceneCtx; routes?: boolean; eu?: boolean }> = ({ c, routes, eu }) => {
  const m = (c.o.map ?? {}) as { routes?: [string, string, string][] };
  return (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#3e5656" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#hatchL)" opacity={0.5} />
      <g transform={eu ? 'translate(-560 160) scale(1.5)' : 'translate(0 60)'}>
        {WORLD.map((p, i) => <Poly key={i} pts={p} fill="#c4ab7e" sw={eu ? 1.4 : 3} />)}
        {eu && <g><Poly pts={[1032, 192, 1046, 190, 1048, 198, 1034, 200]} fill="#c4402e" sw={1.2} /><circle cx={1040} cy={195} r={18 + Math.sin(c.f / 6) * 3} fill="none" stroke="#c4402e" strokeWidth={2} /></g>}
        {(m.routes ?? []).map(([a, b, col], i) => {
          const [x1, y1] = PLACES[a], [x2, y2] = PLACES[b];
          return <path key={i} d={`M${x1} ${y1 - 60} Q${(x1 + x2) / 2} ${y1 - 160} ${x2} ${y2 - 60}`} fill="none" stroke={col} strokeWidth={8} strokeDasharray="20 12" strokeDashoffset={-c.f * 2} />;
        })}
        {routes && Array.from({ length: 12 }).map((_, i) => {
          const a = WORLD[i % 6], b = WORLD[(i * 5 + 2) % 6];
          const x1 = a[0] + 60, y1 = a[1] + 60, x2 = b[2] - 40, y2 = b[3] + 80;
          return <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 120} ${x2} ${y2}`} fill="none" stroke={i % 2 ? '#d8b85a' : '#c4402e'} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-c.f * 2 - i * 9} opacity={0.9} />;
        })}
      </g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#7a5a30" opacity={0.12} />
    </g>
  );
};

// ---------- the sets
export const SETS: Record<string, SetFn> = {
  bank: (c) => (
    <g>
      <Wall y1={760} color="#cfc4aa" tex="tiles" />
      {[300, 760, 1220, 1680].map((x, i) => <Window key={i} x={x - 120} y={110} w={240} h={420} arch view="day" />)}
      {[80, 530, 990, 1450, 1900].map((x) => <Column key={x} x={x} y0={60} y1={740} w={100} />)}
      <Floor y={760} color="#d8cfbc" tex="tiles" />
      <path d="M1050 860 H1700" stroke="#7a2a2a" strokeWidth={8} />
      {[1050, 1250, 1450, 1650].map((x) => <g key={x}><path d={`M${x} 930 V840`} {...ink(6)} stroke="#c9a24a" /><circle cx={x} cy={836} r={10} fill="#c9a24a" {...ink(2)} /></g>)}
      <Plant x={180} y={900} s={1.2} f={c.f} />
      <Plant x={1820} y={900} s={1.2} f={c.f} />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#fff1c4" opacity={0.06} />
    </g>
  ),
  teller: (c) => (
    <g>
      <Wall y1={1100} color="#b8b09a" tex="tiles" />
      <rect x={520} y={160} width={880} height={560} fill="#bcd0d0" opacity={0.5} />
      <Shelf x={600} y={240} w={280} h={300} fill="files" />
      <rect x={1100} y={220} width={240} height={160} fill="#7a8a7a" {...ink(3)} />
      <path d="M520 160 H1400 V720 H520 Z" fill="none" stroke="#5c4a3a" strokeWidth={30} />
      <path d="M520 160 H1400 V720 H520 Z" fill="none" {...ink(3)} />
      <path d="M560 200 L760 200 L600 700 L460 700 Z" fill="#fff" opacity={0.12} />
      <Plant x={1560} y={720} s={1} f={c.f} />
    </g>
  ),
  counter_top: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#6e5038" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#boards)" />
      <Glow x={960} y={500} r={700} o={0.5} />
      <Item k="paper" x={360} y={300} s={2} />
      <Item k="pen" x={1560} y={820} s={2} />
      <Darken o={0.15} />
    </g>
  ),
  tellers: (c) => (
    <g>
      <Wall y1={760} color="#b8b09a" tex="tiles" />
      {[230, 610, 990, 1370, 1750].map((x) => <g key={x}><rect x={x - 160} y={300} width={320} height={320} fill="#9ab0b0" opacity={0.5} {...ink(3)} /><Guy a={{ k: 'teller', x, y: 760, s: 0.8, seed: x }} f={c.f} d={c.d} /></g>)}
      <Counter y={600} h={200} color="#6e5038" />
      {[230, 610, 990, 1370, 1750].map((x) => <HangLamp key={x} x={x} y={140} len={140} f={c.f} o={0.5} />)}
      <Floor y={800} color="#d8cfbc" tex="tiles" />
    </g>
  ),
  city_dusk: (c) => (
    <g>
      <Sky kind="dusk" y1={1000} f={c.f} />
      <Skyline y={1000} seed={5} lit={0.5} color="#4a4558" hmin={200} hmax={520} />
      <Glow x={960} y={300} r={500} o={0.35} />
      <Building x={760} y={1000} w={400} h={920} color="#3e4a5a" lit={0.7} seed={9} roof />
      <path d="M960 70 V20" {...ink(4)} />
      <circle cx={960} cy={18} r={10} fill="#ff6a4a" />
      <Floor y={1000} color="#3a3a3e" tex="none" />
      <Car x={300} y={1060} s={0.6} kind="sedan" color="#5f6a7a" f={c.f} />
    </g>
  ),
  map_am: (c) => <MapAm c={c} />,
  map_world: (c) => <MapWorld c={c} />,
  map_eu: (c) => <MapWorld c={c} eu />,
  globe: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#1a2230" />
      {Array.from({ length: 80 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 9) * H} r={1 + rnd(i + 2) * 1.5} fill="#fff8e0" opacity={0.5} />)}
      <Glow x={960} y={540} r={560} o={0.35} id="glowB" />
      <circle cx={960} cy={540} r={380} fill="#3e6670" {...ink(4)} />
      <g clipPath="url(#globeClip)">
        <defs><clipPath id="globeClip"><circle cx={960} cy={540} r={380} /></clipPath></defs>
        <g transform={`translate(${-(c.f * 1.5) % 760} 0)`}>
          {[0, 760].map((dx) => <g key={dx} transform={`translate(${dx + 200} 200) scale(0.42)`}>{WORLD.map((p, i) => <Poly key={i} pts={p} fill="#c4ab7e" sw={6} />)}</g>)}
        </g>
        {o(c, 'routes') && Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${700 + rnd(i) * 500} ${360 + rnd(i + 4) * 360} Q${960} ${200 + rnd(i + 2) * 100} ${700 + rnd(i + 8) * 500} ${360 + rnd(i + 6) * 360}`} fill="none" stroke="#7dd36b" strokeWidth={4} strokeDasharray="12 8" strokeDashoffset={-c.f * 2} />)}
        {o(c, 'slice') && <path d={`M960 540 L${960 + 380 * Math.cos(-1.2)} ${540 + 380 * Math.sin(-1.2)} A380 380 0 0 1 ${960 + 380 * Math.cos(-0.95)} ${540 + 380 * Math.sin(-0.95)} Z`} fill="#c4402e" opacity={0.75} {...ink(3)} transform={`translate(${clamp01(c.f / 30) * 40} ${-clamp01(c.f / 30) * 40})`} />}
      </g>
      <circle cx={960} cy={540} r={380} fill="url(#headShade)" />
      <circle cx={960} cy={540} r={380} fill="none" {...ink(4)} />
    </g>
  ),
  meeting: (c) => (
    <g>
      <Wall y1={760} color="#5e6a66" tex="panel" />
      <Window x={240} y={150} w={300} h={380} view="day" blinds />
      <Window x={1380} y={150} w={300} h={380} view="day" blinds />
      <Frame x={820} y={200} w={280} h={180} />
      <Floor y={760} color="#5c4a3a" tex="boards" />
      <HangLamp x={960} y={60} len={100} f={c.f} />
    </g>
  ),
  split: (c) => (
    <g>
      <Wall y1={840} color="#5e5c56" tex="brick" x1={960} />
      <Wall y1={840} color="#86a8a0" tex="plaster" x0={960} />
      <Floor y={840} color="#4a463e" tex="boards" />
      <path d="M960 -100 V1200" {...ink(8)} />
      <Glow x={1400} y={500} r={500} o={0.4} />
    </g>
  ),
  evidence: (c) => (
    <g>
      <Wall y1={820} color="#4a4e4c" tex="plaster" />
      <rect x={260} y={120} width={1100} height={600} fill="#8a6a4a" {...ink(4)} />
      <rect x={260} y={120} width={1100} height={600} fill="url(#hatchL)" opacity={0.3} />
      {Array.from({ length: 14 }).map((_, i) => { const x = 320 + (i % 5) * 210 + rnd(i) * 40, y = 160 + Math.floor(i / 5) * 190 + rnd(i + 3) * 30; return <g key={i}><rect x={x} y={y} width={120} height={i % 3 ? 90 : 140} fill={i % 3 ? '#efe7cf' : '#c9c3b8'} {...ink(2)} transform={`rotate(${(rnd(i + 5) - 0.5) * 10} ${x} ${y})`} />{i % 3 === 0 && <circle cx={x + 60} cy={y + 50} r={28} fill="#e8b98e" {...ink(2)} />}<circle cx={x + 60} cy={y + 6} r={6} fill="#c4402e" /></g>; })}
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${380 + rnd(i) * 900} ${170 + rnd(i + 1) * 500} L${380 + rnd(i + 7) * 900} ${170 + rnd(i + 8) * 500}`} stroke="#c4402e" strokeWidth={3} />)}
      <Floor y={820} color="#3e3a34" tex="boards" />
      <HangLamp x={800} y={60} len={80} f={c.f} />
      <Darken o={0.2} />
    </g>
  ),
  vault: (c) => {
    const open = o(c, 'open') || o(c, 'broken') || o(c, 'coinsin');
    return (
      <g>
        <Wall y1={860} color="#6a6a66" tex="tiles" />
        <circle cx={900} cy={470} r={340} fill="#4a4a48" {...ink(4)} />
        {open ? <g>
          <circle cx={900} cy={470} r={300} fill="#1a1816" />
          {o(c, 'coinsin') && Array.from({ length: 40 }).map((_, i) => <ellipse key={i} cx={760 + rnd(i) * 280} cy={700 - rnd(i + 3) * 200 * clamp01(c.f / 60)} rx={24} ry={10} fill="#e0b84a" {...ink(2)} />)}
          {!o(c, 'coinsin') && <g>{Array.from({ length: 8 }).map((_, i) => <Bundle key={i} x={700 + i * 60} y={760 + rnd(i) * 30} w={40} h={12} />)}</g>}
          {o(c, 'broken') && Array.from({ length: 20 }).map((_, i) => { const t = (c.f / 40 + i / 20) % 1; return <ellipse key={i} cx={900 + t * 700} cy={600 + Math.sin(i) * 60 + t * 200} rx={18} ry={8} fill="#e0b84a" {...ink(1.5)} />; })}
          <g transform={`translate(${o(c, 'broken') ? 0 : 0} 0)`}><circle cx={1420} cy={470} r={300} fill="#7a7a76" {...ink(4)} transform="scale(0.35 1) translate(2550 0)" /></g>
        </g> : <g>
          <circle cx={900} cy={470} r={300} fill="#8a8a84" {...ink(4)} />
          <circle cx={900} cy={470} r={240} fill="none" {...ink(3)} />
          <g transform={`rotate(${c.f * 0.3} 900 470)`}>{[0, 60, 120].map((a) => <path key={a} d={`M900 470 L${900 + Math.cos((a * Math.PI) / 180) * 140} ${470 + Math.sin((a * Math.PI) / 180) * 140} M900 470 L${900 - Math.cos((a * Math.PI) / 180) * 140} ${470 - Math.sin((a * Math.PI) / 180) * 140}`} {...ink(14)} stroke="#5a5a56" />)}</g>
          <circle cx={900} cy={470} r={44} fill="#5a5a56" {...ink(3)} />
          <path d="M1120 380 l-30 40 l20 10 l-30 50" fill="none" stroke="#f2d38a" strokeWidth={5} />
          <Glow x={1100} y={430} r={120} o={0.7} />
        </g>}
        <Floor y={860} color="#55524a" tex="tiles" />
        <Darken o={0.2} />
      </g>
    );
  },
  corridor: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#1a1714" />
      <Poly pts={[-100, -100, 760, 380, 760, 700, -100, 1180]} fill="#4a443c" sw={3} />
      <Poly pts={[2020, -100, 1160, 380, 1160, 700, 2020, 1180]} fill="#423c35" sw={3} />
      <Poly pts={[-100, 1180, 760, 700, 1160, 700, 2020, 1180]} fill="#3a342c" sw={3} />
      <Poly pts={[-100, -100, 760, 380, 1160, 380, 2020, -100]} fill="#2a2620" sw={3} />
      {Array.from({ length: 9 }).map((_, i) => {
        const k = 1 - i / 10; const side = i % 2 ? 1 : -1;
        const x = side < 0 ? lerp(760, 30, k * k) : lerp(1160, 1890, k * k);
        const h = lerp(140, 620, k * k), w = h * 0.42;
        const y = lerp(560, 760, k * k) - h * 0.5;
        return <g key={i}><rect x={side < 0 ? x : x - w} y={y - h * 0.5} width={w} height={h} fill={o(c, 'closed') ? '#5a2a24' : '#6e5038'} {...ink(2.5)} /><text x={side < 0 ? x + w / 2 : x - w / 2} y={y - h * 0.25} textAnchor="middle" fontSize={h * 0.16} fontWeight={800} fill="#e9dfc8" fontFamily="Georgia, serif">{i + 1}</text>{o(c, 'closed') && <rect x={(side < 0 ? x : x - w) + w * 0.1} y={y} width={w * 0.8} height={h * 0.12} fill="#c4402e" {...ink(1.5)} />}</g>;
      })}
      {[300, 700, 1000].map((y, i) => <g key={i}><Glow x={960} y={lerp(120, 400, i / 3)} r={lerp(260, 80, i / 3)} o={0.6} /></g>)}
      <Glow x={960} y={540} r={200} o={0.5} />
    </g>
  ),
  basement: (c) => <Basement c={c} />,
  shop: (c) => (
    <g>
      <Wall y1={760} color="#cbbf9e" tex="plaster" />
      <Shelf x={1060} y={160} w={700} h={480} fill="bottles" seed={7} />
      <Frame x={300} y={200} w={220} h={160} gold art="#8a6a7a" />
      <HangLamp x={600} y={60} len={80} f={c.f} />
      <HangLamp x={1400} y={60} len={80} f={c.f} />
      <Floor y={840} color="#a89a7a" tex="tiles" />
    </g>
  ),
  office80: (c) => (
    <g>
      <Wall y1={780} color={o(c, 'dark') ? '#4a4438' : '#8a7a5a'} tex="panel" />
      <Window x={1360} y={160} w={320} h={340} view={o(c, 'dark') ? 'night' : 'day'} blinds />
      <Shelf x={160} y={180} w={380} h={580} fill="files" seed={5} />
      <Frame x={720} y={220} w={200} h={150} art="#6a7a5a" />
      <Floor y={780} color="#5c4a3a" tex="boards" />
      <DeskLamp x={1250} y={770} face={-1} />
      {o(c, 'dark') && <Darken o={0.45} />}
      {o(c, 'dark') && <Glow x={1150} y={700} r={500} o={0.6} />}
    </g>
  ),
  desk_top: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={o(c, 'sepia') ? '#8a6a44' : '#7a5636'} />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#boards)" />
      <Glow x={960} y={480} r={760} o={0.55} />
      <Item k="pen" x={260} y={880} s={1.6} />
      <Item k="paper" x={1700} y={220} s={2.4} />
      {o(c, 'sepia') && <Sepia />}
      <Darken o={0.12} />
    </g>
  ),
  mansion: (c) => (
    <g>
      <Sky kind="day" y1={760} f={c.f} />
      <rect x={-100} y={700} width={W + 200} height={500} fill="#6a8a5a" />
      <Box x={460} y={250} w={1000} h={520} fill="#e6dfcc" tex="plaster" />
      <Poly pts={[420, 260, 960, 60, 1500, 260]} fill="#7a3a2a" />
      {[560, 760, 1120, 1320].map((x) => <Window key={x} x={x - 60} y={330} w={120} h={150} view="day" />)}
      {[560, 760, 1120, 1320].map((x) => <Window key={`b${x}`} x={x - 60} y={560} w={120} h={150} view="day" />)}
      <Door x={890} y={540} w={140} h={230} color="#5c3d25" />
      {[500, 1420].map((x) => <Column key={x} x={x} y0={300} y1={740} w={60} />)}
      <path d="M760 1200 L880 770 H1040 L1160 1200 Z" fill="#c9bfa4" {...ink(3)} />
      <Plant x={360} y={820} s={1.6} f={c.f} />
      <Plant x={1560} y={820} s={1.6} f={c.f} />
      {o(c, 'swallow') && <g>{Array.from({ length: 16 }).map((_, i) => { const t = ((c.f / 50) + i / 16) % 1; return <Bundle key={i} x={lerp(100, 960, t) + Math.sin(i) * 30} y={lerp(1000, 660, t) + Math.cos(i * 2) * 30} />; })}<path d="M890 640 Q960 720 1030 640" fill="#2a1a14" {...ink(3)} /></g>}
      {o(c, 'pricetag') && <g transform={`rotate(${Math.sin(c.f / 15) * 4} 1500 200)`}><path d="M1500 200 L1460 300" {...ink(3)} /><path d="M1380 300 H1560 L1600 360 L1560 420 H1380 Z" fill="#e9dfc8" {...ink(3)} /><text x={1460} y={385} textAnchor="middle" fontSize={64} fontWeight={900} fill="#b8463a" fontFamily="sans-serif">$$$</text></g>}
    </g>
  ),
  taxoffice: (c) => (
    <g>
      <Wall y1={780} color="#8a8a7a" tex="plaster" />
      <Shelf x={1300} y={160} w={460} h={600} fill="files" seed={9} />
      <Window x={240} y={170} w={300} h={340} view="day" blinds />
      <Frame x={720} y={220} w={180} h={140} art="#5a6a7a" />
      <Floor y={780} color="#6a5a4a" tex="boards" />
    </g>
  ),
  steps3: (c) => (
    <g>
      <Sky kind="dusk" y1={1080} f={c.f} clouds={false} />
      <Glow x={1500} y={260} r={420} o={0.8} />
      <Door x={1430} y={110} w={150} h={240} open glow />
      {[0, 1, 2].map((i) => <g key={i}><Box x={220 + i * 420} y={760 - i * 220} w={1700 - i * 420} h={240 + i * 220} fill={['#8d8a80', '#7d7a70', '#6d6a60'][i]} tex="brick" hatch="r" /><text x={420 + i * 420} y={860 - i * 220} fontSize={120} fontWeight={900} fill="#f2ead6" stroke={INK} strokeWidth={4} fontFamily="Georgia, serif">{i + 1}</text></g>)}
    </g>
  ),
  bank_door: (c) => (
    <g>
      <Sky kind="day" y1={700} f={c.f} />
      <Box x={600} y={100} w={1400} h={760} fill="#c9c0a8" tex="tiles" />
      <Poly pts={[560, 120, 1300, -40, 2040, 120]} fill="#a89e86" />
      {[700, 960, 1640, 1900].map((x) => <Column key={x} x={x} y0={160} y1={820} w={90} />)}
      <Door x={1180} y={420} w={300} h={420} open glow />
      <rect x={-100} y={860} width={W + 200} height={300} fill="#8d8a80" {...ink(3)} />
      <path d="M-100 940 H2100" stroke={INK} strokeWidth={2} opacity={0.3} />
      <Plant x={1080} y={860} s={1.1} f={c.f} />
    </g>
  ),
  pipes: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#24282a" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#hatchL)" opacity={0.6} />
      {Array.from({ length: 9 }).map((_, i) => {
        const y0 = 100 + i * 110;
        const d = `M-100 ${y0} H${300 + rnd(i) * 300} V${y0 + (rnd(i + 1) - 0.5) * 300} H${900 + rnd(i + 2) * 300} V${y0 + (rnd(i + 3) - 0.5) * 200} H2100`;
        return <g key={i}><path d={d} fill="none" stroke="#6a6a62" strokeWidth={34} strokeLinejoin="round" /><path d={d} fill="none" {...ink(2.5)} /><path d={d} fill="none" stroke={o(c, 'coins') ? '#f2c84a' : '#9fe39a'} strokeWidth={8} strokeDasharray="10 70" strokeDashoffset={-c.f * (6 + i)} strokeLinecap="round" opacity={0.9} /></g>;
      })}
      {[[400, 300], [1200, 700], [900, 200], [1500, 500]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={30} fill="#7a7a72" {...ink(3)} /><path d={`M${x - 20} ${y} h40 M${x} ${y - 20} v40`} {...ink(3)} transform={`rotate(${c.f * 2} ${x} ${y})`} /></g>)}
      <Glow x={960} y={540} r={600} o={0.2} id="glowG" />
    </g>
  ),
  villa_car: (c) => (
    <g>
      <Sky kind="dusk" y1={760} f={c.f} />
      <Box x={200} y={160} w={1500} h={620} fill="#4a4a44" tex="plaster" />
      <Poly pts={[140, 180, 1760, 180, 1700, 120, 200, 120]} fill="#2a2a2a" />
      {[320, 720, 1120, 1500].map((x) => <Window key={x} x={x - 110} y={250} w={220} h={260} view="night" />)}
      {[320, 720, 1120, 1500].map((x) => <Glow key={`g${x}`} x={x} y={380} r={200} o={0.5} />)}
      <Plant x={160} y={820} s={1.8} f={c.f} />
      <rect x={-100} y={780} width={W + 200} height={400} fill="#5a564e" {...ink(3)} />
      <Car x={1000} y={980} s={1.5} kind="sport" color="#a8262a" f={0} />
    </g>
  ),
  laundromat: (c) => (
    <g>
      <Wall y1={800} color="#86a8a0" tex="tiles" />
      {[200, 560, 920, 1280, 1640].map((x, i) => (
        <g key={x}>
          <Box x={x} y={420} w={300} h={380} fill="#e6e2d6" />
          <circle cx={x + 150} cy={620} r={110} fill="#5a7a80" {...ink(4)} />
          <g transform={`rotate(${c.f * (6 + i)} ${x + 150} 620)`}>{[0, 1, 2, 3, 4].map((j) => <Bundle key={j} x={x + 150 + Math.cos(j * 1.25) * 50} y={620 + Math.sin(j * 1.25) * 50} w={44} h={14} />)}</g>
          <circle cx={x + 150} cy={620} r={110} fill="#cfe6ea" opacity={0.25} />
          <circle cx={x + 150} cy={620} r={124} fill="none" {...ink(3)} stroke="#9a9a9a" strokeWidth={10} />
          <rect x={x + 20} y={440} width={120} height={30} fill="#3a3a3a" {...ink(1.5)} />
        </g>
      ))}
      {[480, 1440].map((x) => <HangLamp key={x} x={x} y={120} len={120} f={c.f} />)}
      <Floor y={800} color="#c9c3b8" tex="tiles" />
    </g>
  ),
  street1930: (c) => (
    <g>
      <Sky kind="sepia" y1={760} f={c.f} />
      <Building x={-60} y={800} w={520} h={700} color="#7a6448" lit={0.2} seed={2} roof />
      <Building x={460} y={800} w={420} h={560} color="#8a7458" lit={0.2} seed={3} roof />
      <Shop x={880} y={800} w={560} h={480} kind="laundry" />
      <Building x={1440} y={800} w={560} h={640} color="#6a5a44" lit={0.2} seed={4} roof />
      <StreetLamp x={820} y={820} on={false} />
      <rect x={-100} y={800} width={W + 200} height={400} fill="#6a5a44" {...ink(3)} />
      <path d="M-100 900 H2100" stroke={INK} strokeWidth={2} opacity={0.4} />
      <Car x={500} y={1010} s={1.2} kind="vintage" color="#2a2622" />
      <Sepia />
    </g>
  ),
  newsroom: (c) => (
    <g>
      <Wall y1={760} color="#9a9070" tex="plaster" />
      <Window x={1300} y={150} w={420} h={360} view="day" />
      <Shelf x={200} y={160} w={500} h={300} fill="files" />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={760 + i * 70} y={200} width={60} height={80} fill="#efe7cf" {...ink(2)} transform={`rotate(${(rnd(i) - 0.5) * 12} ${790 + i * 70} 240)`} />)}
      <Floor y={760} color="#5c4a3a" tex="boards" />
      <Desk x={600} y={740} w={520} />
      <Desk x={1350} y={740} w={520} />
      <g transform="translate(560 700)"><rect x={-60} y={-40} width={120} height={50} fill="#3a3a3a" {...ink(3)} /><rect x={-40} y={-80} width={80} height={44} fill="#efe7cf" {...ink(2)} /></g>
      {[400, 1500].map((x) => <HangLamp key={x} x={x} y={70} len={70} f={c.f} />)}
      <Sepia />
    </g>
  ),
  carwash: (c) => (
    <g>
      <Sky kind="storm" y1={700} f={c.f} />
      <Box x={300} y={260} w={900} h={500} fill="#8d8a80" tex="brick" />
      <rect x={420} y={420} width={420} height={340} fill="#1e2224" {...ink(3)} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${430 + i * 30} 420 v${120 + Math.sin(c.f / 5 + i) * 20}`} stroke="#2f6a8a" strokeWidth={12} />)}
      <path d="M300 240 H1200 V300 H300 Z" fill="#2f6a8a" {...ink(3)} />
      <rect x={880} y={140} width={300} height={90} rx={8} fill="#e9dfc8" {...ink(3)} />
      <g transform="translate(1030 186)"><path d="M-40 10 q0 -18 18 -20 l10 -12 h28 l12 12 q14 2 12 20 z" fill="#5f8aa0" {...ink(2.5)} /></g>
      <Building x={1300} y={760} w={600} h={520} color="#6a6458" lit={0.1} seed={11} roof />
      <rect x={-100} y={760} width={W + 200} height={400} fill="#5a5850" {...ink(3)} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${100 + i * 300} 900 h160`} stroke="#e9dfc8" strokeWidth={6} opacity={0.6} />)}
      {Array.from({ length: (o(c, 'cars') as number) ?? 0 }).map((_, i) => <Car key={i} x={250 + i * 420} y={1010} s={0.9} color={['#5f6a7a', '#7d7a4a'][i % 2]} face={-1} />)}
      <rect x={1150} y={760} width={140} height={60} fill="#3a3a3a" opacity={0.0} />
    </g>
  ),
  oldbook: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#3a2a1e" />
      <Glow x={960} y={540} r={760} o={0.6} />
      <path d="M260 180 L960 230 L1660 180 L1680 900 L960 950 L240 900 Z" fill="#e2d4ae" {...ink(4)} />
      <path d="M960 230 V950" {...ink(3)} />
      <rect x={240} y={180} width={1440} height={770} fill="url(#hatchL)" opacity={0.25} />
      <g transform="translate(600 520)"><circle r={110} fill="none" {...ink(4)} /><text y={45} textAnchor="middle" fontSize={140} fontFamily="Georgia, serif" fill={INK}>$</text></g>
      <g transform="translate(1320 560)"><path d="M-140 80 V-40 L0 -130 L140 -40 V80 Z" fill="none" {...ink(4)} /><rect x={-40} y={0} width={80} height={80} fill="none" {...ink(3)} /></g>
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M340 ${720 + i * 28} H860 M1060 ${720 + i * 28} H1580`} stroke={INK} strokeWidth={2} opacity={0.3} />)}
    </g>
  ),
  street_shops: (c) => {
    const ev = o(c, 'evening'), same = o(c, 'same');
    const kinds = same ? ['cafe', 'cafe', 'cafe', 'cafe'] : ['carwash', 'pizza', 'laundry', 'cafe'];
    return (
      <g>
        <Sky kind={ev ? 'dusk' : 'day'} y1={760} f={c.f} />
        {kinds.map((k, i) => <Shop key={i} x={20 + i * 470} y={860} w={440} h={i % 2 ? 470 : 520} kind={k as never} lit={ev || (same && i === 2)} flag={same && i === 2} f={c.f} />)}
        <rect x={-100} y={860} width={W + 200} height={300} fill={ev ? '#3a3a3e' : '#7a776e'} {...ink(3)} />
        <StreetLamp x={940} y={880} on={!!ev} />
        {ev && <Darken o={0.2} />}
      </g>
    );
  },
  register: (c) => (
    <g>
      <Wall y1={1100} color="#6a5a4a" tex="brick" />
      <Shelf x={200} y={140} w={520} h={420} fill="bottles" seed={4} />
      <HangLamp x={1300} y={60} len={80} f={c.f} />
      <g transform="translate(1360 760)"><path d="M-170 0 L-150 -170 H150 L170 0 Z" fill="#8a8a7a" {...ink(3.5)} /><rect x={-120} y={-240} width={240} height={80} fill="#3a4a3a" {...ink(3)} /><text x={0} y={-186} textAnchor="middle" fontSize={44} fill="#9fe39a" fontFamily="monospace">$$$</text><rect x={-150} y={-40 + Math.min(40, c.f)} width={300} height={40} fill="#b8a888" {...ink(3)} /></g>
      <Darken o={0.15} />
    </g>
  ),
  traffic: (c) => (
    <g>
      <Sky kind="day" y1={700} f={c.f} />
      <Skyline y={720} seed={21} lit={0.1} color="#7a7468" hmin={120} hmax={260} />
      <rect x={-100} y={700} width={W + 200} height={500} fill="#6a6860" {...ink(3)} />
      <Box x={1640} y={520} w={300} h={260} fill="#8d8a80" tex="brick" />
      <path d="M1640 500 H1940 V540 H1640 Z" fill="#2f6a8a" {...ink(3)} />
      {Array.from({ length: 22 }).map((_, i) => { const row = i % 3; const x = 1560 - Math.floor(i / 3) * 260 - row * 90 + Math.sin(c.f / 20 + i) * 3; return <Car key={i} x={x} y={820 + row * 110} s={0.55 + row * 0.1} color={['#a83a32', '#5f6a7a', '#7d7a4a', '#4f7a78', '#c9a24a'][i % 5]} />; })}
    </g>
  ),
  pizzeria: (c) => (
    <g>
      <Wall y1={800} color="#c9b48a" tex="tiles" />
      <g transform="translate(960 470)"><path d="M-260 300 V0 Q-260 -200 0 -220 Q260 -200 260 0 V300 Z" fill="#9a4a36" {...ink(4)} /><rect x={-260} y={-220} width={520} height={520} fill="url(#brick)" /><path d="M-140 300 V120 Q0 0 140 120 V300 Z" fill="#2a1a10" {...ink(3)} /><Glow x={0} y={220} r={200} o={0.9} /></g>
      <Shelf x={120} y={200} w={360} h={420} fill="jars" seed={2} />
      <Floor y={800} color="#8a7a5a" tex="tiles" />
    </g>
  ),
  chalkboard: (c) => (
    <g>
      <Wall y1={1100} color="#7a5a3a" tex="boards" />
      <rect x={300} y={120} width={1320} height={800} fill="#2f3e34" stroke="#6a4a2a" strokeWidth={30} />
      <rect x={300} y={120} width={1320} height={800} fill="none" {...ink(3)} />
      <path d="M420 840 H1520 M420 840 V220" stroke="#e9e6dc" strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => { const tall = i === 3; const h = (tall ? 560 : 56 + rnd(i) * 20) * clamp01(c.f / 30); return <rect key={i} x={480 + i * 200} y={840 - h} width={120} height={h} fill="none" stroke={tall ? '#f2b8a8' : '#e9e6dc'} strokeWidth={5} />; })}
      {[0, 1, 2, 3, 4].map((i) => <g key={`c${i}`} transform={`translate(${540 + i * 200} 880)`}><path d="M-14 -8 H14 V6 Q14 12 0 12 Q-14 12 -14 6 Z" fill="none" stroke="#e9e6dc" strokeWidth={3} /></g>)}
    </g>
  ),
  storeroom: (c) => (
    <g>
      <Wall y1={820} color="#5e5a4e" tex="brick" />
      <Shelf x={120} y={160} w={560} h={640} fill="boxes" seed={6} />
      <Shelf x={1300} y={160} w={500} h={640} fill="jars" seed={8} />
      <HangLamp x={960} y={120} len={140} f={c.f} bare />
      <Floor y={820} color="#4a463e" tex="tiles" />
      <Darken o={0.25} />
    </g>
  ),
  bank_night: (c) => (
    <g>
      <Sky kind="night" y1={800} f={c.f} stars moon />
      <Box x={900} y={200} w={1000} h={620} fill="#5a5a58" tex="tiles" />
      <Poly pts={[860, 220, 1400, 80, 1940, 220]} fill="#4a4a48" />
      {[1000, 1200, 1600, 1800].map((x) => <Column key={x} x={x} y0={260} y1={790} w={70} />)}
      <Door x={1330} y={460} w={140} h={330} open glow />
      <StreetLamp x={700} y={860} />
      <rect x={-100} y={820} width={W + 200} height={400} fill="#2e2e34" {...ink(3)} />
      {o(c, 'banker') && <Guy a={{ k: 'banker', x: 1400, y: 800, s: 0.9, pose: 'cheer', mouth: 'grin' }} f={c.f} d={c.d} />}
    </g>
  ),
  ants: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#8a7a5a" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#hatchL)" opacity={0.4} />
      <Box x={1500} y={300} w={360} h={520} fill="#8d8a80" tex="tiles" />
      <Poly pts={[1480, 310, 1680, 220, 1880, 310]} fill="#6d6a60" />
      <path d="M-100 860 Q600 760 1500 820" fill="none" stroke="#6a5a3a" strokeWidth={90} />
      {Array.from({ length: 22 }).map((_, i) => { const t = ((c.f / 200) + i / 22) % 1; const x = lerp(-60, 1500, t), y = lerp(880, 800, t) - Math.sin(t * Math.PI) * 60; return <g key={i}><Guy a={{ k: 'helper', x, y, s: 0.3, walk: [x, x + 0.01], seed: i, facing: 'right' }} f={c.f + i * 7} d={c.d} /><Bundle x={x + 8} y={y - 120} w={34} h={11} /></g>; })}
    </g>
  ),
  form: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#6e5038" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#boards)" />
      <Glow x={960} y={500} r={800} o={0.5} />
      <g transform="rotate(-3 960 540)">
        <rect x={460} y={120} width={1000} height={820} fill="#efe7cf" {...ink(4)} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M540 ${220 + i * 52} H1380`} stroke={INK} strokeWidth={2} opacity={0.3} />)}
        <rect x={540} y={160} width={380} height={30} fill="#c9c3b8" />
        <path d="M540 640 H1380" stroke="#c4402e" strokeWidth={8} />
        <g transform={`rotate(-12 1180 760) scale(${c.f < 10 ? 1.8 - c.f * 0.08 : 1})`} opacity={c.f < 3 ? 0 : 1}><rect x={1010} y={700} width={340} height={120} rx={12} fill="none" stroke="#b8302a" strokeWidth={10} /><path d="M1050 760 H1310" stroke="#b8302a" strokeWidth={10} /></g>
      </g>
    </g>
  ),
  parking: (c) => (
    <g>
      <Sky kind="night" y1={700} f={c.f} stars />
      <Skyline y={700} seed={33} lit={0.3} color="#2a3038" hmin={160} hmax={400} />
      <rect x={-100} y={700} width={W + 200} height={500} fill="#34343a" {...ink(3)} />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${100 + i * 280} 760 l-60 300`} stroke="#e9dfc8" strokeWidth={6} opacity={0.5} />)}
      <Car x={300} y={820} s={0.9} kind="sedan" color="#2a2a2e" />
      <StreetLamp x={1700} y={880} />
      <Glow x={900} y={700} r={500} o={0.25} />
    </g>
  ),
  citymap: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#cfc4a4" />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M-100 ${i * 110 + 20} H2100 M${i * 180 + 40} -100 V1200`} stroke="#9a8e70" strokeWidth={30} />)}
      {Array.from({ length: 12 }).map((_, i) => <path key={`l${i}`} d={`M-100 ${i * 110 + 20} H2100 M${i * 180 + 40} -100 V1200`} stroke="#e9dfc8" strokeWidth={3} strokeDasharray="20 16" />)}
      {Array.from({ length: 30 }).map((_, i) => <rect key={`b${i}`} x={60 + (i % 10) * 180 + 18} y={40 + Math.floor(i / 10) * 330 + 18} width={140} height={74} fill="#b8ac8a" {...ink(1.6)} />)}
      {Array.from({ length: 9 }).map((_, i) => { const x = 150 + (i % 3) * 620 + rnd(i) * 200, y = 150 + Math.floor(i / 3) * 330 + rnd(i + 2) * 60; return <g key={`k${i}`}><circle cx={x} cy={y} r={34} fill="#efe7cf" {...ink(3)} /><path d={`M${x - 18} ${y + 12} H${x + 18} M${x - 14} ${y + 12} V${y - 4} M${x} ${y + 12} V${y - 4} M${x + 14} ${y + 12} V${y - 4} M${x - 22} ${y - 4} H${x + 22} L${x} ${y - 20} Z`} fill="none" {...ink(2.5)} /></g>; })}
      {Array.from({ length: 9 }).map((_, i) => { const x0 = 960, y0 = 540; const x1 = 150 + (i % 3) * 620 + rnd(i) * 200, y1 = 150 + Math.floor(i / 3) * 330 + rnd(i + 2) * 60; const t = clamp01((c.f - i * 6) / 70); return <Guy key={`g${i}`} a={{ k: 'helper', x: lerp(x0, x1, t), y: lerp(y0, y1, t) + 60, s: 0.32, seed: i, walk: t < 1 ? [lerp(x0, x1, t), lerp(x0, x1, t) + (x1 > x0 ? 0.1 : -0.1)] : undefined }} f={c.f} d={c.d} />; })}
      {Array.from({ length: 5 }).map((_, i) => <g key={`p${i}`} transform={`translate(${200 + i * 360} ${-60 + ((c.f * 3 + i * 200) % 1300)}) rotate(${c.f * 3 + i * 50})`}><rect x={-40} y={-30} width={80} height={60} fill="#efe7cf" {...ink(2)} /><path d="M-40 -14 H40" stroke="#c4402e" strokeWidth={6} /></g>)}
    </g>
  ),
  bank_desk: (c) => (
    <g>
      <Wall y1={760} color="#b8b09a" tex="panel" />
      <Window x={1300} y={160} w={340} h={360} view="day" blinds />
      <Frame x={300} y={220} w={240} h={160} />
      <Floor y={760} color="#6a5a4a" tex="boards" />
      <Monitor x={1250} y={640} w={240} h={160} content="graph" f={c.f} screen="#2f5a4a" />
    </g>
  ),
  monitor: (c) => {
    const g = o(c, 'graph') as string;
    return (
      <g>
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#14181c" />
        <rect x={260} y={100} width={1400} height={820} rx={20} fill="#2a2a2a" {...ink(4)} />
        <rect x={300} y={140} width={1320} height={740} fill={g === 'alarm' && Math.floor(c.f / 8) % 2 ? '#3a1a18' : '#1c2e2a'} />
        <path d="M300 360 H1620" stroke="#ff5a4a" strokeWidth={6} strokeDasharray="24 14" />
        {Array.from({ length: 26 }).map((_, i) => { const show = i < c.f / 2; const x = 340 + i * 49; const h = 260 + rnd(i) * 30; return show ? <rect key={i} x={x} y={880 - (880 - 360 - 18) * (h / 300)} width={32} height={(880 - 360 - 18) * (h / 300)} fill="#9fe39a" opacity={0.85} /> : null; })}
        <Glow x={960} y={500} r={800} o={0.18} id={g === 'alarm' ? 'glowR' : 'glowB'} />
        {g === 'alarm' && <g><circle cx={1580} cy={70} r={50} fill={Math.floor(c.f / 8) % 2 ? '#ff4a3a' : '#6a2a24'} {...ink(4)} /><Glow x={1580} y={70} r={260} o={Math.floor(c.f / 8) % 2 ? 0.9 : 0.2} id="glowR" /></g>}
      </g>
    );
  },
  street_day: (c) => (
    <g>
      <Sky kind="day" y1={760} f={c.f} />
      {o(c, 'rich') ? <g><Shop x={40} y={860} w={560} h={560} kind="shop" lit /><Shop x={640} y={860} w={600} h={600} kind="cafe" lit /><Shop x={1280} y={860} w={600} h={560} kind="shop" lit /></g> : <g><Building x={-40} y={860} w={600} h={620} color="#8a7a62" lit={0.2} seed={41} roof /><Building x={560} y={860} w={700} h={560} color="#7a8a7a" lit={0.2} seed={42} roof /><Building x={1260} y={860} w={700} h={660} color="#8a6a5a" lit={0.2} seed={43} roof /></g>}
      <rect x={-100} y={860} width={W + 200} height={300} fill="#8a867c" {...ink(3)} />
      <path d="M-100 900 H2100" stroke={INK} strokeWidth={2} opacity={0.3} />
    </g>
  ),
  casino: (c) => (
    <g>
      <Wall y1={700} color="#5a2a2a" tex="panel" />
      {[300, 960, 1620].map((x) => <Chandelier key={x} x={x} y={200} s={1} />)}
      {Array.from({ length: 8 }).map((_, i) => <g key={i}><rect x={60 + i * 240} y={460} width={150} height={240} rx={14} fill="#c9a24a" {...ink(3)} /><rect x={80 + i * 240} y={500} width={110} height={70} fill="#2a2a2a" {...ink(2)} />{[0, 1, 2].map((j) => <rect key={j} x={86 + i * 240 + j * 36} y={510} width={30} height={50} fill={Math.floor(c.f / 3 + i + j) % 3 ? '#efe7cf' : '#f2d38a'} {...ink(1)} />)}<Glow x={135 + i * 240} y={530} r={90} o={0.4} /></g>)}
      <Floor y={700} color="#6a2a2a" tex="none" />
      <rect x={-100} y={700} width={W + 200} height={500} fill="url(#cross)" opacity={0.25} />
      <g transform="translate(960 900)"><ellipse rx={420} ry={110} fill="#2f6a4a" {...ink(4)} /><ellipse rx={420} ry={110} fill="none" stroke="#5c3d25" strokeWidth={20} /><g transform={`rotate(${c.f * 4})`}><circle r={60} fill="#5c3d25" {...ink(3)} />{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M0 0 L${Math.cos(i * 0.52) * 60} ${Math.sin(i * 0.52) * 60}`} stroke={i % 2 ? '#b8463a' : '#1a1a1a'} strokeWidth={8} />)}</g></g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#f2c870" opacity={0.06} />
    </g>
  ),
  cage: (c) => (
    <g>
      <Wall y1={1100} color="#5a3a2a" tex="panel" />
      <rect x={1000} y={240} width={700} height={460} fill="#3a2a1e" {...ink(3)} />
      <Glow x={1350} y={460} r={400} o={0.6} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${1010 + i * 50} 240 V700`} stroke="#c9a24a" strokeWidth={6} />)}
      <path d="M1000 240 H1700 V700 H1000 Z" fill="none" {...ink(4)} />
      {o(c, 'towers') && <g>{[1080, 1620].map((x, j) => <g key={x}>{Array.from({ length: Math.min(28, Math.floor(c.f / 2) + 8) }).map((_, i) => <Bundle key={i} x={x} y={700 - i * 15} w={70} h={14} />)}</g>)}</g>}
      <Floor y={700} color="#3a2a1e" tex="boards" />
      <Chandelier x={400} y={140} s={0.8} />
    </g>
  ),
  blackjack: (c) => (
    <g>
      <Wall y1={640} color="#4a2424" tex="panel" />
      <Chandelier x={960} y={120} />
      <Floor y={640} color="#5a2424" tex="none" />
      <path d="M100 1200 Q100 760 960 720 Q1820 760 1820 1200 Z" fill="#2f6a4a" {...ink(4)} />
      <path d="M100 1200 Q100 760 960 720 Q1820 760 1820 1200" fill="none" stroke="#5c3d25" strokeWidth={30} />
      {[700, 860, 1060].map((x, i) => <g key={x} transform={`translate(${x} 900) rotate(${(i - 1) * 8})`}><rect x={-40} y={-56} width={80} height={112} rx={8} fill="#f4efe4" {...ink(3)} /><text x={0} y={16} textAnchor="middle" fontSize={50} fill={i % 2 ? '#b8463a' : INK} fontFamily="Georgia, serif">{['K', 'A', '7'][i]}</text></g>)}
      <Item k="chips" x={1250} y={950} s={1.2} />
      <Item k="chips" x={600} y={980} s={0.8} />
    </g>
  ),
  control: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#16191c" />
      {Array.from({ length: 15 }).map((_, i) => <Monitor key={i} x={360 + (i % 5) * 300} y={200 + Math.floor(i / 5) * 210} w={240} h={150} content="cam" f={c.f} seed={i} />)}
      <rect x={-100} y={860} width={W + 200} height={400} fill="#2a2a2a" {...ink(3)} />
      <Glow x={960} y={400} r={900} o={0.2} id="glowB" />
    </g>
  ),
  domecam: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#5a2a2a" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#panel)" />
      <rect x={-100} y={-100} width={W + 200} height={300} fill="#3a1a1a" {...ink(3)} />
      <path d="M560 200 A400 400 0 0 0 1360 200 Z" fill="#2a2a2e" {...ink(5)} />
      <path d="M600 200 A360 360 0 0 0 1320 200 Z" fill="#3a3e48" opacity={0.85} />
      <g transform={`translate(${960 + Math.sin(c.f / 30) * 60} 380)`}><circle r={90} fill="#141414" {...ink(4)} /><circle r={50} fill="#2a3a4a" /><circle cx={-18} cy={-18} r={14} fill="#fff" opacity={0.6} /><circle r={10} fill={Math.floor(c.f / 10) % 2 ? '#ff4a3a' : '#5a1a1a'} /></g>
      <path d="M680 220 Q960 120 1240 220" fill="none" stroke="#fff" strokeWidth={6} opacity={0.2} />
      <Chandelier x={220} y={500} s={0.8} />
      <Chandelier x={1700} y={500} s={0.8} />
    </g>
  ),
  monitorwall: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#121416" />
      <rect x={260} y={110} width={1400} height={860} rx={20} fill="#2a2a2a" {...ink(4)} />
      <rect x={300} y={150} width={1320} height={780} fill="#3a4a3a" />
      <ellipse cx={960} cy={760} rx={460} ry={120} fill="#2f5a3e" {...ink(3)} />
      <CashStack x={1060} y={720} s={0.5} rows={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={1150 + (i % 3) * 30} cy={700 - Math.floor(i / 3) * 10} rx={20} ry={8} fill="#b8463a" {...ink(1.5)} />)}
      <Guy a={{ k: 'boss', x: 820, y: 820, s: 0.9, pose: 'sit', sitback: true }} f={c.f} d={c.d} />
      <rect x={300} y={150} width={1320} height={780} fill="url(#hatchL)" opacity={0.25} />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M300 ${170 + i * 78} H1620`} stroke="#fff" strokeWidth={2} opacity={0.06} />)}
      {o(c, 'circle') && <circle cx={880} cy={600} r={260} fill="none" stroke="#ff4a3a" strokeWidth={10} strokeDasharray={1700} strokeDashoffset={1700 * (1 - clamp01((c.f - 10) / 25))} />}
      <text x={340} y={200} fontSize={30} fill="#ff6a5a" fontFamily="monospace">● REC</text>
    </g>
  ),
  casino_entrance: (c) => (
    <g>
      <Sky kind="night" y1={800} f={c.f} stars />
      <Box x={200} y={120} w={1520} h={720} fill="#4a2a3a" tex="plaster" />
      <rect x={300} y={160} width={1320} height={120} rx={10} fill="#2a1a24" {...ink(3)} />
      {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={340 + i * 60} cy={180} r={9} fill={(i + Math.floor(c.f / 5)) % 3 ? '#f2d38a' : '#ff8a5a'} />)}
      {Array.from({ length: 22 }).map((_, i) => <circle key={`b${i}`} cx={340 + i * 60} cy={260} r={9} fill={(i + Math.floor(c.f / 5)) % 3 ? '#f2d38a' : '#ff8a5a'} />)}
      <Glow x={960} y={220} r={700} o={0.4} />
      <Door x={1300} y={420} w={300} h={420} open glow />
      <rect x={-100} y={840} width={W + 200} height={400} fill="#3a2a2a" {...ink(3)} />
      <path d="M1200 840 L1100 1200 H1800 L1700 840 Z" fill="#8a2a2a" opacity={0.8} />
    </g>
  ),
  port: (c) => (
    <g>
      <Sky kind="dusk" y1={760} f={c.f} />
      <Crane x={300} y={760} s={1} />
      <Crane x={1650} y={760} s={0.9} />
      <Water y={760} f={c.f} color="#3a5a62" />
      <Ship x={960} y={800} s={1} />
      <rect x={-100} y={980} width={W + 200} height={200} fill="#5a564e" {...ink(3)} />
    </g>
  ),
  containers: (c) => (
    <g>
      <Sky kind="dusk" y1={760} f={c.f} />
      <Crane x={1500} y={700} s={0.8} />
      <rect x={-100} y={700} width={W + 200} height={500} fill="#5a564e" {...ink(3)} />
      {Array.from({ length: 30 }).map((_, i) => { const col = i % 6, row = Math.floor(i / 6); return <Container key={i} x={-40 + col * 330 + (row % 2) * 40} y={1000 - row * 130 + (row > 2 ? 0 : 0)} w={320} h={130} color={['#9a4a36', '#4f7a78', '#c9a24a', '#5f6a7a', '#7d7a4a', '#a8463a'][Math.floor(rnd(i * 3) * 6)]} />; }).slice(0, 18)}
      {o(c, 'glow') && <g><rect x={1000} y={744} width={30} height={124} fill="#b8f59a" /><Glow x={1015} y={810} r={200} o={0.9} id="glowG" /></g>}
    </g>
  ),
  container_open: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#4a3e34" />
      <Poly pts={[300, 120, 1620, 120, 1620, 960, 300, 960]} fill="#6a3a2e" sw={5} />
      <Poly pts={[440, 240, 1480, 240, 1480, 860, 440, 860]} fill="#2a1e18" sw={3} />
      <Poly pts={[300, 120, 440, 240, 440, 860, 300, 960]} fill="#7a4434" sw={3} />
      <Poly pts={[1620, 120, 1480, 240, 1480, 860, 1620, 960]} fill="#5a3226" sw={3} />
      {o(c, 'car') ? <g><Car x={960} y={860} s={1.6} kind="sport" color="#c9a24a" /><g transform={`rotate(${Math.sin(c.f / 12) * 6} 1200 600)`}><path d="M1200 600 L1240 660" {...ink(2)} /><rect x={1210} y={660} width={80} height={44} fill="#e9dfc8" {...ink(2)} /><text x={1250} y={692} textAnchor="middle" fontSize={26} fontWeight={900} fill="#b8463a" fontFamily="sans-serif">$5</text></g></g>
        : Array.from({ length: 24 }).map((_, i) => <g key={i}><rect x={460 + (i % 8) * 125} y={860 - (Math.floor(i / 8) + 1) * 110} width={118} height={104} fill="#b8915e" {...ink(2.5)} /><path d={`M${480 + (i % 8) * 125} ${860 - (Math.floor(i / 8) + 1) * 110 + 50} l60 -20`} stroke="#3a6aa0" strokeWidth={6} /></g>)}
      <HangLamp x={960} y={260} len={20} f={c.f} bare />
      <rect x={-100} y={960} width={W + 200} height={300} fill="#5a564e" {...ink(3)} />
    </g>
  ),
  invoice: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#5e5a4e" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#plaster)" />
      <Glow x={1250} y={500} r={700} o={0.45} />
      <g transform="rotate(4 1250 520)">
        <rect x={900} y={120} width={700} height={820} fill="#efe7cf" {...ink(4)} />
        <text x={960} y={220} fontSize={64} fontWeight={900} fill={INK} fontFamily="Georgia, serif">INVOICE</text>
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M960 ${300 + i * 60} H1540`} stroke={INK} strokeWidth={2} opacity={0.35} />)}
        <text x={960} y={760} fontSize={60} fontFamily="Georgia, serif" fill={INK} opacity={0.4} textDecoration="line-through">$10,000</text>
        <text x={960} y={870} fontSize={90} fontWeight={900} fontFamily="Georgia, serif" fill="#b8302a" opacity={clamp01((c.f - 15) / 10)}>$1,000,000</text>
      </g>
    </g>
  ),
  ocean_plane: (c) => (
    <g>
      <Sky kind="day" y1={700} f={c.f} />
      <Water y={700} f={c.f} color="#4f7a80" />
      <g transform={`translate(${lerp(200, 1700, clamp01(c.f / c.d))} ${360 + Math.sin(c.f / 15) * 30}) rotate(${Math.sin(c.f / 15) * 4})`}>
        <g transform="scale(2)"><path d="M-120 0 L120 -20 L40 0 L120 20 Z" fill="#efe7cf" {...ink(3)} /></g>
        <path d="M-120 0 L40 0" {...ink(2)} />
        <Glow x={0} y={0} r={160} o={0.5} id="glowG" />
        <Bundle x={-10} y={-4} w={40} h={12} />
      </g>
      <path d={`M100 ${380} Q${600} 300 ${lerp(200, 1700, clamp01(c.f / c.d)) - 120} ${360 + Math.sin(c.f / 15) * 30}`} fill="none" stroke="#efe7cf" strokeWidth={4} strokeDasharray="14 12" opacity={0.7} />
    </g>
  ),
  customs: (c) => (
    <g>
      <Wall y1={760} color="#7a8070" tex="tiles" />
      <Window x={240} y={160} w={360} h={320} view="day" bars />
      <rect x={1100} y={180} width={500} height={60} fill="#2f4f50" {...ink(3)} />
      <Floor y={760} color="#5a564e" tex="tiles" />
      <rect x={-100} y={740} width={1300} height={60} fill="#3a3a3a" {...ink(3)} />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-80 + i * 92} cy={770} r={16} fill="#6a6a6a" {...ink(2)} transform={`rotate(${c.f * 6} ${-80 + i * 92} 770)`} />)}
      <Counter y={800} h={300} x0={1050} color="#5a5a52" />
    </g>
  ),
  backroom: (c) => (
    <g>
      <Wall y1={780} color="#5a4a3a" tex="brick" />
      <HangLamp x={960} y={120} len={120} f={c.f} bare />
      <Shelf x={1440} y={200} w={360} h={560} fill="boxes" />
      <Floor y={780} color="#3e342a" tex="boards" />
      <rect x={560} y={740} width={800} height={30} fill={PAL.woodL} {...ink(3)} />
      <rect x={600} y={770} width={40} height={300} fill={PAL.woodD} {...ink(2)} />
      <rect x={1280} y={770} width={40} height={300} fill={PAL.woodD} {...ink(2)} />
      <CashStack x={860} y={740} s={0.6} rows={4} />
      <g transform="translate(1080 730)">{[0, 1, 2, 3].map((i) => <rect key={i} x={-40 + i * 6} y={-14 - i * 14} width={80} height={14} fill="#c9a8d8" {...ink(1.8)} />)}</g>
      {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={960 + Math.sin(c.f / 40 + i) * 300} cy={300 + i * 40} rx={200} ry={30} fill="#d8d0c0" opacity={0.08} />)}
      <Darken o={0.3} />
      <Glow x={960} y={600} r={500} o={0.4} />
    </g>
  ),
  dock_trucks: (c) => (
    <g>
      <Sky kind="day" y1={700} f={c.f} />
      <Water y={700} f={c.f} color="#4f7a80" />
      <Ship x={1500} y={760} s={0.6} />
      <rect x={-100} y={760} width={W + 200} height={400} fill="#6a665e" {...ink(3)} />
      {[0, 1, 2].map((i) => <Car key={i} x={lerp(-300, 1200, clamp01(c.f / c.d)) - i * 480} y={960} s={0.9} kind="truck" color={['#a83a32', '#4f7a78', '#c9a24a'][i]} f={c.f} />)}
    </g>
  ),
  podium: (c) => (
    <g>
      <Wall y1={1100} color="#2f3a52" tex="panel" />
      {[500, 1420].map((x) => <g key={x}><path d={`M${x} 900 V200`} {...ink(6)} /><path d={`M${x} 210 q60 ${20 + Math.sin(c.f / 10) * 10} 120 0 V500 q-60 ${-20 + Math.sin(c.f / 10) * 10} -120 0 Z`} fill={x < 960 ? '#b8463a' : '#36475e'} {...ink(3)} /></g>)}
      <rect x={760} y={120} width={400} height={180} rx={90} fill="#c9a24a" opacity={0.85} {...ink(3)} />
      <Poly pts={[700, 1100, 760, 760, 1160, 760, 1220, 1100]} fill="#5c3d25" />
      {[920, 1000].map((x) => <path key={x} d={`M${x} 760 L${x + 10} 690`} {...ink(4)} />)}
    </g>
  ),
  scales: (c) => (
    <g>
      <Wall y1={1100} color="#7a8070" tex="tiles" />
      <Counter y={760} h={400} color="#5a5a52" />
      <g transform="translate(960 740)">
        <path d="M0 0 V-400" {...ink(8)} />
        <g transform={`rotate(${-14 + Math.sin(c.f / 20) * 2} 0 -400)`}>
          <path d="M-360 -400 H360" {...ink(8)} />
          <path d="M-360 -400 l-80 160 h160 z" fill="none" {...ink(2)} />
          <path d="M360 -400 l-80 160 h160 z" fill="none" {...ink(2)} />
          <ellipse cx={-360} cy={-240} rx={100} ry={18} fill="#b08358" {...ink(3)} />
          <ellipse cx={360} cy={-240} rx={100} ry={18} fill="#b08358" {...ink(3)} />
          <g transform="translate(-360 -262)"><Item k="pen" x={0} y={0} s={1} /></g>
          <g transform="translate(360 -258)"><path d="M-70 0 L-50 -40 H50 L70 0 Z" fill="#e0b84a" {...ink(3)} /></g>
        </g>
      </g>
    </g>
  ),
  empty_office: (c) => (
    <g>
      <Wall y1={780} color="#8a8470" tex="plaster" />
      <Window x={1300} y={170} w={360} h={360} view="day" blinds />
      <path d="M200 100 l40 120 l-30 60" fill="none" stroke={INK} strokeWidth={2} opacity={0.4} />
      <Floor y={780} color="#7a6a54" tex="boards" />
      <Desk x={760} y={760} w={480} h={160} />
      {o(c, 'certificate') && <g><Glow x={760} y={700} r={300} o={0.5} /><g transform="rotate(-6 760 700)"><rect x={640} y={640} width={240} height={160} fill="#efe7cf" {...ink(3)} /><circle cx={820} cy={760} r={26} fill="#c4402e" {...ink(2)} /><path d="M670 680 H850 M670 710 H800" stroke={INK} strokeWidth={2} opacity={0.4} /></g></g>}
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={200 + rnd(i + 3) * 700 + Math.sin(c.f / 30 + i) * 10} r={2} fill="#fff8e0" opacity={0.4} />)}
      <path d="M1300 530 L900 1100 L1700 1100 L1660 530 Z" fill="#fff6d0" opacity={0.08} />
      <Darken o={0.15} />
    </g>
  ),
  mailbox: (c) => (
    <g>
      <Wall y1={880} color="#8a7a62" tex="brick" />
      {[[300, 300, 200, 120], [1400, 200, 260, 160], [600, 640, 160, 90]].map(([x, y, w, h], i) => <path key={i} d={`M${x} ${y} l${w * 0.4} ${h * 0.3} l${w * 0.2} -${h * 0.4} l${w * 0.4} ${h * 0.6}`} fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />)}
      <path d="M840 300 V880" stroke="#5a5a5a" strokeWidth={16} />
      <g transform="translate(840 420)"><rect x={-130} y={-130} width={260} height={220} fill="#c9a24a" {...ink(4)} /><rect x={-90} y={-70} width={180} height={20} fill="#2a2a2a" {...ink(2)} />{Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-100 + rnd(i) * 160} y={-150 - rnd(i + 2) * 60} width={70} height={46} fill={['#efe7cf', '#c9a8a0', '#a8c0c4'][i % 3]} {...ink(2)} transform={`rotate(${(rnd(i + 5) - 0.5) * 50} ${-100 + rnd(i) * 160} ${-150})`} />)}</g>
      <Floor y={880} color="#6a6458" tex="tiles" />
    </g>
  ),
  dolls: (c) => (
    <g>
      <Wall y1={1100} color="#5e5a4e" tex="plaster" />
      <rect x={-100} y={760} width={W + 200} height={40} fill={PAL.woodL} {...ink(3)} />
      <rect x={-100} y={800} width={W + 200} height={400} fill={PAL.woodD} />
      <Glow x={960} y={500} r={700} o={0.4} />
      {[1, 0.78, 0.6, 0.46, 0.34].map((k, i) => { const x = 360 + [0, 340, 620, 840, 1010][i]; const cols = ['#b8463a', '#c9a24a', '#4f7a78', '#7fa36a', '#d8b85a']; const pop = i === 0 ? 0 : clamp01((c.f - i * 12) / 10); return <g key={i} transform={`translate(${x} 760) scale(${k * (0.3 + 0.7 * (i === 0 ? 1 : pop))})`}><path d="M-120 0 Q-150 -180 -80 -240 Q-110 -330 0 -360 Q110 -330 80 -240 Q150 -180 120 0 Z" fill={cols[i]} {...ink(5)} /><circle cx={0} cy={-290} r={56} fill="#f2c9a0" {...ink(4)} /><circle cx={-18} cy={-292} r={6} fill={INK} /><circle cx={18} cy={-292} r={6} fill={INK} /><path d="M-110 -150 Q0 -120 110 -150" fill="none" stroke="#efe7cf" strokeWidth={14} /><path d="M-60 -60 q20 -30 40 0 q20 -30 40 0" fill="none" stroke="#efe7cf" strokeWidth={8} /></g>; })}
      <g transform="translate(1600 760)"><circle r={0} /></g>
    </g>
  ),
  paperchain: (c) => (
    <g>
      <Sky kind="fog" y1={600} f={c.f} clouds={false} />
      <Water y={600} f={c.f} color="#3e5a60" />
      <path d={`M-100 560 C200 ${200 + Math.sin(c.f / 20) * 30} 400 900 700 500 S1100 ${200 + Math.cos(c.f / 20) * 30} 1300 600 S1700 300 2100 520`} fill="none" stroke="#efe7cf" strokeWidth={40} />
      <path d={`M-100 560 C200 ${200 + Math.sin(c.f / 20) * 30} 400 900 700 500 S1100 ${200 + Math.cos(c.f / 20) * 30} 1300 600 S1700 300 2100 520`} fill="none" {...ink(3)} strokeDasharray="30 20" />
      <path d="M1700 780 q100 -80 200 0 Z" fill="#6a8a5a" {...ink(3)} />
      <Plant x={1800} y={760} s={0.8} f={c.f} />
    </g>
  ),
  paperstorm: (c) => (
    <g>
      <Sky kind="night" y1={900} f={c.f} stars />
      <Skyline y={900} seed={51} lit={0.6} color="#3a3a44" hmin={300} hmax={700} />
      <path d="M700 900 Q900 300 1100 0 L1500 0 Q1300 400 1300 900 Z" fill="#efe7cf" opacity={0.85} {...ink(2)} />
      <Item k="papers" x={960} y={300} s={1.6} f={c.f} />
      <rect x={-100} y={900} width={W + 200} height={300} fill="#2e2e34" {...ink(3)} />
      {Array.from({ length: 12 }).map((_, i) => <Guy key={i} a={{ k: i % 2 ? 'man' : 'woman', x: 200 + i * 140, y: 1010, s: 0.4, seed: i, facing: 'back' }} f={c.f} d={c.d} />)}
    </g>
  ),
  island: (c) => (
    <g>
      <Water y={-100} f={c.f} color="#3e6670" />
      <path d="M560 540 Q520 300 900 260 Q1340 240 1400 480 Q1460 760 1000 820 Q600 840 560 540 Z" fill="#c9b48a" {...ink(4)} />
      <path d="M560 540 Q520 300 900 260 Q1340 240 1400 480 Q1460 760 1000 820 Q600 840 560 540 Z" fill="none" stroke="#e9e6dc" strokeWidth={10} opacity={0.6} transform="scale(1.03) translate(-28 -16)" />
      {Array.from({ length: 220 }).map((_, i) => { const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 9)) * 0.95; const x = 980 + Math.cos(a) * 400 * r, y = 540 + Math.sin(a) * 240 * r; return <circle key={i} cx={x} cy={y} r={7} fill={PAL.skin[i % 4]} {...ink(1.2)} />; })}
    </g>
  ),
  harbor: (c) => (
    <g>
      <Sky kind="day" y1={640} f={c.f} />
      <Glow x={1600} y={160} r={200} o={0.8} />
      <circle cx={1600} cy={160} r={50} fill="#f2d38a" {...ink(3)} />
      <Water y={640} f={c.f} color="#5f8a90" />
      {[300, 700, 1200].map((x, i) => <g key={x} transform={`translate(${x} ${720 + Math.sin(c.f / 20 + i) * 6})`}><path d="M-80 0 H80 L60 30 H-60 Z" fill="#efe7cf" {...ink(3)} /><path d="M0 0 V-180" {...ink(3)} /><path d="M4 -170 L80 -10 H4 Z" fill="#f4efe4" {...ink(2.5)} /></g>)}
      <Building x={1400} y={860} w={560} h={520} color="#d8b88a" lit={0} seed={61} roof />
      <rect x={-100} y={860} width={W + 200} height={300} fill="#c9b89a" {...ink(3)} />
      <Plant x={1320} y={870} s={1.3} f={c.f} />
    </g>
  ),
  fog: (c) => (
    <g>
      <Sky kind="fog" y1={1000} f={c.f} clouds={false} />
      <Building x={100} y={900} w={300} h={600} color="#8a8e8a" lit={0} seed={71} />
      <Building x={1500} y={900} w={360} h={700} color="#8a8e8a" lit={0} seed={72} />
      <StreetLamp x={480} y={920} on />
      <rect x={-100} y={900} width={W + 200} height={300} fill="#7a7e7a" />
      {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={(rnd(i) * W + c.f * (0.5 + rnd(i))) % (W + 400) - 200} cy={300 + i * 90} rx={500} ry={80} fill="#d8dcd4" opacity={0.35} />)}
    </g>
  ),
  office_dark: (c) => <Office c={c} dark wall="#5a5e58" />,
  office_day: (c) => <Office c={c} wall="#8a9a8a" />,
  gallery: (c) => (
    <g>
      <Wall y1={820} color="#6a3a3a" tex="panel" />
      <Frame x={200} y={200} w={300} h={220} gold art="#b8463a" />
      <Frame x={1420} y={180} w={320} h={260} gold art="#4f7a78" />
      <Frame x={780} y={160} w={360} h={240} gold art="#c9a24a" />
      {[460, 1460].map((x) => <g key={x}><rect x={x - 60} y={640} width={120} height={180} fill="#e6dfcc" {...ink(3)} /></g>)}
      <g transform="translate(460 600)"><path d="M-40 40 L-30 -20 L0 -40 L30 -20 L40 40 Z" fill="#7fa36a" {...ink(3)} /></g>
      <g transform="translate(1460 610)"><path d="M-60 30 Q0 -30 60 30 Z" fill="#efe7cf" {...ink(3)} /><path d="M0 30 V-40 L40 0 Z" fill="#efe7cf" {...ink(2)} /></g>
      <Floor y={820} color="#4a2a2a" tex="tiles" />
      {[460, 960, 1460].map((x) => <HangLamp key={x} x={x} y={60} len={60} f={c.f} o={0.6} />)}
    </g>
  ),
  four_panels: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#1d1813" />
      {[0, 1, 2, 3].map((i) => {
        const x = 40 + i * 470, show = c.f > i * 10;
        return (
          <g key={i} opacity={show ? 1 : 0}>
            <defs><clipPath id={`fp${i}`}><rect x={x} y={140} width={440} height={800} /></clipPath></defs>
            <g clipPath={`url(#fp${i})`}>
              <rect x={x} y={140} width={440} height={800} fill={['#9fb7c0', '#6a3a3a', '#4f7a80', '#2a2430'][i]} />
              {i === 0 && <g><Box x={x + 60} y={460} w={320} h={300} fill="#e6dfcc" tex="plaster" /><Poly pts={[x + 40, 470, x + 220, 360, x + 400, 470]} fill="#7a3a2a" /><rect x={x} y={760} width={440} height={200} fill="#6a8a5a" /></g>}
              {i === 1 && <Frame x={x + 90} y={380} w={260} h={320} gold art="#c9a24a" />}
              {i === 2 && <g><Water y={700} f={c.f} color="#3e6670" /><path d={`M${x + 40} 690 H${x + 400} L${x + 360} 760 H${x + 80} Z`} fill="#efe7cf" {...ink(3)} /><rect x={x + 150} y={620} width={160} height={70} fill="#e6dfcc" {...ink(3)} /></g>}
              {i === 3 && <g><Glow x={x + 220} y={540} r={240} o={0.8} id="glowB" /><path d={`M${x + 140} 500 L${x + 220} 420 L${x + 300} 500 L${x + 220} 640 Z`} fill="#cfe6ea" {...ink(4)} /><path d={`M${x + 140} 500 H${x + 300} M${x + 180} 500 L${x + 220} 640 L${x + 260} 500`} fill="none" {...ink(2)} /></g>}
            </g>
            <rect x={x} y={140} width={440} height={800} fill="none" stroke="#e9dfc8" strokeWidth={10} />
          </g>
        );
      })}
    </g>
  ),
  auction: (c) => (
    <g>
      <Wall y1={760} color="#5a2a2a" tex="panel" />
      <Frame x={760} y={140} w={400} h={300} gold art="#d8a838" />
      <rect x={1340} y={420} width={200} height={340} fill="#5c3d25" {...ink(3)} />
      <Guy a={{ k: 'official', x: 1440, y: 700, s: 0.9, pose: 'stamp', face: -1, item: 'gavel' }} f={c.f} d={c.d} />
      <rect x={1340} y={560} width={200} height={200} fill="#5c3d25" {...ink(3)} />
      <Floor y={760} color="#4a2424" tex="none" />
      {Array.from({ length: 10 }).map((_, i) => { const up = Math.floor(c.f / 15 + i * 3) % 5 === 0; return <g key={i}><Guy a={{ k: i % 2 ? 'woman' : 'banker', x: 120 + (i % 5) * 220, y: 900 + Math.floor(i / 5) * 140, s: 0.75 + Math.floor(i / 5) * 0.1, facing: 'back', seed: i }} f={c.f} d={c.d} />{up && <g><path d={`M${150 + (i % 5) * 220} ${740 + Math.floor(i / 5) * 140} v-120`} {...ink(4)} /><circle cx={150 + (i % 5) * 220} cy={600 + Math.floor(i / 5) * 140} r={34} fill="#efe7cf" {...ink(3)} /></g>}</g>; })}
    </g>
  ),
  skyline_kl: (c) => (
    <g>
      <Sky kind="night" y1={900} f={c.f} stars />
      <Skyline y={900} seed={81} lit={0.5} color="#2a3040" hmin={160} hmax={420} />
      {[860, 1060].map((x) => <g key={x}><path d={`M${x - 70} 900 V300 L${x - 50} 260 V200 L${x - 30} 160 V80 L${x} 20 L${x + 30} 80 V160 L${x + 50} 200 V260 L${x + 70} 300 V900 Z`} fill="#9a9ea8" {...ink(3.5)} />{Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${x - 60} ${320 + i * 19} H${x + 60}`} stroke="#f2cf7a" strokeWidth={2} opacity={0.6} />)}<Glow x={x} y={300} r={200} o={0.3} /></g>)}
      <rect x={880} y={480} width={160} height={20} fill="#9a9ea8" {...ink(2.5)} />
      <rect x={-100} y={900} width={W + 200} height={300} fill="#1a1e26" {...ink(3)} />
    </g>
  ),
  govbuilding: (c) => (
    <g>
      <Sky kind="day" y1={800} f={c.f} />
      <Box x={360} y={300} w={1200} h={540} fill="#e6dfcc" tex="tiles" />
      <path d="M760 300 Q960 60 1160 300 Z" fill="#c9a24a" {...ink(4)} />
      {Array.from({ length: 8 }).map((_, i) => <Column key={i} x={460 + i * 143} y0={360} y1={800} w={60} />)}
      {[300, 1620].map((x) => <g key={x}><path d={`M${x} 840 V300`} {...ink(5)} /><path d={`M${x} 310 q60 ${20 + Math.sin(c.f / 8 + x) * 12} 120 0 V420 q-60 ${-20 + Math.sin(c.f / 8 + x) * 12} -120 0 Z`} fill={x < 960 ? '#b8463a' : '#36475e'} {...ink(3)} /></g>)}
      <rect x={-100} y={840} width={W + 200} height={300} fill="#a89e86" {...ink(3)} />
    </g>
  ),
  yacht: (c) => (
    <g>
      <Sky kind="dusk" y1={640} f={c.f} />
      <Glow x={1500} y={600} r={400} o={0.8} />
      <circle cx={1500} cy={620} r={80} fill="#f2a86a" />
      <Water y={640} f={c.f} color="#4a4a64" />
      <g transform={`translate(860 ${700 + Math.sin(c.f / 25) * 6})`}>
        <path d="M-640 0 H700 L580 140 H-560 Z" fill="#f4efe4" {...ink(4)} />
        <path d="M-460 0 V-120 H420 L560 0 Z" fill="#e6dfcc" {...ink(3.5)} />
        <path d="M-300 -120 V-220 H240 L330 -120 Z" fill="#e6dfcc" {...ink(3.5)} />
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={-420 + i * 120} y={-90} width={90} height={50} fill="#2f3a4a" {...ink(2)} />)}
        {[0, 1].map((i) => <g key={i}><rect x={-160 + i * 200} y={-200} width={120} height={60} fill="#3a3a4a" {...ink(2)} /><rect x={-150 + i * 200} y={-192} width={50} height={44} fill={['#c9a24a', '#5f7a9a'][i]} /></g>)}
        <path d="M-640 60 H660" stroke="#2f3a4a" strokeWidth={6} />
      </g>
    </g>
  ),
  yacht_dock: (c) => (
    <g>
      <Sky kind="day" y1={600} f={c.f} />
      <Water y={600} f={c.f} color="#4f7a80" />
      <path d="M200 640 H1800 L1700 800 H300 Z" fill="#f4efe4" {...ink(4)} />
      <path d="M400 640 V520 H1500 L1640 640 Z" fill="#e6dfcc" {...ink(3.5)} />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={440 + i * 130} y={550} width={100} height={50} fill="#2f3a4a" {...ink(2)} />)}
      <rect x={-100} y={880} width={W + 200} height={300} fill="#8a7a62" {...ink(3)} />
      <path d="M-100 880 H2100" stroke="#5c4a3a" strokeWidth={10} />
    </g>
  ),
  filmset: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#2a2622" />
      <Box x={900} y={140} w={900} h={640} fill="#6a5a4a" tex="panel" />
      <Glow x={1350} y={460} r={500} o={0.6} />
      <g transform="translate(300 800)"><path d="M0 0 L-60 160 M0 0 L60 160 M0 0 V160" {...ink(6)} /><path d="M0 0 L300 -360" stroke="#3a3a3a" strokeWidth={18} /><rect x={260} y={-430} width={140} height={90} fill="#2a2a2a" {...ink(3)} /><circle cx={410} cy={-385} r={30} fill="#556" {...ink(3)} /></g>
      <g transform="translate(1600 160)"><path d="M0 0 L-120 -60 L-60 -120 Z" fill="#3a3a3a" {...ink(3)} /><Glow x={-60} y={60} r={300} o={0.6} /></g>
      <rect x={-100} y={880} width={W + 200} height={300} fill="#3a342c" {...ink(3)} />
      <g transform={`translate(1000 820) rotate(${c.f < 12 ? -30 + c.f * 2.5 : 0} -60 -40)`}><rect x={-60} y={-40} width={120} height={20} fill="#1a1a1a" {...ink(2)} /></g>
      <rect x={940} y={800} width={120} height={80} fill="#1a1a1a" {...ink(2)} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${952 + i * 28} 800 l14 20`} stroke="#efe7cf" strokeWidth={8} />)}
    </g>
  ),
  cinema: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#141012" />
      <rect x={260} y={60} width={1400} height={520} fill="#e8e2c8" {...ink(4)} />
      <g opacity={0.85}><Skyline y={560} seed={91} lit={0.3} color="#8a8478" hmin={120} hmax={360} /></g>
      <Glow x={960} y={300} r={900} o={0.25} />
      {Array.from({ length: 3 }).map((_, r) => Array.from({ length: 8 }).map((__, i) => <g key={`${r}-${i}`}><Guy a={{ k: (i + r) % 2 ? 'man' : 'woman', x: 200 + i * 220 + (r % 2) * 100, y: 900 + r * 140, s: 0.6 + r * 0.12, facing: 'back', seed: i + r * 9 }} f={c.f + (i + r) * 9} d={c.d} /></g>))}
      <rect x={-100} y={760} width={W + 200} height={500} fill="url(#hatch)" opacity={0.2} />
    </g>
  ),
  court: (c) => (
    <g>
      <Wall y1={760} color="#5c3d25" tex="panel" />
      <rect x={760} y={120} width={400} height={180} rx={90} fill="#c9a24a" opacity={0.85} {...ink(3)} />
      <Guy a={{ k: 'official', x: 960, y: 620, s: 1, hat: false, seed: 4, pose: o(c, 'gavel') ? 'stamp' : 'stand', item: o(c, 'gavel') ? 'gavel' : undefined }} f={c.f} d={c.d} />
      <rect x={560} y={520} width={800} height={260} fill="#4a2e1c" {...ink(4)} />
      <rect x={560} y={520} width={800} height={260} fill="url(#panel)" />
      <Floor y={780} color="#3a2a1c" tex="boards" />
      {[300, 1620].map((x) => <g key={x}><path d={`M${x} 760 V250`} {...ink(5)} /><path d={`M${x} 260 q50 20 100 0 V420 q-50 -20 -100 0 Z`} fill={x < 960 ? '#b8463a' : '#36475e'} {...ink(3)} /></g>)}
    </g>
  ),
  bank_small: (c) => (
    <g>
      <Sky kind="storm" y1={760} f={c.f} />
      <Building x={-40} y={860} w={560} h={600} color="#7a7468" lit={0.2} seed={101} roof />
      <Shop x={560} y={860} w={800} h={540} kind="bank" lit />
      <Building x={1360} y={860} w={600} h={640} color="#6a6a62" lit={0.2} seed={102} roof />
      <rect x={-100} y={860} width={W + 200} height={300} fill="#6a685e" {...ink(3)} />
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${(rnd(i) * W + c.f * 4) % W} ${(rnd(i + 3) * H + c.f * 14) % H} l-6 22`} stroke="#d8dcd4" strokeWidth={2} opacity={0.5} />)}
      <g>{Array.from({ length: 20 }).map((_, i) => { const t = ((c.f / 50) + i / 20) % 1; return <Bundle key={i} x={lerp(-100, 960, t)} y={700 + Math.sin(i * 2) * 60 - t * 40} w={50} h={14} />; })}</g>
    </g>
  ),
  waiting: (c) => (
    <g>
      <Wall y1={780} color="#8a8a7a" tex="tiles" />
      <rect x={760} y={120} width={400} height={120} rx={8} fill="#2a2a2a" {...ink(3)} />
      <text x={960} y={205} textAnchor="middle" fontSize={70} fill="#ff6a4a" fontFamily="monospace">{String(100 + Math.floor(c.f / 6)).slice(-3)}</text>
      <Floor y={780} color="#6a6458" tex="tiles" />
      <rect x={-100} y={760} width={W + 200} height={30} fill="#4a4a4a" {...ink(2)} />
      {Array.from({ length: 9 }).map((_, i) => <g key={i} transform={`translate(${140 + i * 205} 820)`} opacity={0.95}><path d="M-60 0 Q-70 -120 -40 -170 Q-80 -200 -70 -260 Q-40 -330 0 -330 Q40 -330 70 -260 Q80 -200 40 -170 Q70 -120 60 0 Z" fill="#b8a888" {...ink(3)} /><path d="M-10 0 V40 M10 0 V40" {...ink(4)} /></g>)}
    </g>
  ),
  report: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#6e5038" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#boards)" />
      <Glow x={960} y={520} r={760} o={0.5} />
      <g transform="rotate(-2 960 540)">
        <rect x={460} y={80} width={1000} height={900} fill="#efe7cf" {...ink(4)} />
        {Array.from({ length: 22 }).map((_, i) => { const red = rnd(i * 3) > 0.35 && i * 3 < c.f; return <g key={i}>{red && <rect x={520} y={130 + i * 38} width={860} height={26} fill="#e86a5a" opacity={0.5} />}<path d={`M530 ${143 + i * 38} H${1100 + rnd(i) * 260}`} stroke={INK} strokeWidth={3} opacity={0.5} /></g>; })}
      </g>
    </g>
  ),
  newspapers: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#1d1813" />
      <Glow x={960} y={540} r={800} o={0.3} />
      {Array.from({ length: 4 }).map((_, i) => { const t = clamp01((c.f - i * 14) / 18); const sc = lerp(0.1, 1 - i * 0.12, t); const rot = lerp(720, (i - 1.5) * 9, t); return <g key={i} transform={`translate(${960 + (i - 1.5) * 160} ${540 + (i % 2) * 40}) rotate(${rot}) scale(${sc})`}><rect x={-380} y={-260} width={760} height={520} fill="#e6dfcc" {...ink(4)} /><rect x={-340} y={-220} width={680} height={90} fill="#2a2a2a" /><rect x={-340} y={-110} width={320} height={220} fill="#9a9a8a" {...ink(2)} />{Array.from({ length: 8 }).map((__, j) => <path key={j} d={`M20 ${-100 + j * 28} H340`} stroke={INK} strokeWidth={3} opacity={0.5} />)}</g>; })}
    </g>
  ),
  alley: (c) => (
    <g>
      <Sky kind={o(c, 'dark') ? 'night' : 'dusk'} y1={400} f={c.f} />
      <Poly pts={[-100, -100, 700, 200, 700, 840, -100, 1180]} fill="#8a6a4a" sw={3} />
      <Poly pts={[2020, -100, 1220, 200, 1220, 840, 2020, 1180]} fill="#7a5a3e" sw={3} />
      <Poly pts={[-100, 1180, 700, 840, 1220, 840, 2020, 1180]} fill="#6a5a44" sw={3} />
      <rect x={-100} y={-100} width={800} height={1300} fill="url(#brick)" opacity={0.6} />
      {[[120, 300], [440, 420]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={180 - i * 50} height={240 - i * 60} fill={o(c, 'dark') ? '#2a2018' : '#f2cf7a'} {...ink(3)} /><Glow x={x + 80} y={y + 100} r={200} o={o(c, 'dark') ? 0.1 : 0.6} /></g>)}
      {[[1500, 320], [1300, 430]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={180 - i * 50} height={240 - i * 60} fill="#f2cf7a" {...ink(3)} /><Glow x={x + 80} y={y + 100} r={200} o={0.5} /></g>)}
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${700} ${260 + i * 6} Q960 ${300 + i * 10} 1220 ${260 + i * 6}`} fill="none" stroke={['#b8463a', '#c9a24a', '#4f7a78'][i % 3]} strokeWidth={4} />)}
      {o(c, 'dark') && <Darken o={0.4} />}
    </g>
  ),
  shopcounter: (c) => (
    <g>
      <Wall y1={1100} color={o(c, 'warm') ? '#c9a46a' : '#8a6a4a'} tex="plaster" />
      <Shelf x={1000} y={120} w={760} h={460} fill="jars" seed={o(c, 'warm') ? 11 : 12} />
      <rect x={200} y={180} width={300} height={200} fill="#6a3a3a" {...ink(3)} />
      <path d="M200 180 L350 380 L500 180" fill="none" stroke="#c9a24a" strokeWidth={6} />
      <HangLamp x={700} y={60} len={60} f={c.f} />
    </g>
  ),
  crates: (c) => (
    <g>
      <Wall y1={800} color="#7a6448" tex="brick" />
      {Array.from({ length: 10 }).map((_, i) => <Box key={i} x={60 + (i % 5) * 380} y={800 - (Math.floor(i / 5) + 1) * 200} w={340} h={190} fill="#b08358" tex="boards" hatch="r" />).slice(0, 7)}
      <HangLamp x={960} y={60} len={60} f={c.f} bare />
      <Floor y={800} color="#5a4a36" tex="boards" />
    </g>
  ),
  home_door: (c) => (
    <g>
      <Sky kind="dusk" y1={800} f={c.f} />
      <Box x={300} y={200} w={1320} h={680} fill="#c9a46a" tex="plaster" />
      <Door x={860} y={460} w={220} h={420} open glow />
      <Window x={420} y={360} w={260} h={240} view="dusk" />
      <Window x={1240} y={360} w={260} h={240} view="dusk" />
      <Glow x={550} y={480} r={200} o={0.5} />
      <Glow x={1370} y={480} r={200} o={0.5} />
      <rect x={-100} y={880} width={W + 200} height={300} fill="#8a7a5a" {...ink(3)} />
      <Guy a={{ k: 'woman', x: 1000, y: 880, s: 0.95, mouth: 'smile', pose: 'hold', item: 'envelope', seed: 5 }} f={c.f} d={c.d} />
      <Guy a={{ k: 'old', x: 820, y: 900, s: 0.95, mouth: 'smile', pose: 'wave', face: 1 }} f={c.f} d={c.d} />
      <Guy a={{ k: 'kid', x: 1160, y: 900, s: 1, mouth: 'smile', face: -1, pose: 'cheer' }} f={c.f} d={c.d} />
      <Plant x={300} y={890} s={1.2} f={c.f} />
    </g>
  ),
  hacker_room: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#121416" />
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#brick)" opacity={0.3} />
      {[[560, 420], [960, 380], [1360, 420]].map(([x, y], i) => <Monitor key={i} x={x} y={y} w={340} h={230} content={o(c, 'alarm') ? 'alarm' : i === 1 ? 'graph' : 'code'} f={c.f} seed={i} screen="#1a2a20" />)}
      {!o(c, 'alarm') && Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`translate(${960 + Math.cos(c.f / 30 + i) * 120} ${380 + Math.sin(c.f / 30 + i) * 60})`}><circle r={16} fill="#e8b440" opacity={0.8} /></g>)}
      <rect x={-100} y={760} width={W + 200} height={60} fill="#2a2420" {...ink(3)} />
      <rect x={-100} y={820} width={W + 200} height={400} fill="#1a1614" />
      <Glow x={960} y={400} r={800} o={0.25} id={o(c, 'alarm') ? 'glowR' : 'glowG'} />
    </g>
  ),
  border_coins: (c) => (
    <g>
      <Sky kind="day" y1={760} f={c.f} />
      <path d="M-100 760 L300 380 L600 600 L900 300 L1300 640 L1600 420 L2020 760 Z" fill="#8a8e8a" {...ink(3)} />
      <path d="M300 380 L360 440 L420 420 L500 520 M900 300 L960 380 L1040 360 M1600 420 L1660 480" fill="none" stroke="#efe7cf" strokeWidth={10} />
      <rect x={-100} y={760} width={W + 200} height={400} fill="#7a8a5a" {...ink(3)} />
      <path d="M-100 820 H2100" stroke="#5a5a5a" strokeWidth={6} />
      {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${-80 + i * 90} 700 V900`} {...ink(5)} stroke="#4a4a4a" />)}
      {Array.from({ length: 3 }).map((_, i) => <path key={`w${i}`} d={`M-100 ${730 + i * 50} H2100`} stroke="#4a4a4a" strokeWidth={4} strokeDasharray="20 10" />)}
      <Guy a={{ k: 'guard', x: 500, y: 1000, s: 1, face: 1, brows: 'up', mouth: 'o' }} f={c.f} d={c.d} />
      <Guy a={{ k: 'guard', x: 1400, y: 1000, s: 1, face: -1, seed: 2, brows: 'up', mouth: 'o' }} f={c.f} d={c.d} />
      {Array.from({ length: 12 }).map((_, i) => { const t = ((c.f / 70) + i / 12) % 1; return <g key={i} transform={`translate(${lerp(-100, 2020, t)} ${500 - Math.sin(t * Math.PI) * 300 + i * 10})`}><circle r={28} fill="#e8b440" {...ink(3)} /><text y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#9a6a1a" fontFamily="sans-serif">₿</text></g>; })}
    </g>
  ),
  tunnel: (c) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#141210" />
      {Array.from({ length: 8 }).map((_, i) => { const k = 1 - i / 9; const w = lerp(160, 2200, k * k), h = lerp(110, 1400, k * k); return <ellipse key={i} cx={960} cy={540} rx={w / 2} ry={h / 2} fill="none" stroke="#5a5048" strokeWidth={lerp(4, 40, k)} />; })}
      <ellipse cx={960} cy={540} rx={80} ry={56} fill="#f2d38a" />
      <Glow x={960} y={540} r={300} o={0.7} />
      {o(c, 'books') && Array.from({ length: 10 }).map((_, i) => { const k = 1 - i / 11; const x = 960 + (i % 2 ? 1 : -1) * lerp(80, 760, k * k), y = 540 + lerp(30, 320, k * k); const s = lerp(0.2, 1.6, k * k); return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Item k="glowbook" x={0} y={0} s={1} /></g>; })}
      {(o(c, 'books') || o(c, 'chain')) && Array.from({ length: 16 }).map((_, i) => { const k = 1 - i / 17; const y = 540 + lerp(40, 420, k * k); const s = lerp(0.2, 2, k * k); return <ellipse key={`c${i}`} cx={960} cy={y} rx={30 * s} ry={14 * s} fill="none" stroke="#e8b440" strokeWidth={8 * s} opacity={0.9} />; })}
    </g>
  ),
  apartment_door: (c) => (
    <g>
      <Wall y1={860} color="#7a7462" tex="plaster" />
      <Door x={1200} y={300} w={260} h={560} color="#5a3a2a" num="4B" />
      <HangLamp x={900} y={120} len={120} f={c.f} />
      <Floor y={860} color="#5a4a3a" tex="boards" />
      <path d="M1210 860 h240" stroke="#9fe3ff" strokeWidth={6} opacity={0.6} />
      <Glow x={1330} y={880} r={140} o={0.4} id="glowB" />
    </g>
  ),
  rocketchart: (c) => (
    <g>
      <Wall y1={1100} color="#2a2e32" tex="tiles" />
      <path d="M200 900 H1720 M200 900 V120" stroke="#e9e6dc" strokeWidth={6} />
      {(() => { const n = 40; const k = clamp01(c.f / 60); const pts = Array.from({ length: Math.floor(n * k) }).map((_, i) => [200 + i * 38, 880 - Math.pow(i / n, 3.2) * 760 - rnd(i) * 30]); return <g><path d={pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="#9fe39a" strokeWidth={8} />{pts.length > 0 && <g transform={`translate(${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}) rotate(-50)`}><path d="M0 -40 L18 0 L-18 0 Z" fill="#c4402e" {...ink(2.5)} /><rect x={-14} y={0} width={28} height={50} fill="#e6dfcc" {...ink(2.5)} /><path d="M-10 50 L0 90 L10 50" fill="#f2b84a" /></g>}</g>; })()}
      <Glow x={1500} y={200} r={300} o={0.3} id="glowG" />
    </g>
  ),
  city_night: (c) => (
    <g>
      <Sky kind="night" y1={800} f={c.f} stars moon />
      <Skyline y={860} seed={111} lit={0.4} color="#262c38" hmin={260} hmax={600} />
      <rect x={-100} y={860} width={W + 200} height={300} fill="#24242a" {...ink(3)} />
      <StreetLamp x={300} y={880} />
      <StreetLamp x={1500} y={880} />
      {o(c, 'trail') && Array.from({ length: 22 }).map((_, i) => { const show = i < c.f / 3; const x = 80 + i * 85, y = 1000 + Math.sin(i / 2) * 30; return show ? <g key={i}><Glow x={x} y={y} r={50} o={0.5} id="glowG" /><ellipse cx={x} cy={y} rx={16} ry={8} fill="#9fe39a" {...ink(1.5)} /></g> : null; })}
    </g>
  ),
  office1930: (c) => (
    <g>
      <Office c={c} wall="#8a7458" />
      {Array.from({ length: 5 }).map((_, i) => <Box key={i} x={200 + i * 150} y={880} w={130} h={100} fill="#b8915e" />)}
      <Sepia />
    </g>
  ),
  party1930: (c) => (
    <g>
      <Wall y1={780} color="#6a3a3a" tex="panel" />
      <Chandelier x={600} y={160} />
      <Chandelier x={1320} y={160} />
      <Floor y={780} color="#4a2a2a" tex="tiles" />
      {Array.from({ length: 7 }).map((_, i) => <Guy key={i} a={{ k: i % 2 ? 'woman' : 'gangster', x: 200 + i * 240, y: 880 + (i % 2) * 40, s: 0.85, pose: i % 3 ? 'hold' : 'cheer', item: 'glass', seed: i, mouth: 'smile', face: i % 2 ? -1 : 1 }} f={c.f + i * 7} d={c.d} />)}
      <Item k="confetti" x={960} y={200} f={c.f} />
      <Sepia />
    </g>
  ),
  prison: (c) => (
    <g>
      <Wall y1={820} color="#6a6a62" tex="brick" />
      <Window x={860} y={140} w={200} h={160} view="day" bars />
      <path d="M760 180 L520 820 L1400 820 L1160 180 Z" fill="#fff6d0" opacity={0.06} />
      <rect x={1400} y={600} width={420} height={60} fill="#7a7a72" {...ink(3)} />
      <Floor y={820} color="#4a4a44" tex="tiles" />
    </g>
  ),
  cashwave: (c) => (
    <g>
      <Sky kind="storm" y1={800} f={c.f} />
      <Skyline y={900} seed={121} lit={0.2} color="#4a4e54" hmin={200} hmax={500} />
      {Array.from({ length: 5 }).map((_, w) => <path key={w} d={`M-200 ${700 + w * 80} ${Array.from({ length: 12 }).map((_, i) => `Q${-100 + i * 200} ${600 + w * 80 + Math.sin(c.f / 10 + i + w) * 60} ${i * 200} ${700 + w * 80}`).join(' ')} V1300 H-200 Z`} fill={[PAL.cash, '#8ab07a', PAL.cashD, '#6a9a5a', '#5a8a4a'][w]} {...ink(3)} />)}
      {Array.from({ length: 30 }).map((_, i) => <Bundle key={i} x={(rnd(i) * W + c.f * 3) % W} y={680 + rnd(i + 2) * 400 + Math.sin(c.f / 8 + i) * 20} w={50} h={14} />)}
    </g>
  ),
  cashpile: (c) => (
    <g>
      <Wall y1={880} color="#4a4a48" tex="tiles" />
      <CashStack x={960} y={900} s={2.6} rows={9} />
      <g transform={`translate(${1520 - clamp01(c.f / 40) * 200} ${700})`}><path d="M-50 -60 H50 L40 40 H-40 Z" fill="#9a9a9a" {...ink(3)} /><path d="M-50 -60 Q0 -120 50 -60" fill="none" {...ink(3)} /><Bundle x={0} y={-50} w={44} h={12} /></g>
      <Floor y={880} color="#3a3a38" tex="tiles" />
      <HangLamp x={960} y={60} len={60} f={c.f} />
    </g>
  ),
  scales_justice: (c) => (
    <g>
      <Wall y1={1100} color="#3e3a34" tex="panel" />
      <Glow x={960} y={400} r={600} o={0.4} />
      <Item k="balance" x={960} y={620} s={2} f={c.f} />
      <g transform="translate(620 600)"><CashStack x={0} y={0} s={0.5} rows={4} /></g>
    </g>
  ),
  three_doors: (c) => (
    <g>
      <Wall y1={860} color="#3a3632" tex="brick" />
      {[480, 960, 1440].map((x, i) => <g key={x}><Door x={x - 120} y={340} w={240} h={520} open /><Glow x={x} y={600} r={200} o={0.15 + 0.1 * Math.sin(c.f / 10 + i)} id="glowR" /></g>)}
      <Floor y={860} color="#2a2622" tex="tiles" />
      {[[480, 'cuffs'], [960, 'papers'], [1440, 'envelope']].map(([x, k], i) => i === 1 ? null : <Item key={i} k={k as string} x={(x as number)} y={260} s={1.4} f={c.f} />)}
      <HangLamp x={960} y={60} len={60} f={c.f} bare o={0.5} />
      <Darken o={0.25} />
    </g>
  ),
  cardhouse: (c) => {
    const fall = clamp01((c.f - 20) / 40);
    return (
      <g>
        <Wall y1={880} color="#3e4446" tex="plaster" />
        <Floor y={880} color="#3a2e24" tex="boards" />
        {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 4 - r }).map((__, i) => { const x = 960 + (i - (3 - r) / 2) * 200, y = 880 - r * 190; const dx = fall * (i - 1.5) * 200 * (r + 1) * 0.4, dy = fall * r * 190, rot = fall * (i % 2 ? 70 : -70); return <g key={`${r}-${i}`} transform={`translate(${dx} ${dy}) rotate(${rot} ${x} ${y})`}><path d={`M${x - 80} ${y} L${x - 20} ${y - 180} L${x + 20} ${y - 180} L${x - 40} ${y} Z`} fill="#efe7cf" {...ink(3)} /><path d={`M${x + 80} ${y} L${x + 20} ${y - 180} L${x - 20} ${y - 180} L${x + 40} ${y} Z`} fill="#e6dfcc" {...ink(3)} /><text x={x - 40} y={y - 70} fontSize={40} fill="#b8463a" fontFamily="Georgia, serif">$</text></g>; }))}
        <HangLamp x={960} y={60} len={40} f={c.f} />
      </g>
    );
  },
  restaurant: (c) => (
    <g>
      <Wall y1={780} color="#6a3a2e" tex="panel" />
      <Window x={160} y={180} w={420} h={400} view="night" />
      <Frame x={800} y={220} w={200} h={140} gold />
      {[700, 1100, 1500].map((x) => <HangLamp key={x} x={x} y={80} len={80} f={c.f} />)}
      <Floor y={780} color="#4a3024" tex="tiles" />
      {[[500, 900], [1500, 900], [880, 1000]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y - 140} rx={150} ry={30} fill="#efe7cf" {...ink(3)} /><path d={`M${x} ${y - 110} V${y}`} {...ink(6)} /><Item k="glass" x={x - 40} y={y - 140} s={0.8} /><path d={`M${x - 140} ${y} V${y - 160} M${x + 140} ${y} V${y - 160}`} {...ink(5)} stroke={PAL.woodD} /></g>)}
    </g>
  ),
  street_night: (c) => (
    <g>
      <Sky kind="night" y1={760} f={c.f} stars />
      <Shop x={100} y={880} w={700} h={600} kind="pizza" lit f={c.f} />
      <Building x={800} y={880} w={560} h={700} color="#2a2e38" lit={0.2} seed={131} roof />
      <Building x={1360} y={880} w={600} h={620} color="#323640" lit={0.2} seed={132} roof />
      <rect x={-100} y={880} width={W + 200} height={300} fill="#22222a" {...ink(3)} />
      <StreetLamp x={1500} y={900} />
      <Darken o={0.15} />
    </g>
  ),
  study: (c) => (
    <g>
      <Wall y1={780} color="#4f6a64" tex="panel" />
      <Shelf x={140} y={140} w={520} h={640} fill="books" seed={4} />
      <Shelf x={1260} y={140} w={520} h={640} fill="books" seed={8} />
      <Window x={780} y={160} w={360} h={340} view="dusk" />
      <Floor y={780} color="#5c4a3a" tex="boards" />
      <g transform="translate(1300 800)"><circle cx={0} cy={-50} r={60} fill="#4f7a80" {...ink(3)} /><path d="M-40 -80 q30 10 40 40 q20 -20 40 -10" fill="none" stroke="#c4ab7e" strokeWidth={10} /><path d="M0 10 V60 M-40 60 H40" {...ink(5)} /></g>
      <DeskLamp x={620} y={860} />
    </g>
  ),
};

// foreground layers drawn over actors (desks, counters)
export const FRONT: Record<string, SetFn> = {
  office_dark: (c) => <DeskFront dark />,
  office_day: () => <DeskFront />,
  office1930: () => <g><DeskFront /><Sepia /></g>,
  office80: (c) => <g><Desk x={960} y={790} w={760} h={240} /><Item k="ledger" x={900} y={778} s={1.6} />{o(c, 'dark') && <rect x={580} y={790} width={760} height={260} fill="#0c0a14" opacity={0.4} />}</g>,
  taxoffice: () => <g><Desk x={960} y={800} w={760} h={240} /><Item k="paper" x={860} y={788} s={1.1} /><rect x={1060} y={760} width={110} height={40} fill="#3a3a3a" {...ink(2)} /></g>,
  bank_desk: () => <Desk x={960} y={800} w={760} h={240} />,
  register: () => <Counter y={800} h={400} color="#5c3d25" />,
  shopcounter: () => <g><Counter y={800} h={400} color="#5c3d25" /><Item k="ledger" x={960} y={786} s={1.4} /></g>,
  study: () => <Desk x={960} y={880} w={900} h={200} />,
  cage: () => <Counter y={700} h={420} color="#3a2a1e" />,
  teller: () => <g><Counter y={720} h={400} color="#6e5038" /><rect x={780} y={690} width={360} height={36} fill="#2a241e" {...ink(3)} /></g>,
  shop: () => <g><Counter y={680} h={420} x0={1000} color="#7a3a2a" /><Item k="glass" x={1180} y={680} s={1.4} /></g>,
};
