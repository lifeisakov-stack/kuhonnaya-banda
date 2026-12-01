// One entry per script.json line. See production/comet-windows/src/shots.tsx for a full example.
import React from 'react';
import { Stage, Parts, Tag } from './three/Short';
import { Char } from './three/Char';
import { Cam, Floor } from './three/props';

export const SHOTS: Record<string, React.FC<{ d: number }>> = {
  s01: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => (
          <Stage overlay={<Tag text="HOOK" />}>
            <Cam keys={[[0, [0, 2.4, 6], [0, 1.6, 0], 40], [1, [0, 2.2, 4.5], [0, 1.7, 0], 38]]} d={d} />
            <Floor />
            <Char eyes="wide" mouth="o" arms={['up', 'down']} hat="hair" />
          </Stage>
        )],
      ]}
    />
  ),
};
