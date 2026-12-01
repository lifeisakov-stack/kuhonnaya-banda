import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Outlines } from '@react-three/drei';
export const GlTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#6fb6ff,#cfe9ff)' }}>
      <ThreeCanvas width={1080} height={1920} gl={{ alpha: true }} camera={{ position: [0, 1.5, 6], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={2} />
        <mesh rotation={[0, f / 20, 0]}>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <meshToonMaterial color="#e8a33c" />
          <Outlines thickness={0.05} color="#151515" />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
