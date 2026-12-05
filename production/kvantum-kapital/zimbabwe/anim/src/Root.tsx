import React from "react";
import { Composition } from "remotion";
import { Short, totalFrames } from "./Short";
import "./fonts";
export const RemotionRoot: React.FC = () => (
  <Composition id="Short" component={Short} durationInFrames={totalFrames} fps={30} width={1080} height={1920} />
);
