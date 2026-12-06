// Scene registry: one component per script.json id. Replace the demo scenes with the project's own.
import React from 'react';
import { Hero, Woman } from '../lib/Person';
import { Crowd } from '../lib/Crowd';
import { InBed } from '../lib/InBed';
import { W, P, Sky, Moon, Sun, Buildings, Ground, Road, Room, Window, Car, StreetLamp, Badge, ease } from '../lib/World';

export type SceneProps = { f: number; d: number };

// s01: bedroom at night, hero asleep (lying pose), wakes up at 60%
const Bedroom: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Room wall="#2f4b55" floor="#6b4a3a" />
    <Window x={1180} y={210} w={300} h={300} sky="#1d2246" moon />
    <InBed f={f} x={420} y={840} eyes={f > d * 0.6 ? 'wide' : 'closed'} snore={f < d * 0.6} />
    <Badge x={960} y={110} title="TUESDAY" value="7:12 AM" frame={f} start={4} />
  </g>
);

// s02: dusk street — clouds, buildings, road with traffic, people walking on the pavement
const Street: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Sky colors={P.dusk} id="demoSky" frame={f} />
    <Sun x={1500} y={330} r={70} />
    <Buildings y={760} color="#3b3157" seed={21} lit={0.5} />
    <Ground y={760} color="#4a3f5e" />
    {[200, 900, 1600].map((x) => <StreetLamp key={x} x={x} y={800} on={false} />)}
    <Road y={830} h={170} frame={f} speed={10} />
    <Car x={((f * 8) % 2600) - 400} y={930} truck color="#d9a441" />
    <Car x={((f * 11 + 1000) % 2600) - 400} y={985} color="#4fa3a5" />
    <Woman seed={3} x={300 + f * 2.2} y={810} frame={f} walk={1} scale={0.7} />
    <Hero x={1500 - f * 2.4} y={812} frame={f} walk={1} facing={-1} scale={0.72} arms="hold" holding="coffee" />
    <Crowd frame={f} count={0} x0={0} x1={W} y={0} />
    <Badge x={960} y={110} title="6 MONTHS LATER" frame={f} start={4} />
  </g>
);

// screen-space layer over the whole video (captions, counters, end card); see production/pizza-billion for a full example
export const Overlay: React.FC = () => null;

export const MAP: Record<string, React.FC<SceneProps>> = { s01: Bedroom, s02: Street, default: Street };
// keep tree-shakers honest
void Moon; void ease;
