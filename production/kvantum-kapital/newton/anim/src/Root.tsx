import React from "react";
import { Composition } from "remotion";
import { Short, totalFrames } from "./Short";
import { Avatar } from "./Avatar";
import { CharSheet } from "./CharSheet";
import "./fonts";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short" component={Short} durationInFrames={totalFrames} fps={30} width={1080} height={1920} />
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={400} height={400} />
    <Composition id="CharSheet" component={CharSheet} durationInFrames={1} fps={30} width={1600} height={1100} />
  </>
);
