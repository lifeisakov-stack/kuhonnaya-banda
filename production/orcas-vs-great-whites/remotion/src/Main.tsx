import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import timeline from "./data/timeline.json";
import { SCENES } from "./scenes";
import { WordsProvider, Word } from "./words";
import { clamp } from "./ui";

export type Line = { i: number; start: number; dur: number; audio?: string; words: Word[] };
export const TL = timeline as { fps: number; total: number; lines: Line[]; music?: string };

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 5], [0.0, 1], clamp) }}>{children}</AbsoluteFill>;
};

export const Main: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TL.lines.map((l) => {
        const Scene = SCENES[l.i];
        return (
          <Sequence key={l.i} from={l.start} durationInFrames={l.dur} name={`L${l.i}`}>
            <WordsProvider words={l.words} dur={l.dur}>
              <FadeIn><Scene /></FadeIn>
            </WordsProvider>
            {l.audio && <Audio src={staticFile(l.audio)} />}
          </Sequence>
        );
      })}
      {TL.music && <Audio src={staticFile(TL.music)} />}
    </AbsoluteFill>
  );
};
