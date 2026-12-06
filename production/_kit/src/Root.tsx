import React from 'react';
import { Composition } from 'remotion';
import { Video, totalFrames, FPS } from './Video';
import { CharSheet } from './CharSheet';
import { SW, SH } from './format';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Video} durationInFrames={totalFrames} fps={FPS} width={SW} height={SH} />
    <Composition id="CharSheet" component={CharSheet} durationInFrames={300} fps={FPS} width={1920} height={1080} />
  </>
);
