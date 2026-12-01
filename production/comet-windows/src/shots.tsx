// Shots for "The tiny hole that tore the first jet airliner apart" (one entry per script line).
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { Stage, Parts, Tag, Counter, Flash, Stamp } from './three/Short';
import { Char } from './three/Char';
import { Cam, Jet, CloudSea, Cabin, Cup, Clipboard, ChipBag, HatchPanel, Tank, Hangar, Floor } from './three/props';
import { Lights, M, clamp01, easeOut } from './three/toon';
import { Schematic } from './three/Schematic';

const DAY = 'linear-gradient(180deg,#3f8fe8 0%,#86c3ff 55%,#d9efff 100%)';
const DUSK = 'linear-gradient(180deg,#3b3a78 0%,#b2558a 45%,#f39a5b 80%,#ffd08a 100%)';
const NIGHT = 'linear-gradient(180deg,#0d1636 0%,#1d2b5c 60%,#36477e 100%)';
const ROOM = 'linear-gradient(180deg,#f3c46a 0%,#eaa851 100%)';
const LAB = 'linear-gradient(180deg,#7d93ad 0%,#a9bacb 100%)';

const fr = () => useCurrentFrame();

// plane flying above clouds, gentle bob
const Flying: React.FC<{ d: number; keys: Parameters<typeof Cam>[0]['keys']; adf?: number; peel?: number; shake?: number; breathe?: number; adfCrack?: number }> = ({ d, keys, adf = 0, peel = 0, shake = 0, breathe = 0, adfCrack = 0 }) => {
  const f = fr();
  return (
    <>
      <Cam keys={keys} d={d} shake={shake} />
      <Jet position={[0, Math.sin(f / 25) * 0.08, 0]} rot={[Math.sin(f / 31) * 0.02, 0, 0.02]} adfGlow={adf} peel={peel} breathe={breathe} adfCrack={adfCrack} />
      <CloudSea y={-5} drift={0.12} />
    </>
  );
};

// passenger in the cabin
const Passenger: React.FC<{ eyes?: any; mouth?: any; arms?: any; look?: [number, number]; shake?: number; sweat?: boolean }> = (p) => (
  <Char position={[0.32, 0.66, -0.95]} rot={Math.PI / 2} pose="sit" shirt="#e8a33c" hat="hair" seed={2} hold={<Cup />} arms={p.arms ?? ['down', 'cup']} {...p} />
);
const CABIN_CAM: Parameters<typeof Cam>[0]['keys'] = [
  [0, [3.9, 1.75, 2.1], [0.2, 1.45, -1.1], 48],
  [1, [3.4, 1.75, 1.8], [0.2, 1.5, -1.1], 46],
];

const Engineer: React.FC<{ position?: [number, number, number]; rot?: number; arms?: any; eyes?: any; mouth?: any; sweat?: boolean; hold?: React.ReactNode; look?: [number, number] }> = (p) => (
  <Char shirt="#2f6f8f" coat glasses hat="hairBlack" seed={7} skin="#f3e3cf" {...p} />
);

const Q: React.FC = () => {
  const f = fr();
  const s = interpolate(f, [0, 6, 10], [0, 1.2, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: '4%', width: '100%', textAlign: 'center' }}>
      <span style={{ display: 'inline-block', transform: `scale(${s}) rotate(${Math.sin(f / 6) * 6}deg)`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 300, color: '#ffd23f', WebkitTextStroke: '18px #17161c', paintOrder: 'stroke fill' }}>?</span>
    </div>
  );
};

export const SHOTS: Record<string, React.FC<{ d: number }>> = {
  // A tiny hole in the roof tore the world's first jet airliner apart. In mid-air.
  s01: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1.1, (d) => <Stage sky={DAY}><Flying d={d} keys={[[0, [10, 4.5, 8], [0.8, 0.3, 0], 38], [1, [3.6, 3.2, 3.2], [1.2, 0.7, 0], 36]]} adf={1} /></Stage>],
        [1, (d) => <Stage sky={DAY}><Flying d={d} keys={[[0, [2.2, 2.1, 1.6], [1.3, 0.8, 0], 34], [1, [1.9, 1.7, 1.1], [1.4, 0.8, 0], 30]]} adf={1} /></Stage>],
        [0.9, (d) => <Stage sky={DAY} overlay={<Flash at={2} len={10} />}><Flying d={d} keys={[[0, [5, 2.5, 7], [0.6, 0.6, 0], 40], [1, [6, 3, 8.5], [0.6, 0.8, 0], 42]]} peel={0.8} shake={0.08} /></Stage>],
      ]}
    />
  ),
  // Imagine you're on board. It's 1954, the fastest airliner in service. Smooth, quiet, high above the clouds. You sip your tea.
  s02: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Stage sky={DAY}><Flying d={d} keys={[[0, [-7, 0.4, 7], [0, -0.6, 0], 40], [1, [-5.5, 0.9, 6], [1, -0.4, 0], 38]]} /></Stage>],
        [1.3, (d) => <Stage sky="#e9e2d2" overlay={<Tag text="1954" top={6} />} lights={<Lights amb={0.9} dir={[2, 6, 4]} />}><Cam keys={CABIN_CAM} d={d} /><Cabin /><Passenger mouth="smile" eyes="happy" /></Stage>],
        [1.2, (d) => <Stage sky="#e9e2d2" lights={<Lights amb={0.9} dir={[2, 6, 4]} />}><Cam keys={[[0, [2.9, 1.9, 1.0], [0.3, 1.7, -1.0], 40], [1, [2.7, 1.9, 0.8], [0.3, 1.72, -1.0], 38]]} d={d} /><Cabin /><Passenger mouth="smirk" eyes="closed" arms={['down', [-1.0, 0.3, 2.0]]} /></Stage>],
      ]}
    />
  ),
  // Then, out over the sea, the roof above you just tears open.
  s03: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => {
          const p = clamp01((fr() - d * 0.15) / (d * 0.7));
          return <Stage sky={DAY} overlay={<Flash at={Math.round(d * 0.15)} len={8} />}><Flying d={d} keys={[[0, [3.5, 2.8, 4.8], [0.9, 0.6, 0], 40], [1, [4.5, 3.4, 6.2], [0.9, 1.2, 0], 44]]} peel={easeOut(p)} shake={p > 0 ? 0.12 : 0} /></Stage>;
        }],
        [1, (d) => <Stage sky="#e9e2d2" overlay={<Flash at={3} len={6} />} lights={<Lights amb={0.95} dir={[2, 6, 4]} />}><Cam keys={[[0, [3.4, 1.4, 2.4], [0.3, 2.3, -0.8], 54], [1, [3.2, 1.3, 2.2], [0.3, 2.6, -0.8], 56]]} d={d} shake={0.07} /><Cabin sky="#ffffff" roofOpen={easeOut(fr() / (d * 0.6))} /><Passenger eyes="wide" mouth="o" look={[0, -0.35]} shake={0.02} arms={['up', 'cup']} /></Stage>],
      ]}
    />
  ),
  // They make dozens of fixes. Three months later, it happens again. Same kind of plane.
  s04: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => (
          <Stage sky={LAB} overlay={<Tag text={'FIX ✓  FIX ✓  FIX ✓'} top={10} size={64} bg="#ffffff" />}>
            <Cam keys={[[0, [7, 2.4, 8], [2.6, 1.4, 0], 40], [1, [6.4, 2.2, 7], [2.8, 1.4, 0], 38]]} d={d} />
            <Hangar />
            <Jet position={[0, 2.2, -1.5]} scale={0.9} />
            <Char position={[2.6, 0, 1.6]} rot={0.25} hat="hardhat" shirt="#2c6fb7" arms={['down', 'hold']} mouth="flat" seed={4} />
            <Char position={[4.2, 0, 0.4]} rot={-0.3} hat="hardhat" shirt="#2c6fb7" arms={['hips', 'point']} mouth="smile" seed={5} />
          </Stage>
        )],
        [1.2, (d) => (
          <Stage sky={DUSK} overlay={<><Tag text={fr() < d * 0.4 ? 'JAN 1954' : 'APR 1954'} top={11} bg="#ffffff" /><Flash at={Math.round(d * 0.55)} len={8} /></>} lights={<Lights amb={0.7} warm="#ffc58a" dir={[-6, 4, 5]} />}>
            <Flying d={d} keys={[[0, [10, 1.5, 10], [0, 0.3, 0], 40], [1, [7, 2, 8], [0.6, 0.5, 0], 38]]} peel={easeOut(clamp01((fr() - d * 0.55) / (d * 0.4)))} shake={fr() > d * 0.55 ? 0.1 : 0} />
            <></>
          </Stage>
        )],
        [0.9, (d) => (
          <AbsoluteFill style={{ background: '#2b2b33', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ transform: `rotate(${-6 + Math.min(1, fr() / 8) * 4}deg) scale(${interpolate(fr(), [0, 7], [2.2, 1], { extrapolateRight: 'clamp' })})`, background: '#f2ead6', width: 820, padding: 40, border: '8px solid #17161c', boxShadow: '0 20px 0 #111', marginTop: -200 }}>
              <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, borderBottom: '6px solid #17161c', paddingBottom: 10, textAlign: 'center' }}>THE DAILY NEWS · 1954</div>
              <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 118, lineHeight: 1.0, textAlign: 'center', marginTop: 20 }}>ALL COMETS GROUNDED</div>
              <div style={{ height: 22, background: '#cfc6ad', marginTop: 24 }} />
              <div style={{ height: 22, background: '#cfc6ad', marginTop: 14, width: '80%' }} />
            </div>
          </AbsoluteFill>
        )],
      ]}
    />
  ),
  // Nobody knows why. So engineers drop a whole Comet into a giant tank of water.
  s05: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [0.8, (d) => (
          <Stage sky={LAB} overlay={<Q />}>
            <Cam keys={[[0, [0, 2.2, 6.0], [-0.3, 1.9, 0], 38], [1, [0, 2.2, 5.2], [-0.3, 1.95, 0], 36]]} d={d} />
            <Floor c="#8f9399" />
            <Engineer arms={['shrug', 'shrug']} mouth="frown" eyes="worried" />
            <Char position={[-1.0, 0, -0.6]} rot={0.3} hat="hardhat" shirt="#2c6fb7" arms={['head', 'down']} mouth="flat" eyes="worried" seed={6} />
          </Stage>
        )],
        [1.3, (d) => {
          const lift = 12 * (1 - easeOut(fr() / (d * 0.6)));
          return <Stage sky={LAB}><Cam keys={[[0, [11, 6, 15], [-1, 3.5, 0], 40], [1, [10, 4.5, 13], [-1.5, 2.6, 0], 40]]} d={d} /><Hangar /><Tank lift={lift} bubbles={lift < 0.5 ? 1 : 0} /><Engineer position={[-5.2, 0, 3.2]} rot={0.6} arms={['down', 'hold']} hold={<Clipboard />} /></Stage>;
        }],
      ]}
    />
  ),
  // They pump the cabin up and down, like a flight. Again and again. Day and night.
  s06: ({ d }) => {
    const f = fr();
    return (
      <AbsoluteFill style={{ background: Math.floor(f / 18) % 2 ? NIGHT : LAB }}>
        <Stage sky="transparent" overlay={<Counter label="FLIGHTS" from={0} to={1800} d={d} top={9} />} lights={Math.floor(f / 18) % 2 ? <Lights amb={0.35} warm="#8fa8ff" /> : <Lights />}>
          <Cam keys={[[0, [14, 4, 14], [0, 2.3, 0], 38], [0.5, [0, 9, 13], [0, 2, 0], 34], [1, [-9, 2.5, 9], [0, 2.6, 0], 30]]} d={d} />
          <Hangar />
          <Tank breathe={Math.max(0, Math.sin(f / 5)) * 0.12} bubbles={1} />
        </Stage>
      </AbsoluteFill>
    );
  },
  // After about three thousand flights, real and simulated, the metal splits open.
  s07: ({ d }) => {
    const hit = Math.round(d * 0.62);
    const f = fr();
    const b = clamp01((f - hit) / 8);
    const inner = (
        <>
          <Cam keys={[[0, [12, 6, 15], [1, 2.4, 0], 38], [0.6, [6.6, 2.4, 8.6], [2.7, 1.9, 1.4], 34], [1, [6.2, 2.3, 8.0], [2.8, 1.8, 1.4], 34]]} d={d} shake={f > hit ? 0.1 : 0} />
          <Hangar />
          <Tank breathe={f < hit ? Math.max(0, Math.sin(f / 4)) * 0.05 : 0} burst={b} bubbles={f > hit ? 3 : 0.6} />
        </>
    );
    return <Stage sky={LAB} overlay={<><Counter label="FLIGHTS" from={2700} to={3057} d={hit} top={9} ez /><Flash at={hit} len={7} /></>}>{inner}</Stage>;
  },
  // And the crack starts at a corner. The sharp corner of a square hatch.
  s08: ({ d }) => {
    const f = fr();
    const inner = (
        <>
          <Cam keys={[[0, [0.3, 0.2, 5.2], [0.3, 0.1, 0], 40], [1, [0.7, -0.55, 3.2], [0.7, -0.45, 0], 40]]} d={d} />
          <HatchPanel crack={clamp01(f / (d * 0.55))} glow={f > d * 0.5 ? 1 : 0} />
        </>
    );
    return <Stage sky="#c9c6bf" lights={<Lights amb={1} dir={[3, 4, 8]} />}>{inner}</Stage>;
  },
  // But how can one tiny corner bring down a jet?
  s09: ({ d }) => (
    <Stage sky={LAB} overlay={<Q />}>
      <Cam keys={[[0, [0.6, 2.5, 3.6], [0, 2.3, 0], 34], [1, [0.3, 2.45, 3.0], [0, 2.35, 0], 32]]} d={d} />
      <Floor c="#8f9399" />
      <Engineer arms={['down', 'head']} eyes="side" mouth="flat" sweat look={[0.15, 0.08]} />
    </Stage>
  ),
  // You see, think about a bag of chips. Pull on it all day, and it holds. Give it one tiny notch, and it rips in a second.
  s10: ({ d }) => {
    const notchAt = 0.55, tearAt = 0.78;
    const f = fr();
    const t = f / d;
    const pulling = t < notchAt ? Math.abs(Math.sin(f / 5)) : 0;
    const tear = clamp01((t - tearAt) / 0.12);
    const inner = (
        <>
          <Cam keys={[[0, [0, 2.1, 6.2], [0, 1.7, 0], 36], [notchAt, [0, 1.9, 4.8], [0, 1.6, 0], 34], [notchAt, [0.4, 1.95, 2.6], [0.1, 1.85, 0.6], 34], [tearAt, [0.4, 1.95, 2.8], [0.1, 1.85, 0.6], 36], [tearAt, [0.2, 1.9, 4.6], [0, 1.6, 0.5], 40], [1, [0.2, 1.9, 5.0], [0, 1.6, 0.5], 42]]} d={d} />
          <Floor c="#c98a3d" />
          <M c="#e9b65f" o={0} position={[0, 4, -3]}><boxGeometry args={[30, 10, 0.2]} /></M>
          <Char position={[0, 0, 0]} hat="hair" shirt="#e8a33c" arms={[[-1.3, 0.3 + pulling * 0.1, 0.25], [-1.3, 0.3 + pulling * 0.1, 0.25]]} eyes={tear > 0 ? 'wide' : pulling > 0.5 ? 'angry' : 'dot'} mouth={tear > 0 ? 'open' : pulling > 0.5 ? 'teeth' : 'smirk'} seed={2} />
          <group position={[0, 1.55, 0.6]} scale={[0.6 * (1 + pulling * 0.1), 0.6, 0.6]}>
            <ChipBag notch={t > notchAt} tear={tear} stretch={pulling} />
          </group>
        </>
    );
    return (
      <Stage sky={ROOM} overlay={<>{t > notchAt && t < tearAt + 0.02 && <Tag text="NOTCH" top={12} bg="#ff6b5a" color="#fff" />}</>}>
        {inner}
      </Stage>
    );
  },
  // Because the force rushes to the sharpest point.
  s11: ({ d }) => <Schematic mode="notch" d={d} label="ALL FORCE HITS ONE POINT" />,
  // Every flight, the cabin puffs up like a balloon. And any sharp corner in the skin takes the most strain. Again and again. Until it cracks.
  s12: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Stage sky={DAY}><Flying d={d} keys={[[0, [0, 0.6, 9], [0, 0.2, 0], 36], [1, [0, 0.5, 7.5], [0, 0.2, 0], 34]]} breathe={Math.max(0, Math.sin(fr() / 4)) * 0.3} /></Stage>],
        [1.2, (d) => <Schematic mode="square" d={d} label="SHARP = WEAK SPOT" />],
        [1, (d) => <Stage sky="#c9c6bf" lights={<Lights amb={1} dir={[3, 4, 8]} />}><Cam keys={[[0, [0.6, -0.6, 3.4], [0.6, -0.6, 0], 40], [1, [0.75, -0.8, 2.6], [0.8, -0.8, 0], 40]]} d={d} /><HatchPanel crack={1} glow={1} /></Stage>],
      ]}
    />
  ),
  // A rounded corner has no sharp point. The force flows around it.
  s13: ({ d }) => <Schematic mode="round" d={d} label="ROUND = STRESS SPREADS" />,
  // Now, you've probably heard it was the square passenger windows. It wasn't. Those already had rounded corners.
  s14: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Stage sky="#e9e2d2" lights={<Lights amb={0.9} dir={[2, 6, 4]} />}><Cam keys={[[0, [2.3, 1.85, 1.0], [-0.3, 1.75, -1.6], 40], [1, [2.1, 1.85, 0.8], [-0.3, 1.75, -1.6], 38]]} d={d} /><Cabin /><Passenger eyes="side" mouth="flat" look={[-0.6, 0.1]} arms={['down', 'cup']} /></Stage>],
        [1.4, (d) => <Stage sky={DAY} overlay={<Stamp text="MYTH" at={Math.round(d * 0.2)} top={14} />}><Flying d={d} keys={[[0, [0.8, 0.9, 3.4], [-0.2, 0.3, 0], 34], [1, [-0.6, 0.85, 3.1], [-1.2, 0.3, 0], 32]]} /></Stage>],
      ]}
    />
  ),
  // On the first crash, the crack began at a small square cutout in the roof. Made for a navigation antenna.
  s15: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Stage sky={DAY}><Flying d={d} keys={[[0, [-4, 3.2, 3], [0, 0.8, 0], 40], [1, [0.2, 2.4, 1.8], [1.0, 0.8, 0], 36]]} adf={1} /></Stage>],
        [1, (d) => <Stage sky={DAY} overlay={<Tag text={'ANTENNA\nCUT-OUT'} top={6} size={70} bg="#ff6b5a" color="#fff" />}><Flying d={d} keys={[[0, [2.3, 2.2, 1.3], [1.45, 0.8, 0.05], 34], [1, [2.0, 1.9, 1.0], [1.45, 0.8, 0.05], 32]]} adf={1} adfCrack={clamp01(fr() / (d * 0.6))} /></Stage>],
      ]}
    />
  ),
  // That's why every opening in a plane's skin is shaped to spread the stress. Because one sharp corner once tore a whole jet apart.
  s16: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => <Stage sky="#e9e2d2" lights={<Lights amb={0.9} dir={[2, 6, 4]} />}><Cam keys={[[0, [-1.1, 1.85, 0.4], [-2, 1.75, -1.6], 36], [1, [-1.5, 1.8, -0.3], [-2, 1.75, -1.6], 30]]} d={d} /><Cabin /><Passenger eyes="happy" mouth="smile" look={[-0.6, 0.05]} /></Stage>],
        [1.2, (d) => <Stage sky={DUSK} lights={<Lights amb={0.7} warm="#ffc58a" dir={[-6, 4, 5]} />}><Flying d={d} keys={[[0, [6, 3.2, 8.5], [0.6, 0.4, 0], 42], [1, [10, 4.5, 8], [0.8, -0.3, 0], 38]]} adf={0.6} /></Stage>],
      ]}
    />
  ),
};
