// Detailed environments v2 (refs v11–v14 look): textured, cluttered, lived-in sets + particle effects.
// Scale: character height ≈ 3.85 units (Char v2).
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { M, INK, rnd, clamp01, easeOut } from './toon';
import { tex, canvasTex } from './tex';

// ---------------------------------------------------------------- sky
// fluffy cumulus: flat-ish bottom, lambert shading gives volume
export const Cumulus: React.FC<{ position: [number, number, number]; s?: number; seed?: number; c?: string }> = ({ position, s = 1, seed = 1, c = '#ffffff' }) => (
  <group position={position} scale={[s, s * 0.8, s]}>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = (i / 9) * Math.PI * 2;
      const r = 0.7 + rnd(seed + i) * 0.7;
      return (
        <M key={i} c={c} o={0} shadow={false} position={[Math.cos(a) * 1.3 * (0.6 + rnd(seed * 2 + i)), r * 0.35 + (i % 3) * 0.25, Math.sin(a) * 0.8]}>
          <sphereGeometry args={[r, 16, 12]} />
        </M>
      );
    })}
    <M c={c} o={0} shadow={false} position={[0, 0.9, 0]}>
      <sphereGeometry args={[1.25, 18, 14]} />
    </M>
  </group>
);
export const Sky: React.FC<{ y?: number; drift?: number; n?: number; spread?: number; seed?: number; c?: string; far?: number }> = ({ y = -6, drift = 0.08, n = 22, spread = 90, seed = 3, c, far = 50 }) => {
  const f = useCurrentFrame();
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((rnd(seed + i) * spread - f * drift * (0.6 + rnd(i) * 0.8) + spread * 10) % spread) - spread / 2;
        // clouds only below the flight level or far behind it: the camera must never fly into one
        const high = i % 5 === 0;
        return <Cumulus key={i} position={[x * (high ? 1.6 : 1), high ? 5 + rnd(i + 40) * 6 : y + rnd(i + 40) * 3, high ? -45 - rnd(i + 9) * 20 : -8 - rnd(i + 9) * far]} s={(1.6 + rnd(i + 5) * 2.4) * (high ? 2 : 1)} seed={i + seed} c={c} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- particles / fx
// burst of debris chunks thrown from a point, gravity + spin (t: frames since burst)
export const Burst: React.FC<{ at: [number, number, number]; t: number; n?: number; c?: string[]; speed?: number; size?: number; up?: number; seed?: number; grav?: number }> = ({
  at,
  t,
  n = 16,
  c = ['#d8d4cc', '#9aa0aa', '#f2f0ea'],
  speed = 0.12,
  size = 0.18,
  up = 0.6,
  seed = 1,
  grav = 0.004,
}) => {
  if (t < 0) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(seed + i) * Math.PI * 2;
        const e = (rnd(seed + i * 3) - 0.2) * up;
        const v = speed * (0.5 + rnd(seed + i * 7));
        const x = Math.cos(a) * v * t, z = Math.sin(a) * v * t, y = e * v * t * 1.5 - grav * t * t;
        const sc = size * (0.5 + rnd(seed + i * 11));
        return (
          <M key={i} c={c[i % c.length]} o={0.012} position={[x, y, z]} rotation={[t * 0.2 * rnd(i), t * 0.15, t * 0.1 * rnd(i + 2)]} scale={[sc, sc * 0.3, sc * 0.8]}>
            <boxGeometry args={[1, 1, 1]} />
          </M>
        );
      })}
    </group>
  );
};
// expanding smoke / dust puffs
export const Puffs: React.FC<{ at: [number, number, number]; t: number; n?: number; c?: string; s?: number; seed?: number; rise?: number }> = ({ at, t, n = 8, c = '#e9e4da', s = 1, seed = 2, rise = 0.02 }) => {
  if (t < 0) return null;
  const life = clamp01(t / 40);
  return (
    <group position={at}>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(seed + i) * Math.PI * 2;
        const r = (0.4 + easeOut(life) * 1.6) * s;
        return (
          <mesh key={i} position={[Math.cos(a) * r * 0.8, t * rise + rnd(i) * 0.4, Math.sin(a) * r * 0.5]}>
            <sphereGeometry args={[(0.35 + rnd(seed + i * 5) * 0.4) * s * (0.6 + life), 12, 10]} />
            <meshLambertMaterial color={c} transparent opacity={0.85 * (1 - life)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
// floating dust motes in a light beam (ambient life)
export const Motes: React.FC<{ box: [number, number, number]; center?: [number, number, number]; n?: number }> = ({ box, center = [0, 2, 0], n = 40 }) => {
  const f = useCurrentFrame();
  return (
    <group position={center}>
      {Array.from({ length: n }).map((_, i) => (
        <mesh key={i} position={[(rnd(i) - 0.5) * box[0] + Math.sin(f / 40 + i) * 0.2, (((rnd(i + 3) * box[1] + f * 0.004 * (1 + rnd(i))) % box[1]) - box[1] / 2), (rnd(i + 7) - 0.5) * box[2]]}>
          <sphereGeometry args={[0.018 + rnd(i + 9) * 0.02, 6, 5]} />
          <meshBasicMaterial color="#fff6dc" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
};
// sparks
export const Sparks: React.FC<{ at: [number, number, number]; t: number; n?: number; seed?: number }> = ({ at, t, n = 18, seed = 5 }) => {
  if (t < 0 || t > 24) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(seed + i) * Math.PI * 2, e = rnd(seed + i * 2) * 1.2;
        const v = 0.09 + rnd(i) * 0.1;
        const p: [number, number, number] = [Math.cos(a) * v * t, e * v * t - 0.003 * t * t, Math.sin(a) * v * t];
        return (
          <mesh key={i} position={p} rotation={[0, -a, Math.atan2(e, 1)]}>
            <boxGeometry args={[0.18, 0.025, 0.025]} />
            <meshBasicMaterial color={i % 3 ? '#ffd23f' : '#fff3b0'} transparent opacity={1 - t / 24} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- crack line (zigzag) growing, on a plane facing +Z
const ZIG: [number, number][] = [[0, 0], [0.16, -0.1], [0.22, -0.32], [0.44, -0.4], [0.55, -0.66], [0.8, -0.74], [0.9, -1.02], [1.15, -1.12]];
export const Crack: React.FC<{ n: number; at: [number, number, number]; s?: number; rot?: [number, number, number]; w?: number; branch?: boolean }> = ({ n, at, s = 1, rot = [0, 0, 0], w = 0.04, branch = true }) => {
  if (n <= 0) return null;
  const segs = (pts: [number, number][], m: number, k0: number) => {
    const k = Math.max(1, Math.ceil(m * (pts.length - 1)));
    return pts.slice(0, k).map(([x1, y1], i) => {
      const [x2, y2] = pts[i + 1];
      const L = Math.hypot(x2 - x1, y2 - y1);
      return (
        <mesh key={k0 + i} position={[(x1 + x2) / 2, (y1 + y2) / 2, 0.001]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1)]}>
          <planeGeometry args={[L + w / s, (w / s) * (1.4 - i * 0.12)]} />
          <meshBasicMaterial color="#10101a" side={THREE.DoubleSide} />
        </mesh>
      );
    });
  };
  const br: [number, number][] = [[0.44, -0.4], [0.62, -0.3], [0.78, -0.36]];
  return (
    <group position={at} rotation={rot} scale={s}>
      {segs(ZIG, n, 0)}
      {branch && n > 0.5 && segs(br, (n - 0.5) * 2, 50)}
    </group>
  );
};

// ---------------------------------------------------------------- jet airliner v2 (Comet-like, nose +X). length ≈ 15, radius 1
const WX = Array.from({ length: 14 }, (_, i) => -4.2 + i * 0.62);
export const JetV2: React.FC<{
  position?: [number, number, number];
  rot?: [number, number, number];
  scale?: number;
  peel?: number; // roof panel tearing off 0..1
  breathe?: number;
  adfMark?: number; // red ring around the ADF cut-out
  adfCrack?: number;
  noWings?: boolean;
  burst?: number; // frames since mid-air break (debris)
}> = ({ position = [0, 0, 0], rot = [0, 0, 0], scale = 1, peel = 0, breathe = 0, adfMark = 0, adfCrack = 0, noWings, burst = -1 }) => {
  const f = useCurrentFrame();
  const skin = tex('panel', [10, 2], '#f2f0eb');
  const belly = tex('panel', [10, 2], '#c3c7cf');
  const r = 1;
  const pulse = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <group position={position} rotation={rot} scale={scale}>
      <group scale={[1, 1 + breathe, 1 + breathe]}>
        {/* fuselage: white top, silver belly */}
        <M c="#ffffff" o={0.045} rotation={[0, 0, Math.PI / 2]} map={skin}>
          <cylinderGeometry args={[r, r, 11, 48, 1, false]} />
        </M>
        <M c="#ffffff" o={0} rotation={[Math.PI, 0, Math.PI / 2]} position={[0, -0.002, 0]} scale={[1.002, 1, 1.002]} map={belly}>
          <cylinderGeometry args={[r, r, 11, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
        </M>
        {/* nose */}
        <M c="#f2f0eb" o={0.045} position={[5.5, 0, 0]} scale={[2.2, 1, 1]}>
          <sphereGeometry args={[r, 40, 30, 0, Math.PI * 2, 0, Math.PI]} />
        </M>
        {/* cockpit windows */}
        {[1, -1].map((s) => (
          <group key={s} position={[6.65, 0.42, s * 0.42]} rotation={[0, s * -0.6, -0.5]}>
            <RoundedBox args={[0.42, 0.2, 0.05]} radius={0.05} smoothness={2}>
              <meshBasicMaterial color="#1c2a48" />
            </RoundedBox>
          </group>
        ))}
        {/* tail cone */}
        <M c="#f2f0eb" o={0.045} position={[-7.3, 0.18, 0]} rotation={[0, 0, Math.PI / 2 + 0.07]} map={skin}>
          <cylinderGeometry args={[r, 0.22, 3.6, 40]} />
        </M>
        {/* cheat line + window band */}
        {[1, -1].map((s) => (
          <group key={s}>
            <M c="#1e4f9e" o={0} position={[0.4, 0.02, s * 0.985]} scale={[1, 1, 0.05]}>
              <boxGeometry args={[12.6, 0.22, 0.05]} />
            </M>
            <M c="#1e4f9e" o={0} position={[0.4, -0.2, s * 0.965]} scale={[1, 1, 0.05]}>
              <boxGeometry args={[12.6, 0.06, 0.05]} />
            </M>
            {WX.map((x) => (
              <group key={x} position={[x, 0.36, s * 0.955]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
                <RoundedBox args={[0.36, 0.3, 0.06]} radius={0.08} smoothness={3}>
                  <meshBasicMaterial color="#cfd4dc" />
                </RoundedBox>
                <RoundedBox args={[0.28, 0.22, 0.07]} radius={0.06} smoothness={3} position={[0, 0, 0.005]}>
                  <meshBasicMaterial color="#1c2a48" />
                </RoundedBox>
                <mesh position={[-0.05, 0.04, 0.045]} rotation={[0, 0, 0.6]}>
                  <planeGeometry args={[0.03, 0.16]} />
                  <meshBasicMaterial color="#6f86b3" />
                </mesh>
              </group>
            ))}
            {/* door outline */}
            <mesh position={[4.3, 0.05, s * 0.99]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
              <ringGeometry args={[0.36, 0.38, 4, 1, Math.PI / 4]} />
              <meshBasicMaterial color="#8a8f9a" />
            </mesh>
          </group>
        ))}
        {/* ADF cut-outs on the roof (square windows for the navigation antenna) */}
        {[1.7, 0.7].map((x, i) => (
          <group key={x} position={[x, r + 0.002, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
              <planeGeometry args={[0.46, 0.46]} />
              <meshBasicMaterial color="#a9adb6" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
              <planeGeometry args={[0.36, 0.36]} />
              <meshBasicMaterial color="#26385a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.06, 0.01, -0.06]}>
              <planeGeometry args={[0.14, 0.14]} />
              <meshBasicMaterial color="#4c6390" />
            </mesh>
            {i === 0 && adfCrack > 0 && <Crack n={adfCrack} at={[0.18, 0.012, 0.18]} rot={[-Math.PI / 2, 0, -0.7]} s={0.55} w={0.02} branch={false} />}
            {adfMark > 0 && i === 0 && (
              <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]} position={[0, 0.03, 0]}>
                <ringGeometry args={[0.36 + pulse * 0.1, 0.46 + pulse * 0.12, 4]} />
                <meshBasicMaterial color="#ff3b30" transparent opacity={adfMark} />
              </mesh>
            )}
          </group>
        ))}
        {/* tearing roof panel + hole */}
        {peel > 0 && (
          <>
            <group position={[1.2 + peel * 2.5, r + 0.05 + peel * peel * 5, peel * 0.8]} rotation={[peel * 3, peel * 5, peel * 2]}>
              <M c="#f2f0eb" o={0.025} map={skin}>
                <boxGeometry args={[1.9, 0.06, 1.3]} />
              </M>
            </group>
            <mesh position={[1.2, r + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9 * Math.min(1, peel * 4), 1.3 * Math.min(1, peel * 4)]} />
              <meshBasicMaterial color="#0f0f16" />
            </mesh>
            <Burst at={[1.2, r + 0.1, 0]} t={peel * 40} n={14} speed={0.1} up={1.4} size={0.16} />
          </>
        )}
        {burst >= 0 && (
          <>
            <Burst at={[1.2, 0.6, 0]} t={burst} n={26} speed={0.16} up={1.2} size={0.28} seed={9} grav={0.003} />
            <Puffs at={[1.2, 0.6, 0]} t={burst} n={9} s={1.4} c="#f0ece4" />
          </>
        )}
      </group>
      {!noWings && (
        <>
          {[1, -1].map((s) => (
            <group key={s} position={[0.9, -0.45, s * 0.7]} rotation={[0, s * 0.45, 0]}>
              <M c="#dcdde2" o={0.035} position={[-0.7, 0, s * 3.6]} map={tex('panel', [3, 1], '#dcdde2')}>
                <boxGeometry args={[2.3, 0.16, 7.2]} />
              </M>
              {/* engine inlets in the wing root (Comet) */}
              {[0.75, 1.55].map((z) => (
                <group key={z} position={[0.5, 0.0, s * z]}>
                  <M c="#dcdde2" o={0.02} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.55]}>
                    <cylinderGeometry args={[0.26, 0.28, 0.5, 20]} />
                  </M>
                  <mesh position={[0.26, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.55, 1, 1]}>
                    <circleGeometry args={[0.21, 20]} />
                    <meshBasicMaterial color="#202634" />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
          {/* fin with blue tip, tailplanes */}
          <M c="#f2f0eb" o={0.035} position={[-7.9, 1.35, 0]} rotation={[0, 0, 0.6]} map={skin}>
            <boxGeometry args={[1.6, 2.3, 0.12]} />
          </M>
          <M c="#1e4f9e" o={0} position={[-8.55, 2.35, 0]} rotation={[0, 0, 0.6]}>
            <boxGeometry args={[1.0, 0.45, 0.13]} />
          </M>
          {[1, -1].map((s) => (
            <M key={s} c="#dcdde2" o={0.03} position={[-8.1, 0.45, s * 1.3]} rotation={[0, s * 0.35, 0]}>
              <boxGeometry args={[1.0, 0.08, 2.4]} />
            </M>
          ))}
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- 1950s airliner cabin (aisle along X at z≈1.2, window wall at z=-2.1)
export const SeatV2: React.FC<{ position: [number, number, number]; c?: string; rot?: number }> = ({ position, c = '#2e4a8a', rot = 0 }) => {
  const fab = tex('fabric', [1, 1], c);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <RoundedBox args={[1.25, 0.3, 1.2]} radius={0.1} position={[0, 1.0, 0]} castShadow receiveShadow>
        <meshLambertMaterial color="#ffffff" map={fab} />
      </RoundedBox>
      <RoundedBox args={[0.3, 1.9, 1.2]} radius={0.12} position={[-0.6, 1.95, 0]} rotation={[0, 0, -0.12]} castShadow receiveShadow>
        <meshLambertMaterial color="#ffffff" map={fab} />
      </RoundedBox>
      {/* white antimacassar */}
      <RoundedBox args={[0.08, 0.45, 0.85]} radius={0.03} position={[-0.43, 2.6, 0]} rotation={[0, 0, -0.12]}>
        <meshLambertMaterial color="#f6f2e8" />
      </RoundedBox>
      {/* armrests */}
      {[0.6, -0.6].map((z) => (
        <M key={z} c="#6b4a2e" o={0.012} position={[0.05, 1.32, z]}>
          <boxGeometry args={[1.0, 0.1, 0.12]} />
        </M>
      ))}
      <M c="#4a4d56" o={0.01} position={[0, 0.42, 0]}>
        <boxGeometry args={[0.7, 0.84, 0.1]} />
      </M>
    </group>
  );
};

// seated passenger seen in rows (simple, varied)
const PAX = ['#c84b3c', '#3c7f6a', '#7a5ca8', '#d99a2b', '#4a78b8', '#8a8a8a'];
const Pax: React.FC<{ position: [number, number, number]; i: number; children?: React.ReactNode }> = ({ position, i }) => {
  const f = useCurrentFrame();
  const hair = ['#a8592d', '#2a2430', '#d8b25a', '#6a4a3a'][i % 4];
  return (
    <group position={position} rotation={[0, Math.sin(f / 50 + i) * 0.05, 0]}>
      <M c={PAX[i % PAX.length]} o={0.03} position={[0, 1.65, 0]} scale={[0.82, 1, 0.75]}>
        <capsuleGeometry args={[0.42, 0.45, 8, 18]} />
      </M>
      <M c="#eef0f9" o={0.035} position={[0.05, 2.75, 0]} emissive="#ffffff" ei={0.25}>
        <sphereGeometry args={[0.55, 28, 20]} />
      </M>
      <M c={hair} o={0.025} position={[0.0, 2.85, 0]} scale={[1.04, 0.95, 1.04]}>
        <sphereGeometry args={[0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      </M>
    </group>
  );
};

export const CabinV2: React.FC<{ rows?: number; pax?: boolean; breathe?: number; roofOpen?: number; skyCol?: string; sun?: boolean }> = ({ rows = 6, pax = true, breathe = 0, roofOpen = 0, skyCol = '#9fd3ff' }) => {
  const f = useCurrentFrame();
  const wall = tex('plastic', [6, 2], '#efe7d6');
  const carpet = tex('carpet', [12, 3], '#7a2f34');
  const L = rows * 2.4 + 6;
  return (
    <group scale={[1, 1 + breathe, 1 + breathe]}>
      {/* floor + carpet runner */}
      <M c="#ffffff" o={0} position={[0, -0.03, 0]} map={tex('plastic', [8, 2], '#8d8577')}>
        <boxGeometry args={[L, 0.06, 6]} />
      </M>
      <M c="#ffffff" o={0} position={[0, 0.01, 1.2]} map={carpet}>
        <boxGeometry args={[L, 0.02, 1.3]} />
      </M>
      {/* window wall (both sides) with lower wainscot */}
      {[-2.4, 3.9].map((z, k) => (
        <group key={z}>
          <M c="#ffffff" o={0} position={[0, 2.6, z]} map={wall}>
            <boxGeometry args={[L, 5.2, 0.12]} />
          </M>
          <M c="#5b6b8f" o={0} position={[0, 0.7, z + (k ? -0.07 : 0.07)]}>
            <boxGeometry args={[L, 1.4, 0.04]} />
          </M>
        </group>
      ))}
      {/* curved ceiling */}
      <mesh position={[0, 4.6, 0.75]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}>
        <cylinderGeometry args={[3.3, 3.3, L, 32, 1, true, Math.PI * 0.5, Math.PI]} />
        <meshLambertMaterial color="#f4efe4" map={tex('plastic', [8, 3], '#f4efe4')} side={THREE.BackSide} />
      </mesh>
      {/* luggage racks with rail + bags */}
      {[[-1.85, 1], [3.35, -1]].map(([z, s]) => (
        <group key={z} position={[0, 4.35, z]}>
          <M c="#d9cfbc" o={0.02} shadow={false}>
            <boxGeometry args={[L, 0.08, 1.0]} />
          </M>
          <M c="#b9a27a" o={0.01} shadow={false} position={[0, 0.12, s * 0.48]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, L, 8]} />
          </M>
          {Array.from({ length: rows }).map((_, i) => (
            <M key={i} c={['#7a4a2a', '#2f4a6e', '#8a2f2f'][i % 3]} o={0.02} shadow={false} position={[-L / 2 + 3 + i * 2.4 + rnd(i) * 0.6, 0.3, 0]}>
              <boxGeometry args={[0.9, 0.42, 0.6]} />
            </M>
          ))}
        </group>
      ))}
      {/* reading lamps */}
      {Array.from({ length: rows }).map((_, i) => (
        <M key={i} c="#fff3c4" o={0} emissive="#fff0b8" ei={0.9} position={[-L / 2 + 3.4 + i * 2.4, 4.22, -1.3]}>
          <cylinderGeometry args={[0.12, 0.14, 0.06, 14]} />
        </M>
      ))}
      {/* windows: rounded rectangles, sky + clouds sliding, curtains */}
      {Array.from({ length: rows }).map((_, i) => {
        const x = -L / 2 + 3.9 + i * 2.4;
        return (
          <group key={i} position={[x, 2.9, -2.33]}>
            <RoundedBox args={[1.05, 0.95, 0.06]} radius={0.24} smoothness={4}>
              <meshLambertMaterial color="#d8cfbc" />
            </RoundedBox>
            <RoundedBox args={[0.82, 0.72, 0.07]} radius={0.18} smoothness={4} position={[0, 0, 0.01]}>
              <meshBasicMaterial color={skyCol} />
            </RoundedBox>
            {[0, 1].map((k) => (
              <mesh key={k} position={[(((f * 0.012 + i * 0.37 + k * 0.5) % 1) - 0.5) * 0.8, -0.15 + k * 0.2, 0.06]} scale={[1, 0.45, 1]}>
                <circleGeometry args={[0.12, 16]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            ))}
            {[1, -1].map((s) => (
              <M key={s} c="#c9a64a" o={0.012} position={[s * 0.62, 0, 0.08]} scale={[1, 1, 0.4]}>
                <boxGeometry args={[0.2, 1.2, 0.1]} />
              </M>
            ))}
          </group>
        );
      })}
      {/* seats + passengers (window side row and far row) */}
      {Array.from({ length: rows }).map((_, i) => {
        const x = -L / 2 + 3.6 + i * 2.4;
        return (
          <group key={i}>
            <SeatV2 position={[x, 0, -1.25]} />
            <SeatV2 position={[x, 0, 2.75]} c="#26407a" />
            {pax && (i === 0 || i === 5) && <Pax position={[x + 0.15, 0, -1.25]} i={i} />}
            {pax && i % 3 !== 2 && <Pax position={[x + 0.15, 0, 2.75]} i={i + 3} />}
          </group>
        );
      })}
      {/* roof tearing open: panel flies off, sky + debris */}
      {roofOpen > 0 && (
        <>
          <mesh position={[0, 7.2, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[5, 4]} />
            <meshBasicMaterial color={skyCol} side={THREE.DoubleSide} />
          </mesh>
          <group position={[roofOpen * 2, 7.6 + roofOpen * 6, 0.6 + roofOpen * 2]} rotation={[roofOpen * 1.6, roofOpen * 1.2, roofOpen * 0.8]}>
            <M c="#f4efe4" o={0.03}>
              <boxGeometry args={[4.6, 0.14, 3.6]} />
            </M>
          </group>
          <Burst at={[0, 7.0, 0.6]} t={roofOpen * 50} n={22} c={['#f4efe4', '#d9cfbc', '#c9a64a']} speed={0.12} up={1.5} size={0.3} grav={0.001} />
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- hangar (big, cluttered)
export const HangarV2: React.FC<{ w?: number; d?: number; h?: number; lit?: boolean }> = ({ w = 60, d = 40, h = 18 }) => {
  const floor = tex('concrete', [10, 7], '#a8a49b');
  const wallT = tex('corrugated', [14, 3], '#7f93a6');
  return (
    <group>
      <M c="#ffffff" o={0} rotation={[-Math.PI / 2, 0, 0]} map={floor}>
        <planeGeometry args={[w, d * 2]} />
      </M>
      {/* yellow safety lines */}
      {[-6, 6].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]}>
          <planeGeometry args={[w, 0.25]} />
          <meshBasicMaterial color="#e9c13a" />
        </mesh>
      ))}
      {/* back + side walls */}
      <M c="#ffffff" o={0} position={[0, h / 2, -d / 2]} map={wallT}>
        <boxGeometry args={[w, h, 0.4]} />
      </M>
      {[-w / 2, w / 2].map((x) => (
        <M key={x} c="#ffffff" o={0} position={[x, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} map={wallT}>
          <boxGeometry args={[d * 2, h, 0.4]} />
        </M>
      ))}
      {/* columns + roof trusses */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = -w / 2 + 4 + i * ((w - 8) / 8);
        return (
          <group key={i}>
            <M c="#4f5d6e" o={0.03} position={[x, h / 2, -d / 2 + 0.6]}>
              <boxGeometry args={[0.6, h, 0.6]} />
            </M>
            <M c="#4f5d6e" o={0.02} position={[x, h - 0.4, 0]} >
              <boxGeometry args={[0.35, 0.6, d * 2]} />
            </M>
            {Array.from({ length: 6 }).map((_, k) => (
              <M key={k} c="#5c6a7b" o={0.012} position={[x, h - 1.6, -d / 2 + 3 + k * 6]} rotation={[k % 2 ? 0.6 : -0.6, 0, 0]}>
                <boxGeometry args={[0.18, 3.2, 0.18]} />
              </M>
            ))}
          </group>
        );
      })}
      {/* hanging lamps */}
      {Array.from({ length: 5 }).map((_, i) =>
        [-8, 2].map((z) => (
          <group key={`${i}${z}`} position={[-w / 2 + 8 + i * ((w - 16) / 4), h - 4, z]}>
            <mesh position={[0, 1.6, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 3.2, 6]} />
              <meshBasicMaterial color="#2a2a30" />
            </mesh>
            <M c="#3a4656" o={0.02}>
              <coneGeometry args={[0.9, 0.6, 18, 1, true]} />
            </M>
            <M c="#fff6d0" o={0} emissive="#fff3b0" ei={1.2} position={[0, -0.22, 0]}>
              <sphereGeometry args={[0.32, 14, 10]} />
            </M>
          </group>
        )),
      )}
      {/* big windows high on the back wall (light) */}
      {Array.from({ length: 6 }).map((_, i) => (
        <M key={i} c="#cfe6ff" o={0.02} basic position={[-w / 2 + 7 + i * ((w - 14) / 5), h - 4.5, -d / 2 + 0.25]}>
          <boxGeometry args={[5, 2.2, 0.1]} />
        </M>
      ))}
      {/* clutter: drums, crates, toolbox, ladder */}
      {[[-16, -12], [-14.8, -12.6], [17, -11], [18.2, -12]].map(([x, z], i) => (
        <M key={i} c={i % 2 ? '#2f6f8f' : '#c0392b'} o={0.03} position={[x, 0.75, z]}>
          <cylinderGeometry args={[0.55, 0.55, 1.5, 18]} />
        </M>
      ))}
      {[[-12, -14, 1.6], [13, -14, 1.3], [14.4, -13.4, 1.0]].map(([x, z, s], i) => (
        <M key={i} c="#ffffff" o={0.03} position={[x, s / 2, z]} map={tex('planks', [1, 1], '#a8834e')}>
          <boxGeometry args={[s, s, s]} />
        </M>
      ))}
      <M c="#c0392b" o={0.03} position={[-9, 0.45, -10]}>
        <boxGeometry args={[1.6, 0.9, 0.8]} />
      </M>
    </group>
  );
};

// ---------------------------------------------------------------- the water tank test rig (Farnborough-style), fuselage inside
export const TankV2: React.FC<{ breathe?: number; burst?: number; bubbles?: number; level?: number; lift?: number }> = ({ breathe = 0, burst = -1, bubbles = 0, level = 1, lift = 0 }) => {
  const f = useCurrentFrame();
  const water = tex('water', [3, 1]);
  const steel = tex('panel', [6, 1], '#7c8a99');
  const L = 20, Wd = 6.4, Hh = 6.2;
  return (
    <group>
      {/* fuselage in the tank, wings through the walls */}
      <group position={[0, 3.1 + lift, 0]}>
        {lift > 0.05 &&
          [-5, 5].map((x) => (
            <mesh key={x} position={[x, 9, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 16, 6]} />
              <meshBasicMaterial color="#2a2a30" />
            </mesh>
          ))}
        <JetV2 scale={1} breathe={breathe} noWings rot={[0, 0, 0]} />
        {[1, -1].map((s) => (
          <M key={s} c="#dcdde2" o={0.035} position={[0.6, -0.45, s * 4.8]} map={tex('panel', [3, 1], '#dcdde2')}>
            <boxGeometry args={[2.3, 0.16, 5.6]} />
          </M>
        ))}
        {burst >= 0 && (
          <>
            <Crack n={clamp01(burst / 10)} at={[1.4, 0.4, 1.01]} s={1.1} w={0.05} />
            <Burst at={[1.6, 0.0, 1.1]} t={burst} n={18} c={['#cfe8f7', '#ffffff']} speed={0.06} up={2} size={0.12} grav={-0.001} />
          </>
        )}
      </group>
      {/* tank walls: steel frame + translucent water */}
      <mesh position={[0, (Hh * level) / 2, 0]}>
        <boxGeometry args={[L, Hh * level, Wd]} />
        <meshLambertMaterial color="#5fb3e0" transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh position={[0, Hh * level + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[L, Wd]} />
        <meshLambertMaterial color="#ffffff" map={water} transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <mesh position={[0, Hh / 2, 0]} material={undefined}>
        <boxGeometry args={[L, Hh, Wd]} />
        <meshBasicMaterial color={INK} wireframe />
      </mesh>
      {/* back wall (solid steel) + frame posts */}
      <M c="#ffffff" o={0} position={[0, Hh / 2, -Wd / 2 - 0.1]} map={steel}>
        <boxGeometry args={[L + 0.4, Hh + 0.2, 0.2]} />
      </M>
      {Array.from({ length: 6 }).map((_, i) =>
        [Wd / 2, -Wd / 2].map((z) => (
          <M key={`${i}${z}`} c="#3f4c5c" o={0.025} position={[-L / 2 + i * (L / 5), Hh / 2, z]}>
            <boxGeometry args={[0.28, Hh + 0.3, 0.28]} />
          </M>
        )),
      )}
      {/* top rail + catwalk */}
      {[Wd / 2, -Wd / 2].map((z) => (
        <M key={z} c="#3f4c5c" o={0.02} position={[0, Hh + 0.15, z]}>
          <boxGeometry args={[L + 0.3, 0.25, 0.3]} />
        </M>
      ))}
      <group position={[0, Hh + 0.3, Wd / 2 + 1.0]}>
        <M c="#ffffff" o={0.02} map={tex('panel', [8, 1], '#8b97a5')}>
          <boxGeometry args={[L, 0.12, 1.8]} />
        </M>
        {[0.9, 1.7].map((y) => (
          <M key={y} c="#e9c13a" o={0.012} position={[0, y, 0.85]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, L, 8]} />
          </M>
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <M key={i} c="#e9c13a" o={0.01} position={[-L / 2 + i * 2, 0.85, 0.85]}>
            <cylinderGeometry args={[0.04, 0.04, 1.7, 8]} />
          </M>
        ))}
      </group>
      {/* pipes + pump with gauge */}
      <M c="#2f3a46" o={0.02} position={[L / 2 + 1.2, 1.2, 1]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.22, 0.22, 2.4, 14]} />
      </M>
      <group position={[L / 2 + 3, 1.3, 1]}>
        <M c="#c0392b" o={0.03}>
          <boxGeometry args={[1.8, 2.6, 1.6]} />
        </M>
        <M c="#f4f4f2" o={0.02} position={[0, 0.5, 0.82]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.05, 28]} />
        </M>
        <mesh position={[0, 0.5, 0.86]} rotation={[0, 0, -Math.sin(f / 6) * 1.2]}>
          <planeGeometry args={[0.05, 0.7]} />
          <meshBasicMaterial color="#c0392b" />
        </mesh>
      </group>
      {/* rising bubbles */}
      {Array.from({ length: Math.round(30 * bubbles) }).map((_, i) => {
        const y = ((f * 0.05 + rnd(i) * Hh) % (Hh - 0.4)) + 0.2;
        return (
          <mesh key={i} position={[-L / 2 + 1 + rnd(i + 2) * (L - 2), y, Wd / 2 - 0.2 - rnd(i + 5) * 0.8]}>
            <sphereGeometry args={[0.06 + rnd(i + 9) * 0.07, 10, 8]} />
            <meshBasicMaterial color="#e8f7ff" transparent opacity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

// in-world flip counter board (replaces HUD counters)
export const CounterBoard: React.FC<{ label: string; value: number; position?: [number, number, number]; rot?: number; s?: number }> = ({ label, value, position = [0, 0, 0], rot = 0, s = 1 }) => {
  const digits = String(value).padStart(4, '0');
  return (
    <group position={position} rotation={[0, rot, 0]} scale={s}>
      <M c="#22262e" o={0.04}>
        <boxGeometry args={[4.4, 2.4, 0.3]} />
      </M>
      <mesh position={[0, 0.78, 0.16]}>
        <planeGeometry args={[4, 0.6]} />
        <meshBasicMaterial map={canvasTex(`lbl_${label}`, 512, 80, (g) => {
          g.fillStyle = '#22262e';
          g.fillRect(0, 0, 512, 80);
          g.fillStyle = '#e9c13a';
          g.font = '900 54px Nunito, sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(label, 256, 42);
        })} />
      </mesh>
      {digits.split('').map((dg, i) => (
        <group key={i} position={[-1.5 + i * 1.0, -0.25, 0.16]}>
          <M c="#f4f1e8" o={0.02}>
            <boxGeometry args={[0.85, 1.25, 0.06]} />
          </M>
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[0.8, 1.2]} />
            <meshBasicMaterial transparent map={canvasTex(`dg_${dg}`, 128, 192, (g) => {
              g.clearRect(0, 0, 128, 192);
              g.fillStyle = '#1b2142';
              g.font = '900 170px Nunito, sans-serif';
              g.textAlign = 'center';
              g.textBaseline = 'middle';
              g.fillText(dg, 64, 104);
            })} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[0.85, 0.025]} />
            <meshBasicMaterial color="#22262e" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- office with a chalkboard that draws force lines live
// draw(g, t) paints the board for progress t 0..1 (re-rendered every frame)
export const Chalkboard: React.FC<{ draw: (g: CanvasRenderingContext2D, W: number, H: number, f: number) => void; position?: [number, number, number]; rot?: number; s?: number }> = ({ draw, position = [0, 0, 0], rot = 0, s = 1 }) => {
  const f = useCurrentFrame();
  const { cv, t } = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 640;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return { cv, t };
  }, []);
  const g = cv.getContext('2d')!;
  g.fillStyle = '#2f4a3c';
  g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${0.02 + rnd(i) * 0.03})`;
    g.beginPath();
    g.ellipse(rnd(i * 2) * 1024, rnd(i * 3) * 640, 40 + rnd(i) * 80, 10 + rnd(i * 5) * 20, rnd(i) * 3, 0, 7);
    g.fill();
  }
  draw(g, 1024, 640, f);
  t.needsUpdate = true;
  return (
    <group position={position} rotation={[0, rot, 0]} scale={s}>
      <M c="#7a5230" o={0.04} map={tex('planks', [1, 1], '#8a5a32')}>
        <boxGeometry args={[6.6, 4.3, 0.18]} />
      </M>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[6.2, 3.9]} />
        <meshLambertMaterial map={t} />
      </mesh>
      <M c="#7a5230" o={0.02} position={[0, -2.2, 0.25]}>
        <boxGeometry args={[6.6, 0.12, 0.4]} />
      </M>
      {[[-1.5, '#ffffff'], [-1.2, '#f2c230'], [1.8, '#ffffff']].map(([x, c], i) => (
        <M key={i} c={c as string} o={0.008} position={[x as number, -2.12, 0.3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
        </M>
      ))}
    </group>
  );
};

// generic room: textured walls/floor, window, door, furniture hooks
export const Room: React.FC<{ wall?: string; floor?: string; w?: number; d?: number; h?: number; window?: boolean; brick?: boolean; children?: React.ReactNode }> = ({
  wall = '#d8cdb8',
  floor = '#a8834e',
  w = 16,
  d = 12,
  h = 7,
  window: win = true,
  brick,
  children,
}) => {
  const wt = brick ? tex('brick', [5, 2.2]) : tex('paint', [4, 2], wall);
  return (
    <group>
      <M c="#ffffff" o={0} rotation={[-Math.PI / 2, 0, 0]} map={tex('planks', [6, 5], floor)}>
        <planeGeometry args={[w, d]} />
      </M>
      <M c="#ffffff" o={0} position={[0, h / 2, -d / 2]} map={wt}>
        <boxGeometry args={[w, h, 0.2]} />
      </M>
      {[-w / 2, w / 2].map((x) => (
        <M key={x} c="#ffffff" o={0} position={[x, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} map={wt}>
          <boxGeometry args={[d, h, 0.2]} />
        </M>
      ))}
      {/* skirting */}
      <M c="#6b4a2e" o={0} position={[0, 0.15, -d / 2 + 0.12]}>
        <boxGeometry args={[w, 0.3, 0.06]} />
      </M>
      {win && (
        <group position={[w / 2 - 4, h * 0.55, -d / 2 + 0.12]}>
          <M c="#f4f1e8" o={0.03}>
            <boxGeometry args={[3.2, 2.6, 0.14]} />
          </M>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[2.9, 2.3]} />
            <meshBasicMaterial color="#8fcaf7" />
          </mesh>
          <M c="#f4f1e8" o={0} position={[0, 0, 0.1]}>
            <boxGeometry args={[0.1, 2.3, 0.06]} />
          </M>
          <M c="#f4f1e8" o={0} position={[0, 0, 0.1]}>
            <boxGeometry args={[2.9, 0.1, 0.06]} />
          </M>
          <mesh position={[0.6, -0.4, 0.09]} scale={[1, 0.45, 1]}>
            <circleGeometry args={[0.35, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      )}
      {children}
    </group>
  );
};

export const Desk: React.FC<{ position?: [number, number, number]; rot?: number }> = ({ position = [0, 0, 0], rot = 0 }) => (
  <group position={position} rotation={[0, rot, 0]}>
    <M c="#ffffff" o={0.03} position={[0, 1.6, 0]} map={tex('planks', [1, 1], '#8a5a32')}>
      <boxGeometry args={[3.6, 0.15, 1.6]} />
    </M>
    {[[-1.6, -0.65], [1.6, -0.65], [-1.6, 0.65], [1.6, 0.65]].map(([x, z], i) => (
      <M key={i} c="#5a3a22" o={0.02} position={[x, 0.8, z]}>
        <boxGeometry args={[0.14, 1.6, 0.14]} />
      </M>
    ))}
    {/* papers, mug, lamp */}
    {[0, 1, 2].map((i) => (
      <M key={i} c="#f6f3ea" o={0.01} position={[-0.6 + i * 0.12, 1.7 + i * 0.01, 0.1 - i * 0.05]} rotation={[0, i * 0.2, 0]}>
        <boxGeometry args={[0.8, 0.01, 1.0]} />
      </M>
    ))}
    <M c="#ffffff" o={0.015} position={[0.8, 1.86, 0.2]}>
      <cylinderGeometry args={[0.14, 0.12, 0.3, 14]} />
    </M>
    <group position={[1.3, 1.68, -0.4]}>
      <M c="#2f6f4f" o={0.02}>
        <cylinderGeometry args={[0.25, 0.3, 0.1, 14]} />
      </M>
      <M c="#2f6f4f" o={0.015} position={[0, 0.5, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.03, 0.03, 1, 6]} />
      </M>
      <M c="#2f6f4f" o={0.02} position={[-0.25, 0.95, 0]} rotation={[0, 0, -0.8]}>
        <coneGeometry args={[0.3, 0.4, 14, 1, true]} />
      </M>
    </group>
  </group>
);

// kitchen counter with tiled backsplash, cabinets, kettle (for everyday-analogy scenes)
export const Kitchen: React.FC<{ w?: number }> = ({ w = 16 }) => (
  <group>
    <M c="#ffffff" o={0} rotation={[-Math.PI / 2, 0, 0]} map={tex('concrete', [6, 4], '#d9c9a8')}>
      <planeGeometry args={[w, 14]} />
    </M>
    <M c="#ffffff" o={0} position={[0, 4, -3]} map={canvasTex('tiles', 256, 256, (g) => {
      g.fillStyle = '#f1ede2';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#b9b2a2';
      g.lineWidth = 4;
      for (let i = 0; i <= 4; i++) {
        g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
        g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
      }
    })}>
      <boxGeometry args={[w, 8, 0.2]} />
    </M>
    {/* lower cabinets + counter */}
    <M c="#5f8f7a" o={0.03} position={[0, 1.15, -2.3]}>
      <boxGeometry args={[w, 2.3, 1.3]} />
    </M>
    {Array.from({ length: 6 }).map((_, i) => (
      <M key={i} c="#ece4d0" o={0.01} position={[-w / 2 + 1.4 + i * 2.6, 1.6, -1.62]}>
        <boxGeometry args={[0.5, 0.08, 0.08]} />
      </M>
    ))}
    <M c="#ffffff" o={0.03} position={[0, 2.38, -2.2]} map={tex('planks', [4, 1], '#c79a62')}>
      <boxGeometry args={[w, 0.16, 1.6]} />
    </M>
    {/* upper cabinets */}
    <M c="#5f8f7a" o={0.03} position={[0, 6.4, -2.6]}>
      <boxGeometry args={[w, 1.8, 0.8]} />
    </M>
    {/* kettle + jar + plant */}
    <M c="#d64a3a" o={0.025} position={[-3, 2.95, -2.3]}>
      <sphereGeometry args={[0.5, 20, 16]} />
    </M>
    <M c="#d9e6f0" o={0.02} position={[3.4, 2.9, -2.4]}>
      <cylinderGeometry args={[0.3, 0.3, 0.9, 16]} />
    </M>
    <M c="#4f8a3c" o={0.025} position={[5, 3.1, -2.4]}>
      <sphereGeometry args={[0.55, 14, 12]} />
    </M>
    <M c="#b3653a" o={0.02} position={[5, 2.7, -2.4]}>
      <cylinderGeometry args={[0.35, 0.28, 0.5, 14]} />
    </M>
  </group>
);

// ---------------------------------------------------------------- hand props
export const CupV2: React.FC = () => (
  <group position={[0, 0.1, 0.12]} scale={1.8}>
    <M c="#ffffff" o={0.014}>
      <cylinderGeometry args={[0.09, 0.07, 0.16, 16]} />
    </M>
    <M c="#ffffff" o={0.012} position={[0, -0.075, 0]}>
      <cylinderGeometry args={[0.16, 0.16, 0.015, 18]} />
    </M>
    <M c="#2b5fb8" o={0} position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.092, 0.092, 0.02, 16]} />
    </M>
    <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.08, 16]} />
      <meshBasicMaterial color="#9b5a2a" />
    </mesh>
  </group>
);

export const Magnifier: React.FC = () => (
  <group position={[0, 0.05, 0.1]} rotation={[0, 0, 0.4]}>
    <M c="#6b4a2e" o={0.012} position={[0, -0.22, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
    </M>
    <M c="#2a2a30" o={0.012} position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.2, 0.035, 8, 24]} />
    </M>
    <mesh position={[0, 0.12, 0]}>
      <circleGeometry args={[0.18, 24]} />
      <meshBasicMaterial color="#cfe8ff" transparent opacity={0.45} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

export const Wrench: React.FC = () => (
  <group position={[0, 0.05, 0.12]} rotation={[0.3, 0, 0.2]}>
    <M c="#9aa0aa" o={0.012}>
      <boxGeometry args={[0.06, 0.6, 0.03]} />
    </M>
    <M c="#9aa0aa" o={0.012} position={[0, 0.33, 0]}>
      <torusGeometry args={[0.07, 0.03, 6, 14, Math.PI * 1.5]} />
    </M>
  </group>
);

// chips bag v2: crinkled foil pillow, crimped ends, label; tears in two with chips flying
export const ChipBagV2: React.FC<{ tear?: number; notch?: boolean; position?: [number, number, number]; stretch?: number; rot?: [number, number, number] }> = ({ tear = 0, notch, position = [0, 0, 0], stretch = 0, rot = [0, 0, 0] }) => {
  const label = canvasTex('chips_lbl', 256, 160, (g) => {
    g.fillStyle = '#ffd23f';
    g.beginPath();
    g.ellipse(128, 80, 120, 70, 0, 0, 7);
    g.fill();
    g.strokeStyle = '#1b2142';
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = '#c0392b';
    g.font = '900 64px Nunito, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CRISPS', 128, 84);
  });
  const sep = tear * 1.2;
  const half = (s: 1 | -1) => (
    <group position={[s * (0.02 + sep), tear * 0.2, 0]} rotation={[0, 0, -s * tear * 0.6]}>
      <M c="#e8352e" o={0.035} scale={[1, 1, 0.4]} position={[s * 0.4, 0, 0]}>
        <sphereGeometry args={[0.8, 30, 22, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
      </M>
      {[1, -1].map((v) => (
        <M key={v} c="#b8221c" o={0.02} position={[s * 0.4, v * 0.84, 0]}>
          <boxGeometry args={[0.86, 0.15, 0.14]} />
        </M>
      ))}
      <mesh position={[s * 0.36, 0.05, 0.33]} rotation={[0, s * 0.3, 0]}>
        <planeGeometry args={[0.7, 0.44]} />
        <meshBasicMaterial map={label} transparent />
      </mesh>
    </group>
  );
  return (
    <group position={position} rotation={rot} scale={[1 + stretch * 0.14, 1 - stretch * 0.04, 1]}>
      {half(1)}
      {half(-1)}
      {notch && tear < 0.05 && (
        <mesh position={[0, 0.72, 0.24]} rotation={[0, 0, Math.PI]}>
          <circleGeometry args={[0.11, 3]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      )}
      {tear > 0 &&
        Array.from({ length: 16 }).map((_, i) => (
          <M key={i} c="#f6c64a" o={0.012} position={[(rnd(i) - 0.5) * 3.4 * tear, 0.3 + rnd(i + 3) * 2.2 * tear - tear * tear * 2.2, 0.3 + rnd(i + 8) * 0.6]} rotation={[rnd(i) * 3 + tear * 4, rnd(i + 1) * 3, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.025, 12]} />
          </M>
        ))}
    </group>
  );
};

// fuselage panel (close-up) with sharp-cornered square hatch, crack from its corner
export const PanelClose: React.FC<{ crack?: number; mark?: number; hatch?: 'square' | 'round' }> = ({ crack = 0, mark = 0, hatch = 'square' }) => {
  const f = useCurrentFrame();
  const g = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <group>
      <M c="#ffffff" o={0} map={tex('panel', [3, 3], '#e9e6de')}>
        <boxGeometry args={[9, 9, 0.12]} />
      </M>
      {hatch === 'square' ? (
        <>
          <M c="#5a6470" o={0.05} position={[0, 0, 0.06]}>
            <boxGeometry args={[1.6, 1.6, 0.05]} />
          </M>
          <M c="#9aa6b3" o={0} position={[0, 0, 0.09]} map={tex('panel', [1, 1], '#9aa6b3')}>
            <boxGeometry args={[1.42, 1.42, 0.02]} />
          </M>
        </>
      ) : (
        <>
          <group position={[0, 0, 0.06]}>
            <RoundedBox args={[1.6, 1.6, 0.05]} radius={0.45} smoothness={6}>
              <meshLambertMaterial color="#5a6470" />
            </RoundedBox>
          </group>
          <group position={[0, 0, 0.09]}>
            <RoundedBox args={[1.42, 1.42, 0.02]} radius={0.38} smoothness={6}>
              <meshLambertMaterial color="#9fd3ff" />
            </RoundedBox>
          </group>
        </>
      )}
      {mark > 0 && (
        <mesh position={[0.8, -0.8, 0.12]}>
          <ringGeometry args={[0.22 + g * 0.06, 0.3 + g * 0.08, 32]} />
          <meshBasicMaterial color="#ff3b30" transparent opacity={mark} />
        </mesh>
      )}
      <Crack n={crack} at={[0.8, -0.8, 0.07]} s={2.2} w={0.06} />
    </group>
  );
};
