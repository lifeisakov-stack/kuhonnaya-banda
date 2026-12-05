import React from "react";
import { AbsoluteFill } from "remotion";
import { Kid } from "./Kid";
import { C } from "./lib";
/** Channel avatar (rendered to public/avatar.png): Фиолетовый, крупно, на жёлтом круге. */
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{ background: C.yellow }}>
    <svg width={400} height={400} viewBox="0 0 400 400">
      <circle cx={200} cy={200} r={200} fill={C.yellow} />
      <g transform="translate(200 720) scale(0.72)"><Kid kind="F" x={0} y={0} mood="smug" /></g>
    </svg>
  </AbsoluteFill>
);
