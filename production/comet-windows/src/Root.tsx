import React from 'react';
import { Composition } from 'remotion';
import { makeShort, TOTAL, FPS, W, H } from './three/Short';
import { SHOTS } from './shots';
import { Lab } from './Lab';

const Short = makeShort(SHOTS, { music: true });

export const Root: React.FC = () => (
  <>
    <Composition id="Short" component={Short} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Lab" component={Lab} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
