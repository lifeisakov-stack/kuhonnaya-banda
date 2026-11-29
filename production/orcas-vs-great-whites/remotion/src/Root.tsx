import React from "react";
import { Composition } from "remotion";
import { Test } from "./Test";
import { Main, TL } from "./Main";
import { Thumb } from "./Thumb";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Main" component={Main} durationInFrames={TL.total} fps={30} width={1920} height={1080} />
      <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="Test" component={Test} durationInFrames={90} fps={30} width={1920} height={1080} />
    </>
  );
};
