import React from "react";
import { AbsoluteFill } from "remotion";
import { Orca, Shark } from "./animals";
import { FONT, C } from "./theme";

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 68% 55%, #15485c 0%, #050b0e 68%)" }}>
    <div style={{ position: "absolute", left: 900, top: 170, scale: "-1 1" }}>
      <Orca w={1300} fin="starboard" speed={0} mouthOpen={14} />
    </div>
    <div style={{ position: "absolute", left: 870 - 260, top: 660 - 130, rotate: "-70deg", filter: "saturate(0.7) drop-shadow(0 10px 30px rgba(0,0,0,0.6))" }}>
      <Shark w={520} speed={0} scared />
    </div>
    <div style={{ position: "absolute", left: 56, top: 250, fontFamily: FONT, fontWeight: 900, lineHeight: 0.9, letterSpacing: -3, textShadow: "0 10px 34px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 178, color: "#f4f4f2" }}>2 ORCAS</div>
      <div style={{ fontSize: 178, color: C.red }}>SHARK</div>
      <div style={{ fontSize: 178, color: C.red }}>KILLERS</div>
    </div>
  </AbsoluteFill>
);
