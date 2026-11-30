import React from 'react';
import { Composition } from 'remotion';
import { InkVideo, totalFrames, FPS } from './ink/InkVideo';

// Ink = 720p delivery render, InkHD = 1080p master. Same component, scaled.
export const Root: React.FC = () => (
  <>
    <Composition id="Ink" component={InkVideo} durationInFrames={totalFrames} fps={FPS} width={1280} height={720} />
    <Composition id="InkHD" component={InkVideo} durationInFrames={totalFrames} fps={FPS} width={1920} height={1080} />
  </>
);
