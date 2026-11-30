import React from "react";
import { Ocean, At, Title, Counter, Label } from "./ui";
import { Orca, Shark, Seal, Penguin, Stick, Boat, Heli, Car } from "./animals";
export const Test: React.FC = () => (
  <Ocean>
    <Title>What scares a great white?</Title>
    <At x={400} y={380}><Orca w={500} /></At>
    <At x={1000} y={380}><Orca w={420} fin="port" /></At>
    <At x={1500} y={380}><Orca w={420} fin="starboard" mask /></At>
    <At x={450} y={720}><Shark w={520} crown /></At>
    <At x={1050} y={720}><Shark w={420} xray liver={0} /></At>
    <At x={1550} y={700}><Seal w={220} /></At>
    <At x={1550} y={900}><Penguin w={60} /></At>
    <At x={1700} y={900}><Stick h={140} /></At>
    <At x={200} y={960}><Boat w={240} /></At>
    <At x={600} y={960}><Heli w={240} /></At>
    <At x={1000} y={960}><Car w={200} /></At>
    <Counter label="CARCASSES" value="5" />
    <Label x={300} y={230}>Port ←</Label>
  </Ocean>
);
