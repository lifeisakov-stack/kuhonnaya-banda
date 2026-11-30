import React from "react";
import { Composition } from "remotion";
import { Episode, totalFrames } from "./Episode";
import "./fonts";

type P = { lang: "en" | "ru"; from?: number; to?: number };
export const RemotionRoot: React.FC = () => (<>
  {(["en", "ru"] as const).map((lang) => (
    <Composition key={lang} id={`Episode-${lang}`} component={Episode as React.FC<P>} durationInFrames={Math.max(1, totalFrames(lang))} fps={30} width={1920} height={1080}
      defaultProps={{ lang, from: 0, to: undefined } as P} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, totalFrames(props.lang, props.from, props.to)) })} />
  ))}
</>);
