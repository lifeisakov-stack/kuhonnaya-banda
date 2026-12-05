// One entry per script.json line. Full example: production/comet-windows/src/shots.tsx.
// Style rules (refs v11–v14): every line is a scene in a detailed textured set with characters; camera always moves;
// parts dissolve into each other ('cut' for impacts); no HUD stickers — information lives in the world
// (CounterBoard, Chalkboard, signs). In 9:16 the frame is narrow: keep the camera ≥ 5 units from a face for a medium shot.
import React from 'react';
import { Stage, Parts } from './three/Short';
import { Char } from './three/Char';
import { Cam } from './three/props';
import { Lights } from './three/toon';
import { Room, Desk } from './three/world';

export const SHOTS: Record<string, React.FC<{ d: number }>> = {
  s01: ({ d }) => (
    <Parts
      d={d}
      parts={[
        [1, (d) => (
          <Stage dof={[0, 3, 0]} lights={<Lights dir={[6, 10, 9]} />}>
            <Cam keys={[[0, [2.5, 3.6, 9], [0, 2.8, 0], 38], [1, [1.8, 3.4, 7.5], [0, 2.9, 0], 36]]} d={d} />
            <Room brick>
              <Desk position={[3, 0, -3]} />
            </Room>
            <Char eyes="wide" mouth="o" arms={['up', 'down']} hat="hair" shirt="#e8a33c" />
          </Stage>
        )],
      ]}
    />
  ),
};
