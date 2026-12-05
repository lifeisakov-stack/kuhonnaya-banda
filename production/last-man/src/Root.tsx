import React from 'react';
import { Composition } from 'remotion';
import { Video, totalFrames, FPS } from './Video';
import { CharSheet } from './CharSheet';
import { ThumbA, ThumbB } from './Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="LastMan" component={Video} durationInFrames={totalFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="CharSheet" component={CharSheet} durationInFrames={300} fps={FPS} width={1920} height={1080} />
  </>
);
