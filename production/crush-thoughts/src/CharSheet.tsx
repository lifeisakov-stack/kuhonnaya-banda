// dev-only character QA sheet: npx remotion still src/index.ts CharSheet out.png --frame=N
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Hero, Person, Woman } from './lib/Person';
import { GlobalDefs } from './lib/World';

export const CharSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#6a7f9a' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GlobalDefs />
        <rect y={500} width={1920} height={580} fill="#4a5a6e" />
        <Hero x={160} y={480} frame={f} scale={1.1} />
        <Hero x={420} y={480} frame={f} scale={1.1} walk={1} arms="hold" holding="cup" />
        <Hero x={680} y={480} frame={f} scale={1.1} run walk={1} arms="bat" eyes="wide" mouth="o" sweat />
        <Hero x={940} y={480} frame={f} scale={1.1} crown arms="up" mouth="grin" />
        <Hero x={1200} y={480} frame={f} scale={1.1} old holding="coffee" arms="hold" />
        <Woman seed={60} x={1460} y={480} frame={f} scale={1.1} coat hair="bun" holding="clipboard" arms="hold" />
        <Person x={1720} y={480} frame={f} scale={1.1} helmet="#f5b82e" shirt="#e8673a" arms="point" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Woman key={i} seed={90 + i * 7} x={140 + i * 235} y={1040} frame={f} scale={1.05} walk={i % 3 === 0 ? 1 : 0} arms={(['down', 'wave', 'cheer', 'hips', 'forward', 'up', 'down', 'hold'] as const)[i]} eyes={(['normal', 'hearts', 'wide', 'angry', 'closed', 'normal', 'wide', 'normal'] as const)[i]} mouth={(['smile', 'grin', 'o', 'sad', 'flat', 'smile', 'o', 'grin'] as const)[i]} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
