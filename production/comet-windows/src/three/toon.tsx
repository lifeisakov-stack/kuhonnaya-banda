// Toon look for 3D shorts: 3-step cel shading + inverted-hull ink outline.
// Usage: <M c="#e8a33c" o={0.03} position={[0,1,0]}><sphereGeometry args={[1, 32, 24]} /></M>
import React, { useMemo } from 'react';
import * as THREE from 'three';

export const INK = '#17161c';

const makeGrad = (steps: number[]) => {
  const d = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => d.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(d, steps.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
};
export const GRAD = makeGrad([172, 222, 255]);
export const GRAD_SOFT = makeGrad([200, 236, 255]);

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
  soft?: boolean;
  emissive?: string;
  ei?: number;
  basic?: boolean; // unlit flat color (faces, screens)
  opacity?: number;
  shadow?: boolean;
  children: React.ReactElement; // geometry
};
export const M: React.FC<MP> = ({ c, o = 0.025, soft, emissive, ei = 1, basic, opacity = 1, shadow = true, children, ...g }) => {
  const mat = useMemo(() => {
    const common = { color: new THREE.Color(c), transparent: opacity < 1, opacity };
    if (basic) return new THREE.MeshBasicMaterial(common);
    return new THREE.MeshToonMaterial({ ...common, gradientMap: soft ? GRAD_SOFT : GRAD, emissive: new THREE.Color(emissive ?? '#000'), emissiveIntensity: emissive ? ei : 0 });
  }, [c, soft, emissive, ei, basic, opacity]);
  return (
    <group {...g}>
      <mesh material={mat} castShadow={shadow} receiveShadow>
        {children}
      </mesh>
      {o > 0 && <mesh material={outline(o)}>{children}</mesh>}
    </group>
  );
};

// standard lighting rig: warm key with soft shadows, cool fill, ambient
export const Lights: React.FC<{ amb?: number; dir?: [number, number, number]; warm?: string; fill?: string; shadowSize?: number }> = ({
  amb = 0.75,
  dir = [5, 9, 6],
  warm = '#fff1dc',
  fill = '#bcd4ff',
  shadowSize = 12,
}) => (
  <>
    <ambientLight intensity={amb} color="#ffffff" />
    <hemisphereLight args={[fill, '#a08060', 0.5]} />
    <directionalLight
      position={dir}
      intensity={2.2}
      color={warm}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-shadowSize}
      shadow-camera-right={shadowSize}
      shadow-camera-top={shadowSize}
      shadow-camera-bottom={-shadowSize}
      shadow-bias={-0.0004}
      shadow-radius={4}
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
