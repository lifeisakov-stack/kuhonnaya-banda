import React from "react";
import { AbsoluteFill } from "remotion";
import { VOrca as Orca, VSeal as Seal, VShark as Shark } from "./animals";

export type SpriteProps = { kind: string };
/** single animal, static, on transparent background — source for painted sprites */
export const Sprite: React.FC<SpriteProps> = ({ kind }) => {
  const W = 1700;
  const node = (() => {
    switch (kind) {
      case "shark": return <Shark w={W} speed={0} scars lit={0.6} />;
      case "shark_open": return <Shark w={W} speed={0} scars teeth mouthOpen={7} lit={0.6} />;
      case "orca_tall": return <Orca w={W} speed={0} fin="tall" lit={0.6} />;
      case "orca_female": return <Orca w={W} speed={0} fin="female" lit={0.6} />;
      case "orca_port": return <Orca w={W} speed={0} fin="port" lit={0.6} />;
      case "orca_starboard": return <Orca w={W} speed={0} fin="starboard" lit={0.6} />;
      case "orca_open_female": return <Orca w={W} speed={0} fin="female" mouthOpen={8} lit={0.6} />;
      case "orca_open_starboard": return <Orca w={W} speed={0} fin="starboard" mouthOpen={8} lit={0.6} />;
      case "seal": return <Seal w={W} speed={0} />;
      default: return null;
    }
  })();
  return <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>{node}</AbsoluteFill>;
};
