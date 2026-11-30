import React from "react";
import { Composition } from "remotion";
import { Episode, totalFrames } from "./Episode";
import "./fonts";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Episode" component={Episode} durationInFrames={totalFrames()} fps={30} width={1920} height={1080} defaultProps={{ from: 0, to: undefined as number | undefined }}
      calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props.from as number, props.to as number | undefined) })} />
  </>
);
