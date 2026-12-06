import React from 'react';
import { Composition } from 'remotion';
import { Video, totalFrames, FPS } from './Video';
import { CharSheet } from './CharSheet';
import { ThumbA, ThumbB, ThumbC, ThumbD, ThumbE, ThumbF } from './Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Video} durationInFrames={totalFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="CharSheet" component={CharSheet} durationInFrames={300} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbC" component={ThumbC} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbD" component={ThumbD} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbE" component={ThumbE} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbF" component={ThumbF} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  </>
);
