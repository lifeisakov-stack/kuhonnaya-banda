// Reusable toon props for 3D shorts. All built from primitives, outlined via <M>.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { M, INK, rnd, lerp, ease, outline } from './toon';

// ---------------------------------------------------------------- camera
// keys: [t(0..1 of shot), [x,y,z] position, [x,y,z] look-at, fov]
export type CamKey = [number, [number, number, number], [number, number, number], number?];
export const Cam: React.FC<{ keys: CamKey[]; d: number; shake?: number; ez?: (x: number) => number }> = ({ keys, d, shake = 0, ez = ease }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const t = f / Math.max(1, d - 1);
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b[0] === a[0] ? 1 : ez((t - a[0]) / (b[0] - a[0]));
  const P = a[1].map((v, k) => lerp(v, b[1][k], u)) as [number, number, number];
  const L = a[2].map((v, k) => lerp(v, b[2][k], u)) as [number, number, number];
  const sx = shake ? (rnd(f) - 0.5) * shake : 0;
  const sy = shake ? (rnd(f + 99) - 0.5) * shake : 0;
  camera.position.set(P[0] + sx, P[1] + sy, P[2]);
  camera.lookAt(L[0] + sx * 0.5, L[1] + sy * 0.5, L[2]);
  const pc = camera as THREE.PerspectiveCamera;
  const fov = lerp(a[3] ?? 40, b[3] ?? a[3] ?? 40, u);
  if (pc.fov !== fov) {
    pc.fov = fov;
    pc.updateProjectionMatrix();
  }
  return null;
};

// zigzag crack growing from a corner; flat=true lays it on a horizontal surface (roof)
const ZIG: [number, number][] = [[0, 0], [0.18, -0.12], [0.26, -0.35], [0.48, -0.44], [0.6, -0.7], [0.85, -0.78], [1.0, -1.1]];
export const Zig: React.FC<{ n: number; at: [number, number, number]; s?: number; flat?: boolean; w?: number }> = ({ n, at, s = 1, flat, w = 0.05 }) => {
  const k = Math.max(1, Math.ceil(n * (ZIG.length - 1)));
  return (
    <group position={at} rotation={flat ? [-Math.PI / 2, 0, -0.6] : [0, 0, 0]} scale={s}>
      {ZIG.slice(0, k).map(([x1, y1], i) => {
        const [x2, y2] = ZIG[i + 1];
        const L = Math.hypot(x2 - x1, y2 - y1);
        return (
          <mesh key={i} position={[(x1 + x2) / 2, (y1 + y2) / 2, 0]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1)]}>
            <planeGeometry args={[L + 0.03, w / s * 1.6]} />
            <meshBasicMaterial color={INK} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- sky / clouds
export const Cloud: React.FC<{ position: [number, number, number]; s?: number; seed?: number }> = ({ position, s = 1, seed = 1 }) => (
  <group position={position} scale={s}>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <M key={i} c="#ffffff" o={0} soft position={[(i - 2.5) * 0.9 + rnd(seed + i) * 0.4, Math.sin(i * 1.3) * 0.25 + (i % 2) * 0.3, rnd(seed * 3 + i) * 0.6]}>
        <sphereGeometry args={[0.75 + rnd(seed + i * 7) * 0.5, 18, 14]} />
      </M>
    ))}
  </group>
);
export const CloudSea: React.FC<{ y?: number; drift?: number; n?: number; spread?: number; seed?: number }> = ({ y = -4, drift = 0.06, n = 26, spread = 60, seed = 3 }) => {
  const f = useCurrentFrame();
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((rnd(seed + i) * spread - f * drift + spread * 10) % spread) - spread / 2;
        return <Cloud key={i} position={[x, y + rnd(i + 40) * 1.5, -rnd(i + 9) * 30 + 6]} s={1.2 + rnd(i + 5) * 1.6} seed={i + seed} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- jet airliner (Comet-like, nose +X)
const WIN_X = Array.from({ length: 13 }, (_, i) => -3.6 + i * 0.6);
export const Jet: React.FC<{ position?: [number, number, number]; rot?: [number, number, number]; scale?: number; adfGlow?: number; peel?: number; breathe?: number; noWings?: boolean; adfCrack?: number }> = ({
  position = [0, 0, 0],
  rot = [0, 0, 0],
  scale = 1,
  adfGlow = 0,
  peel = 0,
  breathe = 0,
  noWings,
  adfCrack = 0,
}) => {
  const f = useCurrentFrame();
  const r = 0.8;
  const body = '#f3f1ec';
  const glow = adfGlow > 0 ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
  return (
    <group position={position} rotation={rot} scale={scale}>
      <group scale={[1, 1 + breathe, 1 + breathe]}>
        <M c={body} o={0.03} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[r, r, 10, 40]} />
        </M>
        <M c={body} o={0.03} position={[5, 0, 0]} scale={[2.0, 1, 1]}>
          <sphereGeometry args={[r, 32, 24, 0, Math.PI * 2, 0, Math.PI]} />
        </M>
        {/* cockpit windows */}
        <M c="#2d3d5c" o={0.01} position={[6.15, 0.38, 0]} rotation={[0, 0, -0.9]} scale={[0.25, 0.08, 0.55]}>
          <sphereGeometry args={[1, 16, 10]} />
        </M>
        <M c={body} o={0.03} position={[-6.6, 0.12, 0]} rotation={[0, 0, Math.PI / 2 + 0.06]}>
          <cylinderGeometry args={[r, 0.2, 3.3, 32]} />
        </M>
        {/* cheat line */}
        {[1, -1].map((s) => (
          <M key={s} c="#1d4f9c" o={0} position={[0, -0.08, s * 0.795]} scale={[1, 1, 0.1]}>
            <boxGeometry args={[10.6, 0.16, 0.02]} />
          </M>
        ))}
        {/* passenger windows: rectangles with rounded corners (true to Comet 1) */}
        {[1, -1].map((s) =>
          WIN_X.map((x) => (
            <group key={`${s}${x}`} position={[x, 0.26, s * 0.765]}>
              <RoundedBox args={[0.32, 0.26, 0.05]} radius={0.07} smoothness={3}>
                <meshBasicMaterial color="#26385a" />
              </RoundedBox>
            </group>
          )),
        )}
        {/* ADF cut-outs on the roof: small square holes */}
        {[1.4, 0.4].map((x, i) => (
          <group key={x} position={[x, r - 0.005, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
              <planeGeometry args={[0.38, 0.38]} />
              <meshBasicMaterial color="#c9c6be" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
              <planeGeometry args={[0.3, 0.3]} />
              <meshBasicMaterial color="#0d0d12" />
            </mesh>
            {i === 0 && adfCrack > 0 && <Zig n={adfCrack} at={[0.15, 0.012, 0.15]} s={0.5} flat w={0.012} />}
            {adfGlow > 0 && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
                <ringGeometry args={[0.32 + glow * 0.12, 0.42 + glow * 0.14, 4, 1, Math.PI / 4]} />
                <meshBasicMaterial color="#ff3b30" transparent opacity={adfGlow * (i === 0 ? 1 : 0.6)} />
              </mesh>
            )}
          </group>
        ))}
        {/* peeling roof panel */}
        {peel > 0 && (
          <group position={[0.9 + peel * 1.5, r + peel * 3.5, 0]} rotation={[peel * 2.5, peel * 4, peel * 1.6]}>
            <M c={body} o={0.02}>
              <boxGeometry args={[1.5, 0.05, 1.1]} />
            </M>
          </group>
        )}
        {peel > 0 && (
          <mesh position={[0.9, r + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5 * Math.min(1, peel * 3), 1.1 * Math.min(1, peel * 3)]} />
            <meshBasicMaterial color="#14141a" />
          </mesh>
        )}
      </group>
      {!noWings && (
        <>
          {[1, -1].map((s) => (
            <group key={s} position={[0.6, -0.42, s * 0.6]} rotation={[0, s * 0.42, 0]}>
              <M c="#e4e2dc" o={0.025} position={[-0.6, 0, s * 3.1]}>
                <boxGeometry args={[2.0, 0.13, 6.2]} />
              </M>
              {/* engines buried in the wing root */}
              {[0.75, 1.5].map((z) => (
                <M key={z} c="#3b3f4a" o={0.008} position={[0.43, 0.0, s * z]} rotation={[0, 0, Math.PI / 2]} scale={[0.45, 0.06, 1.6]}>
                  <cylinderGeometry args={[0.16, 0.16, 1, 18]} />
                </M>
              ))}
            </group>
          ))}
          <M c="#e4e2dc" o={0.025} position={[-7.1, 1.1, 0]} rotation={[0, 0, 0.55]}>
            <boxGeometry args={[1.4, 1.9, 0.1]} />
          </M>
          {[1, -1].map((s) => (
            <M key={s} c="#e4e2dc" o={0.02} position={[-7.4, 0.35, s * 1.1]} rotation={[0, s * 0.3, 0]}>
              <boxGeometry args={[0.9, 0.07, 2.0]} />
            </M>
          ))}
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- cabin interior (aisle along X, window wall at z = -1.6)
export const Seat: React.FC<{ position: [number, number, number]; c?: string }> = ({ position, c = '#3d5fa8' }) => (
  <group position={position}>
    <RoundedBox args={[0.9, 0.22, 0.85]} radius={0.08} position={[0, 0.55, 0]} castShadow receiveShadow>
      <meshToonMaterial color={c} />
    </RoundedBox>
    <RoundedBox args={[0.22, 1.25, 0.85]} radius={0.08} position={[-0.42, 1.15, 0]} rotation={[0, 0, -0.12]} castShadow>
      <meshToonMaterial color={c} />
    </RoundedBox>
    <RoundedBox args={[0.06, 0.32, 0.6]} radius={0.02} position={[-0.32, 1.62, 0]} rotation={[0, 0, -0.12]}>
      <meshToonMaterial color="#f3f0e6" />
    </RoundedBox>
    <M c="#6b6b74" o={0.01} position={[0, 0.22, 0]}>
      <boxGeometry args={[0.6, 0.44, 0.08]} />
    </M>
  </group>
);

export const Cabin: React.FC<{ windowStyle?: 'round' | 'square'; seats?: number; light?: string; sky?: string; breathe?: number; roofOpen?: number }> = ({ seats = 5, sky = '#9fd3ff', breathe = 0, roofOpen = 0 }) => {
  const f = useCurrentFrame();
  return (
    <group scale={[1, 1 + breathe, 1 + breathe]}>
      {/* floor */}
      <M c="#7b6f63" o={0} position={[0, -0.02, 0]}>
        <boxGeometry args={[18, 0.04, 5]} />
      </M>
      <M c="#a33b3b" o={0} position={[0, 0.005, 1.0]}>
        <boxGeometry args={[18, 0.02, 0.9]} />
      </M>
      {/* window wall */}
      <M c="#efe9dc" o={0} soft position={[0, 1.6, -1.65]}>
        <boxGeometry args={[18, 3.4, 0.1]} />
      </M>
      {/* ceiling + bins */}
      {[-1, 1].map((s) => (
        <M key={s} c="#f5f1e8" o={0} shadow={false} position={[s * 5.3, 3.25, 0]}>
          <boxGeometry args={[7.4, 0.1, 5]} />
        </M>
      ))}
      <M c="#f5f1e8" o={0.02} shadow={false} position={[roofOpen * 0.6, 3.25 + roofOpen * 4, roofOpen * 1.5]} rotation={[roofOpen * 1.2, roofOpen * 0.8, roofOpen * 0.6]}>
        <boxGeometry args={[3.2, 0.1, 5]} />
      </M>
      {roofOpen > 0 && (
        <mesh position={[0, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 5]} />
          <meshBasicMaterial color="#86c3ff" side={THREE.DoubleSide} />
        </mesh>
      )}
      {roofOpen > 0 &&
        Array.from({ length: 10 }).map((_, i) => (
          <M key={`d${i}`} c="#d8d2c4" o={0.01} shadow={false} position={[(rnd(i) - 0.5) * 3, 3.2 + roofOpen * (1 + rnd(i + 4) * 4), (rnd(i + 2) - 0.5) * 3]} rotation={[rnd(i) * 6 * roofOpen, rnd(i + 1) * 6, 0]}>
            <boxGeometry args={[0.25, 0.04, 0.18]} />
          </M>
        ))}
      <M c="#e6dfd0" o={0.015} shadow={false} position={[0, 2.75, -1.2]}>
        <boxGeometry args={[18, 0.55, 0.9]} />
      </M>
      {Array.from({ length: 9 }).map((_, i) => (
        <M key={i} c="#fff6d6" o={0} emissive="#fff3c4" ei={0.8} position={[-8 + i * 2, 3.19, 0.4]}>
          <boxGeometry args={[0.6, 0.03, 0.25]} />
        </M>
      ))}
      {/* windows: rounded rectangles, sky + passing clouds */}
      {Array.from({ length: seats }).map((_, i) => {
        const x = -4 + i * 2;
        return (
          <group key={i} position={[x, 1.75, -1.59]}>
            <RoundedBox args={[0.95, 0.85, 0.04]} radius={0.2} smoothness={4}>
              <meshBasicMaterial color="#d8d2c4" />
            </RoundedBox>
            <RoundedBox args={[0.78, 0.68, 0.05]} radius={0.16} smoothness={4} position={[0, 0, 0.005]}>
              <meshBasicMaterial color={sky} />
            </RoundedBox>
            <mesh position={[((f * 0.008 + i * 0.37) % 0.5) - 0.25, -0.12, 0.04]} scale={[0.9, 0.4, 1]}>
              <circleGeometry args={[0.1, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: seats }).map((_, i) => (
        <Seat key={i} position={[-4 + i * 2 + 0.25, 0, -0.95]} />
      ))}
      {Array.from({ length: seats }).map((_, i) => (
        <Seat key={`b${i}`} position={[-4 + i * 2 + 0.25, 0, 1.9]} c="#355393" />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- props
export const Cup: React.FC = () => (
  <group position={[0, 0.08, 0.1]} scale={1.7}>
    <M c="#ffffff" o={0.012}>
      <cylinderGeometry args={[0.09, 0.07, 0.16, 16]} />
    </M>
    <M c="#2b5fb8" o={0} position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.092, 0.092, 0.025, 16]} />
    </M>
    <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.08, 16]} />
      <meshBasicMaterial color="#9b5a2a" />
    </mesh>
  </group>
);

export const Clipboard: React.FC = () => (
  <group position={[0, 0.1, 0.1]} rotation={[-0.4, 0, 0]}>
    <M c="#9c6b3c" o={0.012}>
      <boxGeometry args={[0.32, 0.42, 0.02]} />
    </M>
    <M c="#ffffff" o={0} position={[0, -0.02, 0.012]}>
      <boxGeometry args={[0.27, 0.34, 0.005]} />
    </M>
  </group>
);

// chip bag that can tear in two (tear 0..1), with a notch
export const ChipBag: React.FC<{ tear?: number; notch?: boolean; position?: [number, number, number]; stretch?: number }> = ({ tear = 0, notch, position = [0, 0, 0], stretch = 0 }) => {
  const sep = tear * 1.1;
  const half = (s: 1 | -1) => (
    <group position={[s * (0.02 + sep), 0, 0]} rotation={[0, 0, -s * tear * 0.5]}>
      <M c="#e8352e" o={0.03} scale={[1, 1, 0.38]} position={[s * 0.36, 0, 0]}>
        <sphereGeometry args={[0.72, 28, 20, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
      </M>
      {/* label stripe */}
      <M c="#ffd23f" o={0} position={[s * 0.3, 0.08, 0.255]} rotation={[0, s * 0.35, 0]}>
        <boxGeometry args={[0.58, 0.3, 0.02]} />
      </M>
      {/* crimped ends */}
      {[1, -1].map((v) => (
        <M key={v} c="#b8221c" o={0.015} position={[s * 0.36, v * 0.76, 0]}>
          <boxGeometry args={[0.78, 0.14, 0.12]} />
        </M>
      ))}
    </group>
  );
  return (
    <group position={position} scale={[1 + stretch * 0.12, 1, 1]}>
      {half(1)}
      {half(-1)}
      {notch && tear < 0.05 && (
        <mesh position={[0, 0.66, 0.2]} rotation={[0, 0, Math.PI]}>
          <circleGeometry args={[0.1, 3]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      )}
      {tear > 0 &&
        Array.from({ length: 10 }).map((_, i) => (
          <M key={i} c="#f6c64a" o={0.01} position={[(rnd(i) - 0.5) * 2.4 * tear, 0.4 + rnd(i + 3) * 1.6 * tear - tear * tear * 1.5, 0.3 + rnd(i + 8) * 0.4]} rotation={[rnd(i) * 3, rnd(i + 1) * 3, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.02, 12]} />
          </M>
        ))}
    </group>
  );
};

// fuselage panel with a square hatch, crack growing from its corner (crack 0..1)
export const HatchPanel: React.FC<{ crack?: number; glow?: number }> = ({ crack = 0, glow = 0 }) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [
    [0.6, -0.6],
    [0.78, -0.72],
    [0.86, -0.95],
    [1.08, -1.04],
    [1.2, -1.3],
    [1.45, -1.38],
    [1.6, -1.7],
  ];
  const n = Math.floor(crack * (pts.length - 1));
  const segs = [];
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    segs.push(
      <mesh key={i} position={[(x1 + x2) / 2, (y1 + y2) / 2, 0.06]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1)]}>
        <planeGeometry args={[len + 0.02, 0.045]} />
        <meshBasicMaterial color={INK} />
      </mesh>,
    );
  }
  const g = glow ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
  return (
    <group>
      {Array.from({ length: 5 }).map((_, i) => (
        <group key={`w${i}`} position={[-2.4 + i * 1.2, 1.7, 0.06]}>
          <RoundedBox args={[0.7, 0.58, 0.04]} radius={0.15} smoothness={3}>
            <meshBasicMaterial color="#26385a" />
          </RoundedBox>
        </group>
      ))}
      <M c="#e8e6e0" o={0} soft>
        <boxGeometry args={[6, 6, 0.1]} />
      </M>
      {/* rivet rows */}
      {Array.from({ length: 11 }).map((_, i) =>
        [-2.4, 2.4].map((y) => (
          <mesh key={`${i}${y}`} position={[-2.5 + i * 0.5, y, 0.055]}>
            <circleGeometry args={[0.035, 8]} />
            <meshBasicMaterial color="#9a978f" />
          </mesh>
        )),
      )}
      {/* hatch: square with sharp corners */}
      <M c="#4b5560" o={0.045} position={[0, 0, 0.04]}>
        <boxGeometry args={[1.2, 1.2, 0.04]} />
      </M>
      <M c="#9aa6b3" o={0} position={[0, 0, 0.065]}>
        <boxGeometry args={[1.06, 1.06, 0.02]} />
      </M>
      {[
        [-0.6, -0.6],
        [0.6, -0.6],
        [-0.6, 0.6],
        [0.6, 0.6],
      ].map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x * 0.88, y * 0.88, 0.07]}>
          <circleGeometry args={[0.04, 10]} />
          <meshBasicMaterial color="#3b434d" />
        </mesh>
      ))}
      {glow > 0 && (
        <mesh position={[0.6, -0.6, 0.07]}>
          <ringGeometry args={[0.16 + g * 0.06, 0.22 + g * 0.08, 32]} />
          <meshBasicMaterial color="#ff3b30" transparent opacity={glow} />
        </mesh>
      )}
      {segs}
    </group>
  );
};

// glass water tank with a fuselage section inside
export const Tank: React.FC<{ breathe?: number; burst?: number; bubbles?: number; lift?: number }> = ({ breathe = 0, burst = 0, bubbles = 0, lift = 0 }) => {
  const f = useCurrentFrame();
  return (
    <group>
      <group scale={[1, 1 + breathe, 1 + breathe]} position={[0, 2.2 + lift, 0]}>
        {lift > 0.01 && [-2.5, 2.5].map((x) => (
          <mesh key={x} position={[x, 1.5 + 10, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 20, 6]} />
            <meshBasicMaterial color="#2a2a30" />
          </mesh>
        ))}
        <M c="#f3f1ec" o={0.03} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.5, 1.5, 9, 40]} />
        </M>
        {[1, -1].map((s) => (
          <M key={s} c="#f3f1ec" o={0.03} position={[s * 4.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[1.5, 1.5, 0.12, 40]} />
          </M>
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <group key={i} position={[-3.6 + i * 0.9, 0.45, 1.43]}>
            <RoundedBox args={[0.5, 0.42, 0.05]} radius={0.1} smoothness={3}>
              <meshBasicMaterial color="#26385a" />
            </RoundedBox>
          </group>
        ))}
        {/* wings sticking out through the tank walls (as in the real test rig) + tail */}
        <M c="#e4e2dc" o={0.03} position={[0.6, -0.7, 0]}>
          <boxGeometry args={[2.2, 0.16, 9.5]} />
        </M>
        <M c="#e4e2dc" o={0.03} position={[-4.1, 1.6, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[1.3, 1.6, 0.12]} />
        </M>
        {/* square hatch */}
        <M c="#6b7682" o={0.03} position={[2.6, -0.25, 1.42]}>
          <boxGeometry args={[0.8, 0.8, 0.06]} />
        </M>
        {burst > 0 && <Zig n={burst} at={[3.0, -0.65, 1.5]} s={1.6} />}
      </group>
      {/* water volume */}
      <mesh position={[0, 2.4, 0]}>
        <boxGeometry args={[11, 4.8, 4.4]} />
        <meshToonMaterial color="#3aa3d8" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.4, 0]} material={outline(0.04)}>
        <boxGeometry args={[11, 4.8, 4.4]} />
      </mesh>
      {/* frame posts */}
      {[-5.5, 0, 5.5].map((x) =>
        [2.2, -2.2].map((z) => (
          <M key={`${x}${z}`} c="#4a5560" o={0.015} position={[x, 2.4, z]}>
            <boxGeometry args={[0.18, 4.9, 0.18]} />
          </M>
        )),
      )}
      {/* bubbles */}
      {Array.from({ length: Math.round(18 * bubbles) }).map((_, i) => {
        const y = ((f * 0.05 + rnd(i) * 5) % 4.5) + 0.2;
        return (
          <mesh key={i} position={[-4.5 + rnd(i + 2) * 9, y, 1.7 + rnd(i + 5) * 0.4]}>
            <circleGeometry args={[0.06 + rnd(i + 9) * 0.06, 12]} />
            <meshBasicMaterial color="#dff4ff" transparent opacity={0.85} />
          </mesh>
        );
      })}
      {/* hose to pump */}
      <M c="#33363c" o={0.01} position={[6.3, 0.6, 1.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 1.6, 10]} />
      </M>
      <group position={[7.5, 0.6, 1.5]}>
        <M c="#d64a3a" o={0.025}>
          <boxGeometry args={[1.1, 1.2, 0.9]} />
        </M>
        <M c="#f2f2f2" o={0.015} position={[0, 0.25, 0.47]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 24]} />
        </M>
        <mesh position={[0, 0.25, 0.5]} rotation={[0, 0, -Math.sin(f / 6) * 1.2]}>
          <planeGeometry args={[0.04, 0.42]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      </group>
    </group>
  );
};

export const Floor: React.FC<{ c?: string; size?: number; y?: number }> = ({ c = '#8c8f96', size = 80, y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[size, size]} />
    <meshToonMaterial color={c} />
  </mesh>
);

export const Hangar: React.FC = () => (
  <group>
    <Floor c="#9a9a9f" />
    <M c="#6f7f93" o={0} position={[0, 7, -12]}>
      <boxGeometry args={[60, 14, 0.3]} />
    </M>
    {Array.from({ length: 7 }).map((_, i) => (
      <M key={i} c="#56606e" o={0.02} position={[-18 + i * 6, 7, -11.6]}>
        <boxGeometry args={[0.4, 14, 0.4]} />
      </M>
    ))}
    {Array.from({ length: 4 }).map((_, i) => (
      <M key={i} c="#fff7d0" o={0} emissive="#fff3b0" ei={1} position={[-9 + i * 6, 11, -11.4]}>
        <boxGeometry args={[2.4, 0.5, 0.1]} />
      </M>
    ))}
  </group>
);

export const _unused = THREE;
