// Toon "bean" character in the 3D-shorts style (v11–v14): big round head with flat drawn face,
// capsule body, thin stick limbs with ball hands and small shoes. Faces +Z.
// Height ≈ 2.9 units (feet at y=0). Seated: pose="sit" puts the hips at y=0 (place root on the seat).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { M, INK, rnd } from './toon';

export type Eyes = 'dot' | 'wide' | 'closed' | 'happy' | 'angry' | 'worried' | 'side';
export type Mouth = 'smile' | 'o' | 'flat' | 'grin' | 'frown' | 'open' | 'teeth' | 'smirk';
export type Hat = 'none' | 'hair' | 'hairBlack' | 'helmet' | 'pilot' | 'hardhat' | 'cowboy';
export type Pose = 'stand' | 'walk' | 'sit' | 'run';

export type CharProps = {
  position?: [number, number, number];
  rot?: number; // yaw
  scale?: number;
  skin?: string;
  shirt?: string;
  pants?: string;
  coat?: boolean; // long white lab coat
  hat?: Hat;
  glasses?: boolean;
  moustache?: boolean;
  eyes?: Eyes;
  mouth?: Mouth;
  look?: [number, number]; // head yaw, pitch
  pose?: Pose;
  arms?: [ArmPose, ArmPose]; // [left, right] (character's own left = +x)
  sweat?: boolean;
  blush?: boolean;
  seed?: number;
  speed?: number; // walk cycle speed
  shake?: number; // tremble amount
  hold?: React.ReactNode; // object in right hand
};
// [shoulder forward (x), shoulder out (z), elbow bend]
export type ArmPose = 'down' | 'up' | 'wave' | 'hips' | 'forward' | 'head' | 'hold' | 'point' | 'cheer' | 'pull' | 'shrug' | 'cup' | [number, number, number];
const ARM: Record<string, [number, number, number]> = {
  down: [0.05, 0.12, 0.15],
  up: [-0.2, 2.7, 0.2],
  wave: [-0.1, 2.4, 0.9],
  hips: [0.0, 0.9, 1.9],
  forward: [-1.35, 0.15, 0.2],
  head: [-0.9, 2.2, 2.3],
  hold: [-0.7, 0.25, 1.2],
  point: [-1.5, 0.35, 0.05],
  cheer: [-0.3, 2.3, 0.6],
  pull: [-1.2, 0.5, 0.6],
  shrug: [-0.3, 1.2, 1.9],
  cup: [-0.5, 0.25, 1.9],
};

const R = 0.56; // head radius
const HEAD_Y = 2.33;

// place a flat feature on the head sphere surface at (x, y) in head-local coords
const OnHead: React.FC<{ x: number; y: number; z?: number; rz?: number; children: React.ReactNode }> = ({ x, y, z = 0.004, rz = 0, children }) => (
  <group rotation={[-Math.asin(y / R), Math.asin(x / Math.sqrt(Math.max(1e-6, R * R - y * y))), 0]}>
    <group position={[0, 0, Math.sqrt(R * R) + z]} rotation={[0, 0, rz]}>
      {children}
    </group>
  </group>
);
const Flat: React.FC<{ c?: string; children: React.ReactElement; z?: number }> = ({ c = INK, children, z = 0 }) => (
  <mesh position={[0, 0, z]}>
    {children}
    <meshBasicMaterial color={c} side={THREE.DoubleSide} />
  </mesh>
);

const Eye: React.FC<{ kind: Eyes; side: 1 | -1; blink: number }> = ({ kind, side, blink }) => {
  const sy = 1 - blink * 0.92;
  if (kind === 'closed' || blink > 0.95)
    return (
      <Flat>
        <planeGeometry args={[0.13, 0.025]} />
      </Flat>
    );
  if (kind === 'happy')
    return (
      <group rotation={[0, 0, Math.PI]}>
        <Flat>
          <ringGeometry args={[0.05, 0.075, 20, 1, 0, Math.PI]} />
        </Flat>
      </group>
    );
  if (kind === 'wide')
    return (
      <group scale={[1, sy, 1]}>
        <Flat c={INK}>
          <circleGeometry args={[0.13, 28]} />
        </Flat>
        <Flat c="#ffffff" z={0.002}>
          <circleGeometry args={[0.11, 28]} />
        </Flat>
        <group position={[0.012 * side, -0.005, 0.004]}>
          <Flat>
            <circleGeometry args={[0.045, 20]} />
          </Flat>
        </group>
      </group>
    );
  const off = kind === 'side' ? 0.03 : 0;
  return (
    <group scale={[1, sy, 1]} position={[off, 0, 0]}>
      <Flat>
        <circleGeometry args={[0.062, 22]} />
      </Flat>
      <group scale={[0.82, 1.18, 1]} position={[0, 0, -0.0005]}>
        <Flat>
          <circleGeometry args={[0.062, 22]} />
        </Flat>
      </group>
      <group position={[0.018, 0.025, 0.002]}>
        <Flat c="#ffffff">
          <circleGeometry args={[0.018, 12]} />
        </Flat>
      </group>
    </group>
  );
};

const Mouth: React.FC<{ kind: Mouth; talk: number }> = ({ kind, talk }) => {
  switch (kind) {
    case 'smile':
      return (
        <group rotation={[0, 0, Math.PI]}>
          <Flat>
            <ringGeometry args={[0.085, 0.11, 24, 1, 0.25, Math.PI - 0.5]} />
          </Flat>
        </group>
      );
    case 'smirk':
      return (
        <group rotation={[0, 0, Math.PI + 0.25]}>
          <Flat>
            <ringGeometry args={[0.07, 0.092, 24, 1, 0.3, Math.PI - 1.2]} />
          </Flat>
        </group>
      );
    case 'frown':
      return (
        <group position={[0, -0.08, 0]}>
          <Flat>
            <ringGeometry args={[0.07, 0.092, 24, 1, 0.4, Math.PI - 0.8]} />
          </Flat>
        </group>
      );
    case 'flat':
      return (
        <Flat>
          <planeGeometry args={[0.16, 0.026]} />
        </Flat>
      );
    case 'o':
      return (
        <group scale={[0.8, 1 + talk * 0.2, 1]}>
          <Flat>
            <circleGeometry args={[0.065, 20]} />
          </Flat>
        </group>
      );
    case 'open':
      return (
        <group scale={[1, 0.7 + talk * 0.5, 1]}>
          <Flat>
            <circleGeometry args={[0.1, 24, Math.PI, Math.PI]} />
          </Flat>
          <group position={[0, -0.05, 0.002]}>
            <Flat c="#e0556b">
              <circleGeometry args={[0.045, 16, Math.PI, Math.PI]} />
            </Flat>
          </group>
        </group>
      );
    case 'teeth':
      return (
        <group>
          <Flat>
            <planeGeometry args={[0.24, 0.12]} />
          </Flat>
          <Flat c="#ffffff" z={0.002}>
            <planeGeometry args={[0.21, 0.09]} />
          </Flat>
          {[-0.07, -0.023, 0.023, 0.07].map((x) => (
            <group key={x} position={[x, 0, 0.004]}>
              <Flat>
                <planeGeometry args={[0.012, 0.09]} />
              </Flat>
            </group>
          ))}
        </group>
      );
    case 'grin':
    default:
      return (
        <group>
          <Flat>
            <circleGeometry args={[0.13, 28, Math.PI, Math.PI]} />
          </Flat>
          <group position={[0, -0.012, 0.002]}>
            <Flat c="#ffffff">
              <circleGeometry args={[0.11, 28, Math.PI, Math.PI]} />
            </Flat>
          </group>
        </group>
      );
  }
};

// two-segment limb hanging along -Y from its origin
const Limb: React.FC<{ a: [number, number, number]; bend: number; l1: number; l2: number; r: number; c: string; end?: React.ReactNode; bendAxis?: 'x' | '-x' }> = ({
  a,
  bend,
  l1,
  l2,
  r,
  c,
  end,
  bendAxis = '-x',
}) => (
  <group rotation={a}>
    <M c={c} o={0.012} position={[0, -l1 / 2, 0]}>
      <cylinderGeometry args={[r, r, l1, 10]} />
    </M>
    <M c={c} o={0.012} position={[0, -l1, 0]}>
      <sphereGeometry args={[r, 10, 8]} />
    </M>
    <group position={[0, -l1, 0]} rotation={[bendAxis === 'x' ? bend : -bend, 0, 0]}>
      <M c={c} o={0.012} position={[0, -l2 / 2, 0]}>
        <cylinderGeometry args={[r, r * 0.95, l2, 10]} />
      </M>
      <group position={[0, -l2, 0]}>{end}</group>
    </group>
  </group>
);

export const Char: React.FC<CharProps> = ({
  position = [0, 0, 0],
  rot = 0,
  scale = 1,
  skin = '#f6f1e7',
  shirt = '#e8a33c',
  pants = '#2c2c3a',
  coat,
  hat = 'none',
  glasses,
  moustache,
  eyes = 'dot',
  mouth = 'smile',
  look = [0, 0],
  pose = 'stand',
  arms = ['down', 'down'],
  sweat,
  blush,
  seed = 1,
  speed = 1,
  shake = 0,
  hold,
}) => {
  const f = useCurrentFrame();
  // blink every ~2.5–4 s
  const period = 80 + Math.floor(rnd(seed) * 40);
  const ph = (f + Math.floor(rnd(seed + 3) * period)) % period;
  const blink = ph < 3 ? [0.6, 1, 0.6][ph] : 0;
  const breath = Math.sin(f / 22 + seed) * 0.015;
  const tr = shake ? Math.sin(f * 2.7) * shake : 0;
  const walking = pose === 'walk' || pose === 'run';
  const cyc = (f / 30) * Math.PI * 2 * (pose === 'run' ? 1.9 : 1.15) * speed;
  const bob = walking ? Math.abs(Math.sin(cyc)) * (pose === 'run' ? 0.12 : 0.05) : 0;
  const sit = pose === 'sit';
  const hipY = sit ? 0 : 0.95;
  const legSwing = walking ? Math.sin(cyc) * (pose === 'run' ? 0.8 : 0.45) : 0;
  const leg = (s: 1 | -1): [[number, number, number], number] => {
    if (sit) return [[-Math.PI / 2 + 0.05, 0, s * 0.04], Math.PI / 2 - 0.05];
    const sw = legSwing * s;
    return [[sw, 0, s * 0.03], walking ? Math.max(0, -Math.sin(cyc * 1 + (s > 0 ? 0 : Math.PI))) * 0.9 : 0.02];
  };
  const armA = (p: ArmPose, s: 1 | -1): [[number, number, number], number] => {
    const v = typeof p === 'string' ? ARM[p] : p;
    let fx = v[0];
    if (walking && p === 'down') fx = -legSwing * s * 0.9;
    const wave = p === 'wave' ? Math.sin(f / 4) * 0.35 : 0;
    return [[fx, 0, s * (v[1] + wave)], v[2]];
  };
  const shoe = (
    <M c="#3a2a22" o={0.014} position={[0, -0.02, 0.06]} scale={[1, 0.6, 1.5]}>
      <sphereGeometry args={[0.085, 12, 10]} />
    </M>
  );
  const hand = (
    <M c={skin} o={0.012}>
      <sphereGeometry args={[0.075, 12, 10]} />
    </M>
  );
  const bodyC = coat ? '#f4f4f2' : shirt;
  return (
    <group position={[position[0] + tr, position[1] + bob, position[2]]} rotation={[0, rot, 0]} scale={scale}>
      {/* legs */}
      {([1, -1] as const).map((s) => {
        const [a, k] = leg(s);
        return (
          <group key={s} position={[s * 0.16, hipY, 0]}>
            <Limb a={a} bend={k} l1={0.47} l2={0.47} r={0.045} c={pants} end={shoe} bendAxis="x" />
          </group>
        );
      })}
      {/* body: bean */}
      <group position={[0, hipY + 0.42, 0]} scale={[1, 1 + breath, 0.82]}>
        <M c={bodyC} o={0.025}>
          <capsuleGeometry args={[0.37, 0.36, 8, 20]} />
        </M>
        {coat && (
          <>
            <M c={shirt} o={0} position={[0, 0.12, 0.345]} scale={[1, 1, 0.3]}>
              <boxGeometry args={[0.16, 0.45, 0.06]} />
            </M>
            <M c="#d9d9d4" o={0} position={[0.17, -0.1, 0.355]}>
              <boxGeometry args={[0.13, 0.1, 0.02]} />
            </M>
          </>
        )}
        {!coat && (
          <M c={shirt} o={0} position={[0, -0.12, 0.33]} scale={[1, 0.6, 0.25]}>
            <sphereGeometry args={[0.19, 14, 10]} />
          </M>
        )}
      </group>
      {/* arms */}
      {([1, -1] as const).map((s) => {
        const [a, k] = armA(arms[s > 0 ? 0 : 1], s);
        return (
          <group key={s} position={[s * 0.33, hipY + 0.78, 0]}>
            <Limb a={a} bend={k} l1={0.4} l2={0.38} r={0.04} c={coat ? '#f4f4f2' : shirt} end={<>{hand}{s < 0 && hold}</>} />
          </group>
        );
      })}
      {/* head */}
      <group position={[0, hipY + 1.38 + breath * 2, 0]} rotation={[look[1], look[0], 0]}>
        <M c={skin} o={0.03} soft>
          <sphereGeometry args={[R, 36, 28]} />
        </M>
        {/* face */}
        <OnHead x={-0.17} y={0.04}>
          <Eye kind={eyes} side={-1} blink={blink} />
        </OnHead>
        <OnHead x={0.17} y={0.04}>
          <Eye kind={eyes} side={1} blink={blink} />
        </OnHead>
        {(eyes === 'angry' || eyes === 'worried') &&
          ([1, -1] as const).map((s) => (
            <OnHead key={s} x={s * 0.17} y={0.2} rz={s * (eyes === 'angry' ? -0.4 : 0.35)}>
              <Flat>
                <planeGeometry args={[0.17, 0.035]} />
              </Flat>
            </OnHead>
          ))}
        {eyes !== 'angry' && eyes !== 'worried' &&
          ([1, -1] as const).map((s) => (
            <OnHead key={s} x={s * 0.17} y={eyes === 'wide' ? 0.22 : 0.17} rz={s * -0.08}>
              <Flat>
                <planeGeometry args={[0.13, 0.026]} />
              </Flat>
            </OnHead>
          ))}
        <OnHead x={0} y={-0.2}>
          <Mouth kind={mouth} talk={Math.abs(Math.sin(f / 3))} />
        </OnHead>
        {moustache && (
          <OnHead x={0} y={-0.1}>
            <group scale={[1.6, 0.55, 1]}>
              <Flat c="#3b2a20">
                <circleGeometry args={[0.09, 20]} />
              </Flat>
            </group>
          </OnHead>
        )}
        {blush &&
          ([1, -1] as const).map((s) => (
            <OnHead key={s} x={s * 0.3} y={-0.1}>
              <Flat c="#f2a0a0">
                <circleGeometry args={[0.06, 16]} />
              </Flat>
            </OnHead>
          ))}
        {glasses &&
          ([1, -1] as const).map((s) => (
            <OnHead key={s} x={s * 0.17} y={0.04} z={0.03}>
              <Flat>
                <ringGeometry args={[0.1, 0.122, 24]} />
              </Flat>
            </OnHead>
          ))}
        {sweat && (
          <OnHead x={0.42} y={0.25} z={0.06}>
            <group scale={[0.75, 1, 1]}>
              <Flat c="#5fb4f0">
                <circleGeometry args={[0.07, 16]} />
              </Flat>
              <group position={[0, 0.06, 0]} rotation={[0, 0, Math.PI / 4]}>
                <Flat c="#5fb4f0">
                  <planeGeometry args={[0.1, 0.1]} />
                </Flat>
              </group>
            </group>
          </OnHead>
        )}
        <HatMesh hat={hat} />
      </group>
    </group>
  );
};

const HatMesh: React.FC<{ hat: Hat }> = ({ hat }) => {
  if (hat === 'none') return null;
  if (hat === 'hair' || hat === 'hairBlack') {
    const c = hat === 'hair' ? '#a5582c' : '#22222a';
    return (
      <group>
        <M c={c} o={0.02} position={[0, 0.06, -0.02]} scale={[1.04, 0.92, 1.04]}>
          <sphereGeometry args={[R, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
        </M>
        <M c={c} o={0.02} position={[0.14, 0.42, 0.33]} rotation={[0.9, 0, -0.5]} scale={[1.3, 0.5, 0.7]}>
          <sphereGeometry args={[0.13, 12, 10]} />
        </M>
      </group>
    );
  }
  if (hat === 'helmet' || hat === 'hardhat') {
    const c = hat === 'helmet' ? '#5d6b3a' : '#f2c230';
    return (
      <group position={[0, 0.12, 0]}>
        <M c={c} o={0.025}>
          <sphereGeometry args={[R * 1.06, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </M>
        <M c={c} o={0.02} position={[0, 0, hat === 'hardhat' ? 0.12 : 0]}>
          <cylinderGeometry args={[R * 1.2, R * 1.2, 0.04, 30]} />
        </M>
      </group>
    );
  }
  if (hat === 'pilot')
    return (
      <group position={[0, 0.38, 0]}>
        <M c="#1f2a48" o={0.025}>
          <cylinderGeometry args={[0.5, 0.44, 0.24, 28]} />
        </M>
        <M c="#141a2c" o={0.02} position={[0, -0.1, 0.32]} rotation={[0.25, 0, 0]} scale={[1, 0.25, 0.7]}>
          <sphereGeometry args={[0.33, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </M>
        <M c="#e8c447" o={0} position={[0, 0.02, 0.45]}>
          <sphereGeometry args={[0.06, 10, 8]} />
        </M>
      </group>
    );
  return (
    <group position={[0, 0.38, 0]}>
      <M c="#d8b97a" o={0.025}>
        <cylinderGeometry args={[0.36, 0.42, 0.32, 24]} />
      </M>
      <M c="#d8b97a" o={0.02} position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.03, 30]} />
      </M>
    </group>
  );
};
