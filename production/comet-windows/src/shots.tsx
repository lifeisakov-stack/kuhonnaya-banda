// Shots v2 for "The tiny hole that tore the first jet airliner apart" — refs-style: everything happens in detailed
// 3D sets with characters, camera always moving, dissolves between parts, no HUD stickers (info lives in the world).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Parts } from './three/Short';
import { Char, CharProps } from './three/Char';
import { Cam, CamKey } from './three/props';
import { Lights, M, clamp01, easeOut, rnd } from './three/toon';
import { tex } from './three/tex';
import {
  Sky, JetV2, CabinV2, HangarV2, TankV2, CounterBoard, Chalkboard, Room, Desk, Kitchen, CupV2, Magnifier, Wrench, ChipBagV2, PanelClose, Burst, Puffs, Sparks, Motes,
} from './three/world';

const DAY = 'linear-gradient(180deg,#2f7fe0 0%,#6db4f7 50%,#bfe2ff 100%)';
const DUSK = 'linear-gradient(180deg,#36407e 0%,#a4568c 45%,#f3965a 78%,#ffd08a 100%)';
const SUNSET = 'linear-gradient(180deg,#3d5aa8 0%,#e0849a 50%,#ffc27a 85%,#ffe2a8 100%)';

const fr = () => useCurrentFrame();
// one hook call; never write `fr() > a && fr() < b` (short-circuit changes the hook count -> React #310)
const inWin = (a: number, b: number) => { const f = useCurrentFrame(); return f > a && f < b; };
type K = CamKey[];

// ---------------------------------------------------------------- reusable scenes
const SeaBelow: React.FC<{ y?: number; c?: string }> = ({ y = -40, c = '#2f6fb3' }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, -60]}>
    <planeGeometry args={[600, 300]} />
    <meshLambertMaterial color={c} map={tex('water', [30, 15], c)} />
  </mesh>
);

// airliner cruising above clouds
const Flight: React.FC<{ d: number; keys: K; sky?: string; peel?: number; adfMark?: number; adfCrack?: number; breathe?: number; burst?: number; shake?: number; cloudC?: string; dof?: [number, number, number]; sea?: boolean }> = ({
  d, keys, sky = DAY, peel = 0, adfMark = 0, adfCrack = 0, breathe = 0, burst = -1, shake = 0, cloudC, dof, sea,
}) => {
  const f = fr();
  return (
    <Stage sky={sky} dof={dof} blur={3} lights={<Lights dir={[6, 10, 8]} amb={0.4} sun={2.2} warm={sky === DAY ? '#fff3e0' : '#ffc89a'} />}>
      <Cam keys={keys} d={d} shake={shake} />
      <JetV2 position={[0, Math.sin(f / 24) * 0.1, 0]} rot={[Math.sin(f / 33) * 0.025, 0, 0.02]} peel={peel} adfMark={adfMark} adfCrack={adfCrack} breathe={breathe} burst={burst} />
      <Sky y={-9} drift={0.25} c={cloudC} />
      {sea && <SeaBelow />}
    </Stage>
  );
};

// hero seat in the cabin (row index 2, window side)
const HERO: [number, number, number] = [-1.7, 1.15, -1.25];
const Hero: React.FC<Partial<CharProps>> = (p) => (
  <Char position={HERO} rot={Math.PI / 2} pose="sit" shirt="#e8a33c" hat="hair" seed={2} arms={['down', 'cup']} hold={<CupV2 />} {...p} />
);
const CabinScene: React.FC<{ d: number; keys: K; hero?: Partial<CharProps>; roofOpen?: number; breathe?: number; shake?: number; dof?: [number, number, number]; sky?: string; extra?: React.ReactNode }> = ({ d, keys, hero, roofOpen = 0, breathe = 0, shake = 0, dof, sky = '#9fd3ff', extra }) => (
  <Stage sky="#cfc6b4" dof={dof} blur={3} lights={<Lights dir={[2, 9, -8]} amb={0.5} sun={1.4} warm="#fff1d8" fill="#fff8ec" ground="#a493b8" shadowSize={14} />}>
    <Cam keys={keys} d={d} shake={shake} />
    <CabinV2 rows={6} roofOpen={roofOpen} breathe={breathe} skyCol={sky} />
    <Hero {...hero} />
    <Motes box={[10, 3, 4]} center={[-1, 3.2, 0]} n={30} />
    {extra}
  </Stage>
);

// engineers
const Eng: React.FC<Partial<CharProps>> = (p) => <Char outfit="coat" shirt="#2f6f8f" pants="#2c3142" hat="hairBlack" glasses seed={7} {...p} />;
const Mech: React.FC<Partial<CharProps>> = (p) => <Char outfit="uniform" shirt="#2f5d8a" pants="#2f5d8a" hat="hardhat" seed={11} legW={0.055} {...p} />;

const HangarScene: React.FC<{ d: number; keys: K; children?: React.ReactNode; night?: number; shake?: number; dof?: [number, number, number] }> = ({ d, keys, children, night = 0, shake = 0, dof }) => (
  <Stage sky="#6c7f95" dof={dof} blur={3} lights={<Lights dir={[-8, 16, 10]} amb={0.45 - night * 0.2} sun={1.8 - night * 1.1} warm={night > 0.5 ? '#9fb6ff' : '#fff1dc'} fill={night > 0.5 ? '#6f7fb8' : '#e8eeff'} ground="#7f7398" shadowSize={22} />}>
    <Cam keys={keys} d={d} shake={shake} />
    <HangarV2 />
    {children}
  </Stage>
);

// chalkboard drawings: plate with a hole/notch, chalk force lines that bunch up at sharp points
type Mode = 'square' | 'round' | 'notch';
const rN = (x: number, y: number, p: number) => Math.pow(Math.pow(Math.abs(x), p) + Math.pow(Math.abs(y), p), 1 / p);
const stream = (c: number, p: number, a: number) => {
  const pts: [number, number][] = [];
  for (let x = -4.6; x <= 4.6; x += 0.08) {
    let lo = 0.0001;
    if (Math.abs(x) < a) {
      let l = 0, h = a * 1.5;
      for (let i = 0; i < 24; i++) { const m = (l + h) / 2; if (rN(x, m, p) < a) l = m; else h = m; }
      lo = h + 1e-4;
    }
    const g = (y: number) => y * (1 - (a * a) / Math.pow(rN(x, y, p), 2)) - c;
    let hi = 8;
    if (g(lo) > 0) { pts.push([x, lo]); continue; }
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; }
    pts.push([x, (lo + hi) / 2]);
  }
  return pts;
};
const FLOW: Record<Mode, [number, number][][]> = (() => {
  const out = {} as Record<Mode, [number, number][][]>;
  (['square', 'round', 'notch'] as Mode[]).forEach((m) => {
    const p = m === 'round' ? 2 : m === 'square' ? 7 : 1.15;
    const a = m === 'notch' ? 1.25 : 1.15;
    const lv = m === 'notch' ? [0.06, 0.25, 0.5, 0.8, 1.15, 1.55, 2.0] : [0.05, 0.22, 0.45, 0.75, 1.1, 1.5, 2.0];
    const lines: [number, number][][] = [];
    lv.forEach((c) => {
      const s = stream(c, p, a);
      if (m === 'notch') lines.push(s.map(([x, y]) => [x, 2.6 - y] as [number, number]).filter(([, y]) => y > -2.6));
      else { lines.push(s); lines.push(s.map(([x, y]) => [x, -y] as [number, number])); }
    });
    out[m] = lines;
  });
  return out;
})();
const drawFlow = (mode: Mode, start = 6) => (g: CanvasRenderingContext2D, W: number, H: number, f: number) => {
  const U = 95, CX = W / 2, CY = H / 2 + 10;
  const prog = clamp01((f - start) / 26);
  const X = (x: number) => CX + x * U, Y = (y: number) => CY - y * U;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // plate
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 7;
  g.strokeRect(X(-4.6), Y(2.6), 9.2 * U, 5.2 * U);
  // hole
  const a = mode === 'notch' ? 1.25 : 1.15;
  g.beginPath();
  if (mode === 'round') g.arc(CX, CY, a * U, 0, 7);
  else if (mode === 'square') { const s = a * Math.pow(2, -1 / 7) * U; g.rect(CX - s, CY - s, 2 * s, 2 * s); }
  else { g.moveTo(X(-a * 0.9), Y(2.6)); g.lineTo(CX, Y(2.6 - a)); g.lineTo(X(a * 0.9), Y(2.6)); }
  g.fillStyle = '#2f4a3c';
  g.fill();
  g.stroke();
  // chalk force lines drawn left -> right
  g.strokeStyle = 'rgba(160,215,255,0.95)';
  g.lineWidth = 6;
  FLOW[mode].forEach((ln) => {
    const n = Math.floor(ln.length * prog);
    if (n < 2) return;
    g.beginPath();
    ln.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.stroke();
  });
  // pull arrows
  g.fillStyle = 'rgba(255,255,255,0.9)';
  [-1, 1].forEach((s) => {
    g.beginPath();
    g.moveTo(X(s * 4.95), CY);
    g.lineTo(X(s * 4.65), CY - 22);
    g.lineTo(X(s * 4.65), CY + 22);
    g.fill();
  });
  // stress hot spots
  if (prog > 0.6) {
    const pulse = 0.65 + 0.35 * Math.sin(f / 3.5);
    const hots: [number, number][] = mode === 'round' ? [[CX, CY - a * U], [CX, CY + a * U]] : mode === 'square'
      ? [-1, 1].flatMap((sx) => [-1, 1].map((sy) => [CX + sx * a * Math.pow(2, -1 / 7) * U, CY + sy * a * Math.pow(2, -1 / 7) * U] as [number, number]))
      : [[CX, Y(2.6 - a)]];
    hots.forEach(([x, y]) => {
      const r = (mode === 'round' ? 38 : 70) * pulse * clamp01((prog - 0.6) / 0.3);
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      const col = mode === 'round' ? '255,190,80' : '255,70,60';
      grd.addColorStop(0, `rgba(${col},0.95)`);
      grd.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    });
  }
};
const Office: React.FC<{ d: number; keys: K; mode: Mode; eng?: Partial<CharProps>; dof?: [number, number, number]; start?: number; children?: React.ReactNode }> = ({ d, keys, mode, eng, dof, start, children }) => (
  <Stage sky="#cbb894" dof={dof} blur={3} lights={<Lights dir={[6, 10, 9]} amb={0.5} sun={1.6} />}>
    <Cam keys={keys} d={d} />
    <Room wall="#cdd8c4" floor="#9a6a3e" w={18} d={14} h={8}>
      <Chalkboard position={[-1.2, 4.1, -6.85]} draw={drawFlow(mode, start)} />
      <Desk position={[5.2, 0, -4]} rot={-0.3} />
      {/* filing cabinet + plant */}
      <M c="#7e8a96" o={0.03} position={[-7.2, 1.6, -5.9]}>
        <boxGeometry args={[1.4, 3.2, 1.2]} />
      </M>
      {[0.8, 1.8, 2.8].map((y) => (
        <M key={y} c="#c9ced4" o={0.01} position={[-7.2, y, -5.28]}>
          <boxGeometry args={[0.6, 0.12, 0.06]} />
        </M>
      ))}
      <M c="#4f8a3c" o={0.03} position={[7.6, 1.9, -6.0]}>
        <sphereGeometry args={[0.9, 14, 12]} />
      </M>
      <M c="#b3653a" o={0.03} position={[7.6, 0.6, -6.0]}>
        <cylinderGeometry args={[0.55, 0.45, 1.2, 14]} />
      </M>
    </Room>
    <Eng position={[2.6, 0, -4.8]} rot={-0.5} arms={['down', 'point']} eyes="dot" mouth="smile" gaze={[-0.6, 0.2]} {...eng} />
    {children}
  </Stage>
);

// kitchen with the chips-bag analogy
const KIT: React.FC<{ d: number; keys: K; tear?: number; notch?: boolean; stretch?: number; eyes?: CharProps['eyes']; mouth?: CharProps['mouth']; dof?: [number, number, number] }> = (p) => (
  <Stage sky="#d8c6a0" dof={p.dof} blur={3} lights={<Lights dir={[5, 10, 9]} amb={0.5} sun={1.7} />}>
    <Cam keys={p.keys} d={p.d} />
    <Kitchen />
    <Char position={[0, 0, 0]} shirt="#4a78b8" hat="hair" eyes={p.eyes ?? 'dot'} mouth={p.mouth ?? 'smile'} arms={[[-1.2, 0.85, 0.5], [-1.2, 0.85, 0.5]]} seed={4} />
    <group position={[0, 2.5, 0.85]} scale={0.72}>
      <ChipBagV2 tear={p.tear} notch={p.notch} stretch={p.stretch} />
    </group>
  </Stage>
);

// ---------------------------------------------------------------- shots
export const SHOTS: Record<string, React.FC<{ d: number }>> = {
  // A tiny hole in the roof tore the world's first jet airliner apart. In mid-air.
  s01: ({ d }) => {
    return (
      <Parts
        d={d}
        parts={[
          [1.0, (d) => <Flight d={d} keys={[[0, [9, 5.5, 11], [0.5, 0.4, 0], 36], [1, [6.5, 4.4, 8], [0.9, 0.6, 0], 34]]} adfMark={1} />],
          [0.9, (d) => <Flight d={d} keys={[[0, [3.2, 2.6, 2.4], [1.6, 1.0, 0], 32], [1, [2.7, 2.2, 1.9], [1.7, 1.0, 0], 28]]} adfMark={1} dof={[1.7, 1.0, 0]} />],
          [1.4, (d) => <Flight d={d} keys={[[0, [8, 3.4, 12], [0, 0.3, 0], 38], [1, [10, 3.8, 15], [0, 0.6, 0], 42]]} peel={clamp01((fr() - 2) / 18)} burst={fr() - 4} shake={inWin(4, 18) ? 0.3 : 0} />, 'cut'],
        ]}
      />
    );
  },
  // Imagine you're on board. It's 1954, the fastest airliner in service. Smooth, quiet, high above the clouds. You sip your tea.
  s02: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1.1, (d) => <CabinScene d={d} keys={[[0, [8.5, 4.4, 1.4], [-2, 2.7, -1.0], 40], [1, [6.5, 4.1, 1.2], [-1.9, 2.7, -1.1], 38]]} hero={{ eyes: 'happy', mouth: 'smile', arms: ['down', 'down'], hold: undefined }} />],
        [1.0, (d) => <Flight d={d} keys={[[0, [-14, 1.2, 9], [-4, 0.5, 0], 30], [1, [12, 1.8, 10], [5, 0.4, 0], 34]]} />],
        [1.0, (d) => <CabinScene d={d} keys={[[0, [1.8, 3.7, 0.4], [-1.5, 2.9, -2.3], 36], [1, [1.4, 3.6, 0.2], [-1.5, 2.9, -2.3], 33]]} hero={{ eyes: 'bored', mouth: 'smile', look: [-0.9, 0], arms: ['down', 'down'], hold: undefined }} dof={[-1.5, 2.9, -2.3]} />],
        [1.1, (d) => <CabinScene d={d} keys={[[0, [4.0, 3.4, 0.3], [-1.7, 2.8, -1.25], 30], [1, [3.4, 3.35, 0.1], [-1.7, 2.85, -1.25], 28]]} hero={{ eyes: 'closed', mouth: 'smile', arms: ['down', [-1.0 - 0.35 * Math.sin(fr() / 9), 0.25, 2.2]] }} dof={[-1.65, 2.8, -1.25]} />],
      ]}
    />
  ),
  // Then, out over the sea, the roof above you just tears open.
  s03: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Flight d={d} keys={[[0, [6, 7, 9], [1, 0, 0], 40], [1, [5, 6, 8], [1, 0.4, 0], 38]]} sea peel={clamp01((fr() - d * 0.55) / 14)} shake={fr() > d * 0.55 ? 0.25 : 0} />],
        [1.3, (d) => <CabinScene d={d} keys={[[0, [4.5, 2.8, 1.2], [-1.6, 3.8, -1.1], 44], [1, [5.0, 2.5, 1.4], [-1.4, 4.6, -0.8], 50]]} hero={{ eyes: 'wide', mouth: 'open', look: [-0.3, -0.5], arms: ['up', 'up'], hold: undefined, shake: 0.02 }} roofOpen={clamp01(fr() / 16)} shake={0.12} sky="#7fbef5" />, 'cut'],
      ]}
    />
  ),
  // They make dozens of fixes. Three months later, it happens again. Same kind of plane.
  s04: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1.2, (d) => (
          <HangarScene d={d} keys={[[0, [12, 4, 13], [2, 3, 0], 40], [1, [9, 3.6, 10.5], [2, 3, 0], 38]]}>
            <JetV2 position={[0, 3.3, -2]} rot={[0, 0.35, 0]} />
            <Mech position={[5.5, 0, 2.2]} rot={-0.6} arms={['down', 'hold']} hold={<Wrench />} eyes="dot" mouth="flat" />
            <Mech position={[2.5, 0, 3.4]} rot={0.4} arms={['up', 'down']} eyes="bored" mouth="smile" shirt="#8a5a2b" pants="#8a5a2b" seed={12} />
            <Eng position={[7.6, 0, 4.4]} rot={-0.9} arms={['hold', 'down']} eyes="dot" mouth="flat" />
            <Sparks at={[3.6, 2.4, 1.6]} t={(fr() % 18)} />
          </HangarScene>
        )],
        [1, (d) => <Flight d={d} sky={DUSK} cloudC="#ffd9c4" keys={[[0, [10, 3, 13], [0, 0.3, 0], 38], [1, [11, 3.2, 15], [0, 0.6, 0], 40]]} peel={clamp01((fr() - d * 0.45) / 16)} burst={fr() - Math.round(d * 0.5)} shake={fr() > d * 0.5 ? 0.25 : 0} sea />],
      ]}
    />
  ),
  // Nobody knows why. So engineers drop a whole Comet into a giant tank of water.
  s05: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [0.9, (d) => (
          <Office d={d} mode="square" start={9999} keys={[[0, [1.5, 3.2, 3.5], [1.5, 3.0, -4.5], 36], [1, [1.3, 3.1, 2.8], [1.4, 3.0, -4.5], 33]]} eng={{ position: [2.4, 0, -4.4], rot: -0.2, arms: ['head', 'down'], eyes: 'worried', mouth: 'wavy', sweat: true }} dof={[2, 3, -4.5]}>
            <Mech position={[-0.4, 0, -4.6]} rot={0.3} arms={['shrug', 'shrug']} eyes="worried" mouth="frown" />
          </Office>
        )],
        [1.4, (d) => {
          const f = fr();
          const drop = 1 - easeOut(clamp01(f / (d * 0.7)));
          return (
            <HangarScene d={d} keys={[[0, [17, 11, 24], [0, 4, 0], 40], [1, [14, 9.5, 20], [0, 3.5, 0], 40]]}>
              <TankV2 level={1} lift={drop * 9} bubbles={f > d * 0.65 ? 1 : 0} />
              <Puffs at={[0, 6.4, 0]} t={f - d * 0.68} n={10} s={1.8} c="#e6f5ff" rise={0.03} />
              <Eng position={[-6, 6.5, 4.2]} rot={0.3} arms={['point', 'down']} eyes="wide" mouth="o" />
              <Mech position={[11, 0, 5]} rot={-0.8} arms={['up', 'down']} eyes="dot" mouth="open" />
            </HangarScene>
          );
        }],
      ]}
    />
  ),
  // They pump the cabin up and down, like a flight. Again and again. Day and night.
  s06: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => (
          <HangarScene d={d} keys={[[0, [24.5, 3.2, 6], [21, 2, 1.2], 34], [1, [24, 3.0, 5], [21, 2, 1.2], 30]]} dof={[23, 1.8, 1.9]}>
            <TankV2 breathe={0.03 * Math.max(0, Math.sin(fr() / 5))} bubbles={1} />
            <Mech position={[25.8, 0, 3.0]} rot={-0.4} arms={['hold', 'down']} eyes="bored" mouth="flat" />
          </HangarScene>
        )],
        [1.1, (d) => (
          <HangarScene d={d} keys={[[0, [12, 8, 16], [0, 3, 0], 38], [1, [9, 7.5, 13], [0, 3, 0], 36]]}>
            <TankV2 breathe={0.045 * Math.max(0, Math.sin(fr() / 4))} bubbles={1} />
            <Eng position={[-3, 6.5, 4.2]} rot={0.2} arms={['hold', 'down']} eyes="bored" mouth="flat" />
          </HangarScene>
        )],
        [1.1, (d) => (
          <HangarScene d={d} night={1} keys={[[0, [-14, 7, 15], [0, 3, 0], 40], [1, [-11, 6.5, 12], [0, 3, 0], 38]]}>
            <TankV2 breathe={0.045 * Math.max(0, Math.sin(fr() / 4))} bubbles={1} />
            <Eng position={[-5, 6.5, 4.2]} rot={0.5} arms={['down', 'down']} eyes="bored" mouth="flat" />
            <Eng position={[-3.4, 6.5, 4.4]} rot={-0.3} arms={['cup', 'down']} hold={<CupV2 />} eyes="closed" mouth="flat" seed={9} hat="hair" />
          </HangarScene>
        )],
      ]}
    />
  ),
  // After about three thousand flights, real and simulated, the metal splits open.
  s07: ({ d }) => {
    return (
      <Parts
        d={d}
        parts={[
          [1.6, (d) => {
            const f = fr();
            const v = Math.round(3057 * easeOut(clamp01(f / (d - 4))));
            return (
              <HangarScene d={d} keys={[[0, [3, 7.6, 15], [0, 7.6, 2], 40], [1, [2.4, 7.4, 12.5], [0, 7.4, 2], 38]]} dof={[0, 8, 4]}>
                <TankV2 breathe={0.04 * Math.max(0, Math.sin(f / 3))} bubbles={1} />
                <CounterBoard label="PRESSURE FLIGHTS" value={v} position={[0, 8.6, 4.3]} s={1.15} />
                <Eng position={[-3.4, 6.5, 4.4]} rot={0.4} arms={['hold', 'down']} eyes="bored" mouth="flat" />
              </HangarScene>
            );
          }],
          [1, (d) => (
            <HangarScene d={d} keys={[[0, [5, 4.4, 8.5], [1.6, 3.4, 1], 36], [1, [4.4, 4.1, 7.2], [1.6, 3.4, 1], 30]]} shake={inWin(2, 14) ? 0.18 : 0}>
              <TankV2 burst={fr() - 2} bubbles={1} />
            </HangarScene>
          ), 'cut'],
        ]}
      />
    );
  },
  // And the crack starts at a corner. The sharp corner of a square hatch.
  s08: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => (
          <Stage sky="#3b4656" dof={[0.8, -0.8, 0]} blur={2} lights={<Lights dir={[3, 6, 9]} amb={0.5} sun={1.8} />}>
            <Cam keys={[[0, [2.2, -1.6, 6.5], [0.7, -0.7, 0], 34], [1, [1.6, -1.1, 4.6], [0.8, -0.8, 0], 30]]} d={d} />
            <PanelClose crack={clamp01((fr() - 4) / 30)} />
          </Stage>
        )],
        [1.1, (d) => (
          <Stage sky="#3b4656" dof={[2.1, 3.3, 3.6]} blur={3} lights={<Lights dir={[3, 6, 9]} amb={0.5} sun={1.8} />}>
            <Cam keys={[[0, [4.2, 3.4, 9], [1.4, 2.4, 2], 38], [1, [3.6, 3.2, 8], [1.2, 2.2, 2], 36]]} d={d} />
            <group position={[0, 2.2, 0]}>
              <PanelClose crack={1} mark={1} />
            </group>
            <Eng position={[2.6, -0.4, 3.0]} rot={-0.7} arms={['down', 'forward']} hold={<Magnifier />} eyes="wide" mouth="o" />
          </Stage>
        )],
      ]}
    />
  ),
  // But how can one tiny corner bring down a jet?
  s09: ({ d }) => (
    <Office d={d} mode="square" start={-40} keys={[[0, [2.9, 3.2, -0.6], [2.4, 3.1, -4.6], 30], [1, [2.7, 3.15, -1.2], [2.4, 3.15, -4.6], 26]]} eng={{ position: [2.4, 0, -4.6], rot: -0.15, arms: ['head', 'down'], eyes: 'worried', mouth: 'wavy', gaze: [0, 0.3] }} dof={[2.4, 3.2, -4.6]} />
  ),
  // You see, think about a bag of chips. Pull on it all day, and it holds. Give it one tiny notch, and it rips in a second.
  s10: ({ d }) => {
    return (
      <Parts
        d={d}
        parts={[
          [1.0, (d) => <KIT d={d} keys={[[0, [4.0, 3.8, 9], [0, 2.7, 0], 40], [1, [3.0, 3.6, 7.8], [0, 2.7, 0], 38]]} />],
          [1.1, (d) => <KIT d={d} keys={[[0, [1.3, 3.3, 6.6], [0, 2.8, 0.5], 38], [1, [1.0, 3.2, 6.0], [0, 2.8, 0.5], 36]]} stretch={0.5 + 0.5 * Math.sin(fr() / 3)} eyes="angry" mouth="teeth" dof={[0, 2.8, 0.8]} />],
          [0.8, (d) => <KIT d={d} keys={[[0, [0.9, 3.5, 4.4], [0, 2.9, 0.8], 34], [1, [0.7, 3.45, 4.0], [0, 2.95, 0.8], 32]]} notch eyes="side" mouth="smirk" dof={[0, 2.95, 0.9]} />],
          [1.0, (d) => (
            <>
              <KIT d={d} keys={[[0, [1.6, 3.4, 7.2], [0, 2.8, 0.5], 40], [1, [2.2, 3.6, 8.4], [0, 2.8, 0.5], 44]]} tear={easeOut(clamp01((fr() - 2) / 12))} eyes="wide" mouth="o" />
            </>
          ), 'cut'],
        ]}
      />
    );
  },
  // Because the force rushes to the sharpest point.
  s11: ({ d }) => (
    <Office d={d} mode="notch" start={2} keys={[[0, [-1.2, 4.1, 0.2], [-1.2, 4.1, -6.8], 40], [1, [-1.2, 4.1, -1.2], [-1.2, 4.0, -6.8], 38]]} eng={{ position: [3.2, 0, -5.2], rot: -0.6 }} />
  ),
  // Every flight, the cabin puffs up like a balloon. And any sharp corner in the skin takes the most strain. Again and again. Until it cracks.
  s12: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1.1, (d) => <Flight d={d} keys={[[0, [7, 3.6, 10], [0.5, 0.4, 0], 36], [1, [6, 3.2, 8.5], [0.7, 0.5, 0], 34]]} breathe={0.06 * Math.max(0, Math.sin(fr() / 5))} />],
        [1.0, (d) => <Flight d={d} keys={[[0, [3.6, 3.4, 2.2], [1.7, 1.0, 0], 30], [1, [3.0, 3.0, 1.8], [1.7, 1.0, 0], 26]]} breathe={0.05 * Math.max(0, Math.sin(fr() / 4))} adfMark={1} dof={[1.7, 1.0, 0]} />],
        [1.3, (d) => (
          <Stage sky="#3b4656" dof={[0.8, -0.8, 0]} blur={2} lights={<Lights dir={[3, 6, 9]} amb={0.5} sun={1.8} />}>
            <Cam keys={[[0, [1.9, -1.4, 5.6], [0.8, -0.8, 0], 32], [1, [1.5, -1.1, 4.2], [0.8, -0.8, 0], 28]]} d={d} shake={fr() > d * 0.8 ? 0.06 : 0} />
            <group scale={1 + 0.02 * Math.max(0, Math.sin(fr() / 3.5))}>
              <PanelClose mark={fr() < d * 0.75 ? 0.8 : 0} crack={clamp01((fr() - d * 0.78) / 8)} />
            </group>
          </Stage>
        )],
      ]}
    />
  ),
  // A rounded corner has no sharp point. The force flows around it.
  s13: ({ d }) => (
    <Office d={d} mode="round" start={2} keys={[[0, [1.6, 4.4, 2.2], [-1.2, 4.0, -6.8], 40], [1, [0.4, 4.2, 0.6], [-1.2, 4.0, -6.8], 38]]} eng={{ position: [3.0, 0, -5.4], rot: -0.6, arms: ['down', 'point'], eyes: 'happy', mouth: 'smile' }} />
  ),
  // Now, you've probably heard it was the square passenger windows. It wasn't. Those already had rounded corners.
  s14: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1.0, (d) => <CabinScene d={d} keys={[[0, [4.0, 3.5, 0.6], [-1.6, 3.0, -1.6], 34], [1, [3.4, 3.4, 0.4], [-1.6, 3.0, -1.6], 30]]} hero={{ eyes: 'side', mouth: 'flat', look: [-0.8, 0.05], arms: ['down', 'down'], hold: undefined }} dof={[-1.6, 3.0, -1.8]} />],
        [1.0, (d) => <Office d={d} mode="square" start={-40} keys={[[0, [1.0, 3.6, -1.2], [1.6, 3.2, -4.6], 34], [1, [1.2, 3.5, -1.8], [1.8, 3.2, -4.6], 30]]} eng={{ position: [2.0, 0, -4.6], rot: -0.3, arms: ['down', [0.2, 1.4, 1.2]], eyes: 'bored', mouth: 'frown' }} dof={[2, 3.2, -4.6]} />],
        [1.1, (d) => (
          <CabinScene d={d} keys={[[0, [-2.4, 3.1, -0.2], [-3.9, 2.9, -2.4], 36], [1, [-2.7, 3.0, -0.7], [-3.9, 2.9, -2.4], 30]]} hero={{ eyes: 'dot', mouth: 'smile' }} />
        )],
      ]}
    />
  ),
  // On the first crash, the crack began at a small square cutout in the roof. Made for a navigation antenna.
  s15: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Flight d={d} keys={[[0, [2.5, 5.6, 4.5], [1.3, 1.0, 0], 36], [1, [2.2, 4.4, 2.8], [1.6, 1.0, 0], 30]]} adfMark={1} dof={[1.7, 1.0, 0]} />],
        [1.2, (d) => <Flight d={d} keys={[[0, [1.75, 2.55, 0.85], [1.75, 1.0, 0.05], 34], [1, [1.75, 2.15, 0.6], [1.75, 1.0, 0.05], 30]]} adfCrack={clamp01((fr() - 8) / 30)} />],
      ]}
    />
  ),
  // That's why every opening in a plane's skin is shaped to spread the stress. Because one sharp corner once tore a whole jet apart.
  s16: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => (
          <Stage sky="#3b4656" dof={[0, 0, 0]} blur={2} lights={<Lights dir={[3, 6, 9]} amb={0.5} sun={1.8} />}>
            <Cam keys={[[0, [1.4, 0.8, 5.2], [0, 0, 0], 34], [1, [0.8, 0.4, 4.2], [0, 0, 0], 30]]} d={d} />
            <PanelClose hatch="round" />
          </Stage>
        )],
        [1, (d) => <CabinScene d={d} sky="#ffc27a" keys={[[0, [4.0, 3.4, 0.6], [-1.7, 2.8, -1.25], 32], [1, [5.0, 3.6, 0.9], [-1.7, 2.8, -1.25], 36]]} hero={{ eyes: 'happy', mouth: 'smile' }} dof={[-1.65, 2.9, -1.25]} />],
        [1.3, (d) => <Flight d={d} sky={SUNSET} cloudC="#ffe1cc" keys={[[0, [9, 2.4, 12], [0, 0.4, 0], 36], [1, [16, 4.5, 24], [-3, 0.4, 0], 40]]} />],
      ]}
    />
  ),
};

export const _r = rnd;
export const _b = Burst;
