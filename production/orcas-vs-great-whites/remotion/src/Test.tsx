import React from "react";
import { AbsoluteFill } from "remotion";
import { Orca, Shark, Seal } from "./painted";
import { Ocean, At } from "./ui";

export const Test: React.FC = () => (
  <AbsoluteFill>
    <Ocean>
      <At x={620} y={330}><Shark w={900} /></At>
      <At x={1400} y={760}><Orca w={900} fin="starboard" /></At>
      <At x={1450} y={250}><Orca w={500} fin="tall" mouthOpen={8} /></At>
      <At x={500} y={800}><Shark w={600} teeth mouthOpen={6} scared /></At>
      <At x={1000} y={560}><Seal w={260} /></At>
    </Ocean>
  </AbsoluteFill>
);
