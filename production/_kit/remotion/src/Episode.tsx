import React from "react";
import { AbsoluteFill, Series } from "remotion";
import tl from "./timeline.json";
import { N, SK } from "./scenes";
import { Counter } from "./overlays";

type Beat = { kind: "n" | "s"; i?: number; scene?: string; frames: number; lines?: { who: string; text: string; from: number; to: number; amp?: number[] }[]; counter: [string, string][]; prev: [string, string][]; hideCounter?: boolean };
const beats = tl.beats as unknown as Beat[];

const BeatView: React.FC<{ b: Beat }> = ({ b }) => {
  const Comp = b.kind === "n" ? N[b.i as number] : SK[b.scene as string];
  const hideCounter = !!b.hideCounter; // set "hideCounter": true on a beat (title cards, finale) to hide the counter
  return (<AbsoluteFill style={{ backgroundColor: "#000" }}>
    {Comp ? <Comp d={b.frames} lines={b.lines} /> : null}
    {!hideCounter && <Counter items={b.counter} prev={b.prev} />}
  </AbsoluteFill>);
};

export const Episode: React.FC<{ from?: number; to?: number }> = ({ from = 0, to }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Series>
      {beats.slice(from, to).map((b, k) => (
        <Series.Sequence key={k} name={b.kind === "n" ? `N${b.i}` : (b.scene as string)} durationInFrames={b.frames}>
          <BeatView b={b} />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
export const totalFrames = (from = 0, to?: number) => beats.slice(from, to).reduce((s, b) => s + b.frames, 0);
