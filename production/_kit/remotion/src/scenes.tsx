import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P, lin } from "./lib";
import { Bean } from "./Bean";
import { Bg, Clouds, Ground, Hills, Hut, Church, Wheat, Rain, Cow, Pig, Goose, Water, Spruce, Birch } from "./env";
import { Stage, Shots, Slam, TypeCard, Label } from "./overlays";
import { C, Skit, Village, Fields, cuts } from "./skit";

/** DEMO episode — replace with your own scenes. N[i] = narration line i, SK[name] = dialogue skit. */
export const N: Record<number, C> = {
  0: ({ d }) => <TypeCard text="Once upon a time… {you}" d={d} />,
  1: ({ d }) => { const f = useCurrentFrame(); const c = cuts(d, 2); return (<><Shots shots={[
    [0, <Stage d={c[1]} cam={[960, 600, 1, 1100, 640, 1.15]}><Village /><Bean x={700 + lin(f, 0, c[1]) * 400} y={1010} s={0.9} walk seed={1} /><Pig x={1450} y={900} s={0.5} /></Stage>],
    [c[1], <Stage d={d} start={c[1]} cam={[960, 700, 1.2, 960, 720, 1.3]}><Fields><Bean x={760} y={1000} s={1} mood="happy" moods={[[c[1] + 30, "shock"]]} prop="sickle" /><Cow x={1300} y={880} s={0.6} walk={false} /></Fields></Stage>]]} />
    <Slam text="Year {1340}" at={c[1] + 10} y={110} /></>); },
  2: ({ d }) => (<><Stage d={d} cam={[960, 640, 1.05, 1000, 660, 1.15]}><Bg v="grey" /><Clouds dark /><Hills col="#7d806a" /><Ground col="#8a8a6a" y={800} /><Hut x={400} y={900} cross={1} smoke={false} /><Church x={1500} y={880} s={0.65} />
    <Bean x={900} y={1010} s={1} mood="scared" seed={3} /><Rain n={90} op={0.35} /></Stage><Label text="RAIN · SPLASHES · FEAR" x={960} y={130} color="#f3e6c6" /></>),
  3: ({ d }) => (<Stage d={d} cam={[960, 700, 1.1, 960, 700, 1.2]}><Bg v="sky" /><Clouds /><Hills /><Ground y={800} /><Water y={980} h={100} /><Spruce x={200} y={820} seed={1} /><Birch x={1700} y={820} seed={2} />
    {[0, 1, 2].map((i) => <Goose key={i} x={700 + i * 160} y={900} s={0.8} seed={i} />)}<Bean x={1300} y={1000} s={0.9} mood="happy" gesture="wave" enter={6} /></Stage>),
};
export const SK: Record<string, C> = {
  skitDemo: (p) => <Skit {...p} bg={<><Bg v="sky" /><Clouds /><Ground y={850} /><Hut x={300} y={900} /></>}
    L={{ id: "lord", x: 620, y: 1010, s: 1.25, acc: "hat", hood: "#5a2a4a", mood: "smug" }} R={{ id: "you", x: 1300, y: 1010, s: 1.25, mood: "happy" }}
    act={[["smug", "point", "shock", "handsUp"], ["angry", "shrug", "smug", "cross"]]} end={["R", "sad", "facepalm"]} />,
};
void AbsoluteFill; void P; void Wheat;
