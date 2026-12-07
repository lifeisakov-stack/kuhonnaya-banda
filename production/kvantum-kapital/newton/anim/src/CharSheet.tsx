import React from "react";
import { AbsoluteFill } from "remotion";
import { Kid } from "./Kid";
/** Лист персонажей: Зелёный, Девушка (разные эмоции). */
export const CharSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#f6dcc0" }}>
    <svg width={1600} height={1100} viewBox="0 0 1600 1100">
      <g transform="translate(0 60) scale(0.6)">
        <Kid kind="Z" x={250} y={1650} mood="happy" />
        <Kid kind="G" x={750} y={1650} mood="smug" gesture="raise" />
        <Kid kind="G" x={1250} y={1650} mood="shock" />
        <Kid kind="G" x={1750} y={1650} mood="happy" gesture="point" />
        <Kid kind="Z" x={2250} y={1650} mood="worried" prop="pizza" gesture="hold" />
      </g>
    </svg>
  </AbsoluteFill>
);
