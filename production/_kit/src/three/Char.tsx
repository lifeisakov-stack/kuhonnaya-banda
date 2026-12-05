// Character v2 in the refs' style (v11–v14): big white head with drawn face (googly / half-lid eyes, thin brows),
// egg-shaped body with clothing details, thin navy arms with white ball hands, very long thin legs, tiny white shoes,
// soft contact shadow. Faces +Z. Height ≈ 3.85 (feet at y=0). pose="sit": hips at y=0 (place root on the seat).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { M, INK, rnd } from './toon';

export type Eyes = 'dot' | 'wide' | 'closed' | 'happy' | 'angry' | 'worried' | 'side' | 'bored' | 'tiny';
export type Mouth = 'smile' | 'o' | 'flat' | 'grin' | 'frown' | 'open' | 'teeth' | 'smirk' | 'wavy';
export type Hat = 'none' | 'hair' | 'hairBlack' | 'helmet' | 'pilot' | 'hardhat' | 'cowboy' | 'spiky';
export type Pose = 'stand' | 'walk' | 'sit' | 'run';
export type Outfit = 'hoodie' | 'uniform' | 'suit' | 'coat' | 'plain' | 'pilot';

export type CharProps = {
  position?: [number, number, number];
  rot?: number; // yaw
  scale?: number;
  skin?: string;
  shirt?: string;
  pants?: string;
  coat?: boolean; // long white lab coat (= outfit 'coat')
  outfit?: Outfit;
  hat?: Hat;
  glasses?: boolean;
  moustache?: boolean;
  eyes?: Eyes;
  mouth?: Mouth;
  look?: [number, number]; // head yaw, pitch
  gaze?: [number, number]; // pupil offset -1..1
  pose?: Pose;
  arms?: [ArmPose, ArmPose]; // [left, right] (character's own left = +x)
  sweat?: boolean;
  blush?: boolean;
  seed?: number;
  speed?: number; // walk cycle speed
  shake?: number; // tremble amount
  hold?: React.ReactNode; // object in right hand
  talk?: boolean;
  noShadow?: boolean;
  legW?: number; // leg radius (thin dark legs by default; soldiers ~0.066)
};
// [shoulder forward (x), shoulder out (z), elbow bend]
export type ArmPose = 'down' | 'up' | 'wave' | 'hips' | 'forward' | 'head' | 'hold' | 'point' | 'cheer' | 'pull' | 'shrug' | 'cup' | [number, number, number];
const ARM: Record<string, [number, number, number]> = {
  down: [0.05, 0.22, 0.25],
  up: [-0.2, 2.7, 0.2],
  wave: [-0.1, 2.4, 0.9],
  hips: [0.1, 1.0, 2.1],
  forward: [-1.35, 0.2, 0.3],
  head: [-0.9, 2.2, 2.3],
  hold: [-0.8, 0.3, 1.3],
  point: [-1.5, 0.35, 0.05],
  cheer: [-0.3, 2.3, 0.6],
  pull: [-1.2, 0.5, 0.6],
  shrug: [-0.3, 1.3, 2.0],
  cup: [-0.55, 0.3, 2.0],
};

const R = 0.6; // head radius
const LEG = 1.5; // hip height standing
const HEADC = '#eef0f9';

// egg body profile (r, y), centred
const BODY = new THREE.LatheGeometry(
  [
    [0.0, -0.64], [0.22, -0.625], [0.38, -0.57], [0.46, -0.44], [0.49, -0.24], [0.485, -0.02], [0.46, 0.18], [0.41, 0.36], [0.33, 0.5], [0.21, 0.6], [0.0, 0.64],
  ].map(([x, y]) => new THREE.Vector2(x, y)),
  36,
);
const HEAD = new THREE.SphereGeometry(R, 40, 30);
const SHADOW_TEX = (() => {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(18,14,60,0.95)');
  grd.addColorStop(0.5, 'rgba(18,14,60,0.55)');
  grd.addColorStop(1, 'rgba(25,20,70,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
})();

// place a flat feature on the head sphere surface at (x, y) in head-local coords
const OnHead: React.FC<{ x: number; y: number; z?: number; rz?: number; children: React.ReactNode }> = ({ x, y, z = 0.004, rz = 0, children }) => (
  <group rotation={[-Math.asin(y / R), Math.asin(x / Math.sqrt(Math.max(1e-6, R * R - y * y))), 0]}>
    <group position={[0, 0, R + z]} rotation={[0, 0, rz]}>
      {children}
    </group>
  </group>
);
// flat feature on the body front (egg) at height y (body-local), x offset
const OnBody: React.FC<{ x?: number; y: number; children: React.ReactNode }> = ({ x = 0, y, children }) => {
  // approximate radius of the profile at y
  const r = 0.49 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.05) / 0.66, 2)));
  const a = Math.asin(Math.max(-0.9, Math.min(0.9, x / Math.max(r, 0.01))));
  return (
    <group rotation={[0, a, 0]}>
      <group position={[0, y, r + 0.006]}>{children}</group>
    </group>
  );
};
const Flat: React.FC<{ c?: string; children: React.ReactElement; z?: number }> = ({ c = INK, children, z = 0 }) => (
  <mesh position={[0, 0, z]}>
    {children}
    <meshBasicMaterial color={c} side={THREE.DoubleSide} />
  </mesh>
);
const Ring: React.FC<{ r: number; w: number; c?: string; a0?: number; a1?: number }> = ({ r, w, c = INK, a0 = 0, a1 = Math.PI * 2 }) => (
  <Flat c={c}>
    <ringGeometry args={[r - w, r, 32, 1, a0, a1]} />
  </Flat>
);

const Eye: React.FC<{ kind: Eyes; side: 1 | -1; blink: number; gaze: [number, number]; skin: string }> = ({ kind, side, blink, gaze, skin }) => {
  const sy = 1 - blink * 0.92;
  if (kind === 'closed' || blink > 0.95)
    return (
      <group rotation={[0, 0, Math.PI]}>
        <Ring r={0.085} w={0.022} a0={0.3} a1={Math.PI - 0.6} />
      </group>
    );
  if (kind === 'happy')
    return (
      <group position={[0, -0.02, 0]}>
        <Ring r={0.08} w={0.024} a0={0.25} a1={Math.PI - 0.5} />
      </group>
    );
  if (kind === 'tiny')
    return (
      <group scale={[1, sy, 1]}>
        <Flat>
          <circleGeometry args={[0.045, 20]} />
        </Flat>
      </group>
    );
  const big = kind === 'wide' ? 1.25 : 1;
  const r = 0.135 * big;
  const pg: [number, number] = kind === 'side' ? [0.6 * side * 0 + 0.6, 0] : gaze;
  const pr = (kind === 'wide' ? 0.05 : 0.064) * big;
  const lid = kind === 'bored' ? 0.5 : kind === 'angry' ? 0.38 : kind === 'worried' ? 0.25 : 0;
  return (
    <group scale={[1, sy, 1]}>
      <Flat c="#ffffff">
        <circleGeometry args={[r, 32]} />
      </Flat>
      <group position={[pg[0] * (r - pr) * 0.75, pg[1] * (r - pr) * 0.75 - (lid ? 0.02 : 0), 0.002]}>
        <Flat>
          <circleGeometry args={[pr, 20]} />
        </Flat>
      </group>
      {lid > 0 && (
        // eyelid: skin-coloured cap over the top of the eye with an ink lash line
        <group position={[0, 0, 0.004]} rotation={[0, 0, kind === 'angry' ? side * -0.35 : kind === 'worried' ? side * 0.3 : 0]}>
          <group position={[0, r * (1 - 2 * lid), 0]}>
            <mesh position={[0, r, 0]}>
              <planeGeometry args={[r * 2.3, r * 2]} />
              <meshBasicMaterial color={skin} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 0.001]}>
              <planeGeometry args={[r * 2.05, 0.022]} />
              <meshBasicMaterial color={INK} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      )}
      <group position={[0, 0, 0.006]}>
        <Ring r={r + 0.02} w={0.04} />
      </group>
    </group>
  );
};

const MouthM: React.FC<{ kind: Mouth; talk: number }> = ({ kind, talk }) => {
  switch (kind) {
    case 'smile':
      return (
        <group position={[0, 0.07, 0]}>
          <Ring r={0.1} w={0.02} a0={Math.PI + 0.55} a1={Math.PI - 1.1} />
        </group>
      );
    case 'smirk':
      return (
        <group position={[0.02, 0.06, 0]} rotation={[0, 0, 0.3]}>
          <Ring r={0.08} w={0.02} a0={Math.PI + 0.7} a1={Math.PI - 1.6} />
        </group>
      );
    case 'frown':
      return (
        <group position={[0, -0.08, 0]}>
          <Ring r={0.08} w={0.02} a0={0.5} a1={Math.PI - 1.0} />
        </group>
      );
    case 'flat':
      return (
        <Flat>
          <planeGeometry args={[0.12, 0.02]} />
        </Flat>
      );
    case 'wavy':
      return (
        <group>
          {[-1, 0, 1].map((k) => (
            <group key={k} position={[k * 0.045, 0, 0]} rotation={[0, 0, k % 2 ? Math.PI : 0]}>
              <Ring r={0.025} w={0.016} a0={0} a1={Math.PI} />
            </group>
          ))}
        </group>
      );
    case 'o':
      return (
        <group scale={[0.75, 1 + talk * 0.25, 1]}>
          <Flat>
            <circleGeometry args={[0.06, 20]} />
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
            <planeGeometry args={[0.26, 0.13]} />
          </Flat>
          <Flat c="#ffffff" z={0.002}>
            <planeGeometry args={[0.23, 0.1]} />
          </Flat>
          {[-0.075, -0.025, 0.025, 0.075].map((x) => (
            <group key={x} position={[x, 0, 0.004]}>
              <Flat>
                <planeGeometry args={[0.01, 0.1]} />
              </Flat>
            </group>
          ))}
          <group position={[0, 0, 0.004]}>
            <Flat>
              <planeGeometry args={[0.23, 0.01]} />
            </Flat>
          </group>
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
              <circleGeometry args={[0.108, 28, Math.PI, Math.PI]} />
            </Flat>
          </group>
        </group>
      );
  }
};

// two-segment limb hanging along -Y from its origin
const Limb: React.FC<{ a: [number, number, number]; bend: number; l1: number; l2: number; r: number; c: string; end?: React.ReactNode; bendAxis?: 'x' | '-x'; o?: number }> = ({
  a,
  bend,
  l1,
  l2,
  r,
  c,
  end,
  bendAxis = '-x',
  o = 0.012,
}) => (
  <group rotation={a}>
    <M shadow c={c} o={o} position={[0, -l1 / 2, 0]}>
      <cylinderGeometry args={[r, r, l1, 10]} />
    </M>
    <M shadow c={c} o={o} position={[0, -l1, 0]}>
      <sphereGeometry args={[r, 10, 8]} />
    </M>
    <group position={[0, -l1, 0]} rotation={[bendAxis === 'x' ? bend : -bend, 0, 0]}>
      <M shadow c={c} o={o} position={[0, -l2 / 2, 0]}>
        <cylinderGeometry args={[r, r * 0.95, l2, 10]} />
      </M>
      <group position={[0, -l2, 0]}>{end}</group>
    </group>
  </group>
);

const Details: React.FC<{ outfit: Outfit; shirt: string }> = ({ outfit, shirt }) => {
  const line = new THREE.Color(shirt).multiplyScalar(0.45).getStyle();
  if (outfit === 'hoodie')
    return (
      <>
        {/* kangaroo pocket */}
        <OnBody y={-0.2}>
          <mesh>
            <planeGeometry args={[0.46, 0.24]} />
            <meshBasicMaterial color={line} transparent opacity={0.55} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <planeGeometry args={[0.43, 0.21]} />
            <meshLambertMaterial color={new THREE.Color(shirt).multiplyScalar(0.92)} side={THREE.DoubleSide} />
          </mesh>
        </OnBody>
        {/* collar roll */}
        <M shadow c={new THREE.Color(shirt).multiplyScalar(0.95).getStyle()} o={0.03} position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.09, 12, 28]} />
        </M>
      </>
    );
  if (outfit === 'uniform' || outfit === 'pilot')
    return (
      <>
        {[0.25, 0.08, -0.09, -0.26].map((y) => (
          <OnBody key={y} y={y}>
            <mesh>
              <circleGeometry args={[0.028, 14]} />
              <meshBasicMaterial color={outfit === 'pilot' ? '#e8c447' : line} side={THREE.DoubleSide} />
            </mesh>
          </OnBody>
        ))}
        {[-1, 1].map((s) => (
          <OnBody key={s} x={s * 0.2} y={0.2}>
            <mesh>
              <planeGeometry args={[0.16, 0.12]} />
              <meshBasicMaterial color={line} transparent opacity={0.5} side={THREE.DoubleSide} />
            </mesh>
          </OnBody>
        ))}

      </>
    );
  if (outfit === 'suit')
    return (
      <>
        <OnBody y={0.3}>
          <mesh rotation={[0, 0, Math.PI]}>
            <circleGeometry args={[0.2, 3]} />
            <meshBasicMaterial color="#f4f4f2" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.05, 0.002]}>
            <planeGeometry args={[0.05, 0.22]} />
            <meshBasicMaterial color="#b03030" side={THREE.DoubleSide} />
          </mesh>
        </OnBody>
        {[0.0, -0.18].map((y) => (
          <OnBody key={y} y={y}>
            <mesh>
              <circleGeometry args={[0.025, 12]} />
              <meshBasicMaterial color={INK} side={THREE.DoubleSide} />
            </mesh>
          </OnBody>
        ))}
      </>
    );
  if (outfit === 'coat')
    return (
      <>
        <OnBody y={0.15}>
          <mesh>
            <planeGeometry args={[0.012, 0.95]} />
            <meshBasicMaterial color="#9a9aa6" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.27, -0.002]} rotation={[0, 0, Math.PI]}>
            <circleGeometry args={[0.18, 3]} />
            <meshBasicMaterial color={shirt} side={THREE.DoubleSide} />
          </mesh>
        </OnBody>
        <OnBody x={0.22} y={0.18}>
          <mesh>
            <planeGeometry args={[0.13, 0.1]} />
            <meshBasicMaterial color="#c9c9d0" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.02, 0.06, 0.002]}>
            <planeGeometry args={[0.015, 0.1]} />
            <meshBasicMaterial color="#2b5fb8" side={THREE.DoubleSide} />
          </mesh>
        </OnBody>
      </>
    );
  return null;
};

export const Char: React.FC<CharProps> = ({
  position = [0, 0, 0],
  rot = 0,
  scale = 1,
  skin = HEADC,
  shirt = '#e8a33c',
  pants = '#262a40',
  coat,
  outfit,
  hat = 'none',
  glasses,
  moustache,
  eyes = 'dot',
  mouth = 'smile',
  look = [0, 0],
  gaze = [0, 0],
  pose = 'stand',
  arms = ['down', 'down'],
  sweat,
  blush,
  seed = 1,
  speed = 1,
  shake = 0,
  hold,
  talk,
  noShadow,
  legW,
}) => {
  const f = useCurrentFrame();
  const fit: Outfit = outfit ?? (coat ? 'coat' : 'hoodie');
  // blink every ~2.5–4 s
  const period = 80 + Math.floor(rnd(seed) * 40);
  const ph = (f + Math.floor(rnd(seed + 3) * period)) % period;
  const blink = ph < 4 ? [0.5, 1, 1, 0.5][ph] : 0;
  const breath = Math.sin(f / 22 + seed) * 0.018;
  const idle = Math.sin(f / 37 + seed * 2) * 0.03; // subtle sway like the refs (characters never freeze)
  const tr = shake ? Math.sin(f * 2.7) * shake : 0;
  const walking = pose === 'walk' || pose === 'run';
  const cyc = (f / 30) * Math.PI * 2 * (pose === 'run' ? 1.9 : 1.1) * speed;
  const bob = walking ? Math.abs(Math.sin(cyc)) * (pose === 'run' ? 0.14 : 0.06) : 0;
  const sit = pose === 'sit';
  const hipY = sit ? 0 : LEG;
  const legSwing = walking ? Math.sin(cyc) * (pose === 'run' ? 0.8 : 0.42) : 0;
  const leg = (s: 1 | -1): [[number, number, number], number] => {
    if (sit) return [[-Math.PI / 2 + 0.08, 0, s * 0.05], Math.PI / 2 - 0.08];
    const sw = legSwing * s;
    return [[sw, 0, s * 0.025], walking ? Math.max(0, -Math.sin(cyc + (s > 0 ? 0 : Math.PI))) * 0.9 : 0.0];
  };
  const armA = (p: ArmPose, s: 1 | -1): [[number, number, number], number] => {
    const v = typeof p === 'string' ? ARM[p] : p;
    let fx = v[0];
    if (walking && p === 'down') fx = -legSwing * s * 0.9;
    const wave = p === 'wave' ? Math.sin(f / 4) * 0.35 : 0;
    const sway = p === 'down' && !walking ? Math.sin(f / 29 + s + seed) * 0.04 : 0;
    return [[fx + sway, 0, s * (v[1] + wave)], v[2]];
  };
  const shoe = (
    <M shadow c="#ffffff" o={0.016} position={[0, -0.03, 0.05]} scale={[0.9, 0.55, 1.35]}>
      <sphereGeometry args={[0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </M>
  );
  const hand = (
    <M shadow c="#ffffff" o={0.016}>
      <sphereGeometry args={[0.08, 14, 10]} />
    </M>
  );
  const bodyC = fit === 'coat' ? '#f4f4f2' : shirt;
  const bodyY = hipY + 0.6;
  const headY = bodyY + 0.74 + R * 0.8;
  const talkAmt = talk ? Math.abs(Math.sin(f / 2.6)) : Math.abs(Math.sin(f / 3));
  return (
    <group position={[position[0] + tr, position[1] + bob, position[2]]} rotation={[0, rot, 0]} scale={scale}>
      {/* contact shadow */}
      {!noShadow && !sit && SHADOW_TEX && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012 - bob, 0.05]} scale={1 - bob}>
          <planeGeometry args={[1.3, 0.8]} />
          <meshBasicMaterial map={SHADOW_TEX} transparent depthWrite={false} />
        </mesh>
      )}
      <group rotation={[0, 0, idle * 0.3]}>
        {/* legs */}
        {([1, -1] as const).map((s) => {
          const [a, k] = leg(s);
          return (
            <group key={s} position={[s * 0.17, hipY + (sit ? 0.05 : 0.05), 0]}>
              <Limb a={a} bend={k} l1={sit ? 0.6 : LEG / 2} l2={sit ? 0.75 : LEG / 2} r={legW ?? (fit === 'uniform' ? 0.066 : 0.04)} c={pants} end={shoe} bendAxis="x" o={0.028} />
            </group>
          );
        })}
        {/* body: egg with details */}
        <group position={[0, bodyY, 0]} scale={[0.86, 1.08 + breath, 0.8]}>
          <M shadow c={bodyC} o={0.05} geo={BODY} />
          <Details outfit={fit} shirt={fit === 'coat' ? shirt : bodyC} />
        </group>
        {/* arms: thin navy with white hands */}
        {([1, -1] as const).map((s) => {
          const [a, k] = armA(arms[s > 0 ? 0 : 1], s);
          return (
            <group key={s} position={[s * 0.36, bodyY + 0.3, 0]}>
              <Limb a={a} bend={k} l1={0.48} l2={0.46} r={0.045} c={INK} o={0} end={<>{hand}{s < 0 && hold}</>} />
            </group>
          );
        })}
        {/* neck */}
        <M shadow c={INK} o={0} position={[0, bodyY + 0.68, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.2, 8]} />
        </M>
        {/* head */}
        <group position={[0, headY + breath * 2, 0]} rotation={[look[1], look[0] + idle * 0.5, 0]}>
          <M shadow c={skin} o={0.052} geo={HEAD} emissive="#ffffff" ei={0.28} />
          {/* face */}
          {([1, -1] as const).map((s) => (
            <OnHead key={`e${s}`} x={s * 0.18} y={0.08}>
              <Eye kind={eyes} side={s} blink={blink} gaze={gaze} skin={skin} />
            </OnHead>
          ))}
          {/* brows: thin arcs (brown) unless angry/worried tilt */}
          {([1, -1] as const).map((s) => (
            <OnHead key={`b${s}`} x={s * 0.19} y={eyes === 'wide' ? 0.33 : 0.29} rz={eyes === 'angry' ? s * 0.45 : eyes === 'worried' ? s * -0.4 : s * -0.05}>
              <group position={[0, -0.09, 0]}>
                <Ring r={0.12} w={0.026} c={hat === 'hairBlack' || hat === 'spiky' ? '#2a2026' : '#6a3a1e'} a0={Math.PI / 2 - 0.55} a1={1.1} />
              </group>
            </OnHead>
          ))}
          <OnHead x={0} y={-0.22}>
            <MouthM kind={mouth} talk={talkAmt} />
          </OnHead>
          {moustache && (
            <OnHead x={0} y={-0.12}>
              <group scale={[1.7, 0.5, 1]}>
                <Flat c="#2e2018">
                  <circleGeometry args={[0.09, 20]} />
                </Flat>
              </group>
            </OnHead>
          )}
          {blush &&
            ([1, -1] as const).map((s) => (
              <OnHead key={s} x={s * 0.33} y={-0.1}>
                <Flat c="#f2a7b4">
                  <circleGeometry args={[0.06, 16]} />
                </Flat>
              </OnHead>
            ))}
          {glasses &&
            ([1, -1] as const).map((s) => (
              <OnHead key={s} x={s * 0.2} y={0.06} z={0.03}>
                <Ring r={0.15} w={0.025} />
              </OnHead>
            ))}
          {sweat && (
            <OnHead x={0.44} y={0.25} z={0.06}>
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
    </group>
  );
};

const HatMesh: React.FC<{ hat: Hat }> = ({ hat }) => {
  if (hat === 'none') return null;
  if (hat === 'hair' || hat === 'hairBlack' || hat === 'spiky') {
    const c = hat === 'hair' ? '#a8592d' : '#2a2430';
    return (
      <group>
        {/* cap of hair with a side fringe */}
        <M shadow c={c} o={0.02} position={[0, 0.05, -0.03]} scale={[1.05, 0.95, 1.05]}>
          <sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.37]} />
        </M>
        <M shadow c={c} o={0.018} position={[-0.12, 0.38, 0.38]} rotation={[0.85, 0, 0.4]} scale={[1.5, 0.45, 0.6]}>
          <sphereGeometry args={[0.16, 14, 10]} />
        </M>
        {hat === 'spiky' &&
          [-0.3, -0.1, 0.1, 0.3].map((x, i) => (
            <M shadow key={i} c={c} o={0.016} position={[x, 0.58 - Math.abs(x) * 0.3, 0.05]} rotation={[0, 0, -x * 1.2]}>
              <coneGeometry args={[0.09, 0.22, 8]} />
            </M>
          ))}
      </group>
    );
  }
  if (hat === 'helmet' || hat === 'hardhat') {
    const c = hat === 'helmet' ? '#5d6b3a' : '#f2c230';
    return (
      <group position={[0, 0.16, -0.02]}>
        <M shadow c={c} o={0.05}>
          <sphereGeometry args={[R * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </M>
        <M shadow c={c} o={0.018} position={[0, 0, hat === 'hardhat' ? 0.12 : 0]}>
          <cylinderGeometry args={[R * (hat === 'hardhat' ? 1.2 : 1.1), R * 1.1, 0.05, 32]} />
        </M>
      </group>
    );
  }
  if (hat === 'pilot')
    return (
      <group position={[0, 0.42, 0]}>
        <M shadow c="#1f2a48" o={0.022}>
          <cylinderGeometry args={[0.55, 0.47, 0.26, 30]} />
        </M>
        <M shadow c="#141a2c" o={0.018} position={[0, -0.11, 0.35]} rotation={[0.25, 0, 0]} scale={[1, 0.25, 0.7]}>
          <sphereGeometry args={[0.36, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </M>
        <M shadow c="#e8c447" o={0} position={[0, 0.02, 0.5]}>
          <sphereGeometry args={[0.065, 10, 8]} />
        </M>
      </group>
    );
  return (
    <group position={[0, 0.42, 0]}>
      <M shadow c="#d8b97a" o={0.022}>
        <cylinderGeometry args={[0.38, 0.45, 0.34, 24]} />
      </M>
      <M shadow c="#d8b97a" o={0.018} position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.03, 30]} />
      </M>
    </group>
  );
};
