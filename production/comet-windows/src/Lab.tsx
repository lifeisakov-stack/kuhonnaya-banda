// Look-dev scene: compare against reference frames (character at a brick wall, DOF).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { EffectComposer, DepthOfField, Vignette } from '@react-three/postprocessing';
import { Char } from './three/Char';
import { Lights, M } from './three/toon';
import { tex } from './three/tex';
import { Cam } from './three/props';

export const Lab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#6aa8f0' }}>
      <ThreeCanvas width={1080} height={1920} shadows="soft" flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.05, far: 200, position: [0, 3, 8] }}>
        <Lights dir={[-4, 9, 7]} />
        <Cam keys={[[0, [1.2, 1.6, 8.5], [0.3, 2.1, 0], 40], [1, [1.0, 1.6, 8.0], [0.3, 2.1, 0], 40]]} d={90} />
        {/* brick wall */}
        <M c="#ffffff" o={0} position={[0, 4, -6]} map={tex('brick', [4, 4])}>
          <boxGeometry args={[14, 8, 0.4]} />
        </M>
        {/* ground */}
        <M c="#ffffff" o={0} rotation={[-Math.PI / 2, 0, 0]} map={tex('concrete', [4, 4], '#c99a6a')}>
          <planeGeometry args={[30, 30]} />
        </M>
        {/* crate */}
        <M c="#ffffff" o={0.02} position={[-1.7, 0.7, -0.6]} map={tex('planks', [1, 1], '#8a8a4e')}>
          <boxGeometry args={[1.2, 1.4, 1.2]} />
        </M>
        <Char position={[0, 0, 0]} outfit="uniform" shirt="#6b7a3e" pants="#6b7a3e" hat="helmet" eyes="dot" mouth="teeth" arms={['down', 'wave']} />
        <Char position={[1.6, 0, -0.4]} rot={-0.4} outfit="hoodie" shirt="#e8a33c" hat="hair" eyes="bored" mouth="flat" seed={3} />
        <EffectComposer multisampling={0}>
          <DepthOfField target={[0.3, 2, 0]} focalLength={0.02} bokehScale={5} />
          <Vignette offset={0.3} darkness={0.35} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
