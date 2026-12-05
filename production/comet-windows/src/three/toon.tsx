// Look v2 for 3D shorts (matches refs v11–v14): soft lambert shading with lavender shadows,
// navy inverted-hull outline, painted procedural textures (see tex.ts).
// Usage: <M c="#e8a33c" o={0.03} position={[0,1,0]}><sphereGeometry args={[1, 32, 24]} /></M>
import React, { useMemo } from 'react';
import * as THREE from 'three';

export const INK = '#1b2142';

// outline: push vertices along normal in view space -> constant-ish width, works with non-uniform scale
const outlineMat = (color: string, w: number) =>
  new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, w: { value: w } },
    vertexShader: `uniform float w; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * w * (0.6 + 0.4 * clamp(-mv.z/8.0, 0.0, 3.0)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.0); }`,
    side: THREE.BackSide,
  });
const cache = new Map<string, THREE.ShaderMaterial>();
export const outline = (w: number, color = INK) => {
  const k = `${color}_${w}`;
  if (!cache.has(k)) cache.set(k, outlineMat(color, w));
  return cache.get(k)!;
};

type MP = JSX.IntrinsicElements['group'] & {
  c: string;
  o?: number; // outline width (world units); 0 = none
  soft?: boolean; // kept for compatibility (no-op)
  emissive?: string;
  ei?: number;
  basic?: boolean; // unlit flat color (faces, screens)
  opacity?: number;
  shadow?: boolean;
  map?: THREE.Texture;
  side?: THREE.Side;
  geo?: THREE.BufferGeometry; // shared geometry instead of a child
  children?: React.ReactElement; // geometry
};
export const M: React.FC<MP> = ({ c, o = 0.025, emissive, ei = 1, basic, opacity = 1, shadow = false, map, side, geo, children, soft: _s, ...g }) => {
  const mat = useMemo(() => {
    const common = { color: new THREE.Color(c), transparent: opacity < 1, opacity, map: map ?? null, side: side ?? THREE.FrontSide };
    if (basic) return new THREE.MeshBasicMaterial(common);
    return new THREE.MeshLambertMaterial({ ...common, emissive: new THREE.Color(emissive ?? '#000'), emissiveIntensity: emissive ? ei : 0 });
  }, [c, emissive, ei, basic, opacity, map, side]);
  return (
    <group {...g}>
      <mesh material={mat} geometry={geo} castShadow={shadow} receiveShadow>
        {children}
      </mesh>
      {o > 0 && <mesh material={outline(o)} geometry={geo}>{children}</mesh>}
    </group>
  );
};

// lighting rig: warm sun with soft shadows, lavender sky/ground bounce (shadows read purple-blue like the refs)
export const Lights: React.FC<{ amb?: number; dir?: [number, number, number]; warm?: string; fill?: string; ground?: string; sun?: number; shadowSize?: number; target?: [number, number, number] }> = ({
  amb = 0.35,
  dir = [5, 9, 6],
  warm = '#fff3e0',
  fill = '#e4ecff',
  ground = '#9a88b8',
  sun = 2.1,
  shadowSize = 12,
}) => (
  <>
    <ambientLight intensity={amb} color="#ffffff" />
    <hemisphereLight args={[fill, ground, 1.15]} />
    <directionalLight
      position={dir}
      intensity={sun}
      color={warm}
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-shadowSize}
      shadow-camera-right={shadowSize}
      shadow-camera-top={shadowSize}
      shadow-camera-bottom={-shadowSize}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={6}
    />
  </>
);

export const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
