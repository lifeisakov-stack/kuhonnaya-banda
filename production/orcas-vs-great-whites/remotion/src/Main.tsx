import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import timeline from "./data/timeline.json";
import { SCENES } from "./scenes";
import { OVERRIDES } from "./scenes2";
import { WordsProvider, Word } from "./words";
import { clamp } from "./ui";
import { Grain, noise } from "./fx";
import "./fonts";
import { SceneIdx } from "./sceneCtx";

export type Line = { i: number; start: number; dur: number; audio?: string; words: Word[] };
export const TL = timeline as { fps: number; total: number; lines: Line[]; music?: string };

/** cut-in: quick fade + settle zoom (feels like a punchy edit, not a slideshow) */
const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 14], [1.06, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 4], [0.0, 1], clamp), scale: `${s}`, filter: f < 3 ? `brightness(${1.6 - f * 0.2})` : undefined }}>{children}</AbsoluteFill>;
};

/** global handheld drift so no frame is ever perfectly still */
const Handheld: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `translate(${noise(f / 55, 7) * 6}px, ${noise(f / 63, 9) * 4}px) rotate(${noise(f / 80, 4) * 0.18}deg) scale(1.025)` }}>{children}</AbsoluteFill>;
};

export const Main: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Handheld>
      {TL.lines.map((l) => {
        const Scene = OVERRIDES[l.i] ?? SCENES[l.i];
        return (
          <Sequence key={l.i} from={l.start} durationInFrames={l.dur} name={`L${l.i}`}>
            <SceneIdx.Provider value={l.i}><WordsProvider words={l.words} dur={l.dur}>
              <FadeIn><Scene /></FadeIn>
            </WordsProvider></SceneIdx.Provider>
            {l.audio && <Audio src={staticFile(l.audio)} />}
          </Sequence>
        );
      })}
      </Handheld>
      <Grain opacity={0.08} />
      {TL.music && <Audio src={staticFile(TL.music)} />}
    </AbsoluteFill>
  );
};
