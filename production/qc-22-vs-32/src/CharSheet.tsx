// dev-only character QA sheet: npx remotion still src/index.ts CharSheet out.png --frame=N
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Max, Nika } from './lib/Person';
import { GlobalDefs } from './lib/World';

export const CharSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#6a7f9a' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <rect y={500} width={1920} height={580} fill="#4a5a6e" />
        <Nika x={180} y={480} frame={f} scale={1.2} />
        <Nika x={450} y={480} frame={f} scale={1.2} talk={0.8} arms="point" facing={-1} />
        <Nika x={720} y={480} frame={f} scale={1.2} holding="tablet" arms="hold" mouth="grin" />
        <Nika x={990} y={480} frame={f} scale={1.2} age60 arms="cheer" mouth="grin" />
        <Max x={1260} y={480} frame={f} scale={1.2} />
        <Max x={1530} y={480} frame={f} scale={1.2} talk={0.6} arms="hips" facing={-1} />
        <Max x={1790} y={480} frame={f} scale={1.2} eyes="wide" mouth="o" sweat />
        <Max x={300} y={1040} frame={f} scale={1.4} walk={1} holding="cash" arms="hold" />
        <Max x={700} y={1040} frame={f} scale={1.4} age60 eyes="wide" talk={1} mouth="sad" />
        <Nika x={1150} y={1040} frame={f} scale={1.4} walk={1} holding="phone" arms="hold" />
        <Nika x={1600} y={1040} frame={f} scale={1.4} talk={0.4} mouth="smile" look={-1} facing={-1} />
      </svg>
    </AbsoluteFill>
  );
};
