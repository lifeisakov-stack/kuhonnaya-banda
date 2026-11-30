import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P, W, osc, lin, prog, springIn, rnd } from "./lib";
import { Bean, BeanProps, Gesture, Mood } from "./Bean";
import { Bg, Clouds, Ground, Hills, Hut, Church, Manor, Windmill, Wheat, Rain, Fire, Cradle, HutInterior, GBMap, Scroll, Coin, CoinArc, Ship, Pig, Cow, Pot, Smoke, Spruce, Birch, Oak, Water, Goose } from "./env";
import { Stage, Shots, Slam, TypeCard, Bubble, Label, CamStage } from "./overlays";
import { Poof } from "./fx";

export type Line = { who: string; text: string; from: number; to: number; amp?: number[] };
export type SceneProps = { d: number; lines?: Line[] };
type C = React.FC<SceneProps>;
const cuts = (d: number, n: number) => Array.from({ length: n }, (_, i) => Math.round((d * i) / n));

/* ---------------- reusable compositions ---------------- */
const Village: React.FC<{ grey?: boolean; crosses?: number; smoke?: boolean; dead?: boolean }> = ({ grey, crosses = 0, smoke = true, dead }) => (<>
  <Bg v={grey ? "grey" : "sky"} /><Clouds n={6} dark={grey} />
  <Hills col={grey ? "#7d806a" : "#98a065"} />
  <Ground col={grey ? "#8a8a6a" : dead ? "#7a8450" : P.grass} y={760} />
  {[60, 600, 1310, 1860].map((x, i) => i % 2 ? <Birch key={x} x={x} y={800} s={1.1} seed={i} /> : <Spruce key={x} x={x} y={800} s={1.2} seed={i} col={grey ? "#4d5a4c" : undefined} />)}
  {[1, 3, 0, 2].map((i) => <Hut key={i} x={250 + i * 480} y={i % 2 ? 830 : 900} s={0.85} cross={Math.max(0, Math.min(1, crosses * 4 - i))} smoke={smoke && !grey} />)}
</>);
const Fields: React.FC<{ dead?: boolean; grey?: boolean; children?: React.ReactNode }> = ({ dead, grey, children }) => (<>
  <Bg v={grey ? "grey" : "sky"} /><Clouds n={5} dark={grey} /><Hills col={grey ? "#7d806a" : "#a8a86a"} />
  <Birch x={120} y={720} s={0.9} seed={2} /><Oak x={1800} y={720} s={0.8} seed={4} col={grey ? "#5f6a55" : undefined} />
  <path d="M0 700 Q480 680 960 700 T1920 690 V1080 H0Z" fill={dead ? "#6f7a45" : "#c9a85a"} stroke={P.ink} strokeWidth={5} />
  <Wheat dead={dead} />{children}
</>);

/** Acting per line: [speakerMood, speakerGesture, listenerMood, listenerGesture]. Listener reacts mid-line. */
type Act = [Mood?, Gesture?, Mood?, Gesture?];
type Who = BeanProps & { id: string };

/** Dialogue skit: one continuous camera that whips to the speaker on each line, listener reacts in the middle
 *  of the line, punch-in on the punchline, final close-up on the reaction. */
const Skit: React.FC<SceneProps & { bg: React.ReactNode; L: Who; R: Who; extra?: React.ReactNode; act?: Act[]; end?: ["L" | "R", Mood, Gesture?] }> = ({ d, lines = [], bg, L, R, extra, act = [], end }) => {
  const f = useCurrentFrame();
  const side = (who: string) => (who === L.id ? "L" : "R");
  const tl: Record<"L" | "R", { moods: [number, Mood][]; gestures: [number, Gesture][] }> = { L: { moods: [], gestures: [] }, R: { moods: [], gestures: [] } };
  const shakes: number[] = [];
  lines.forEach((l, i) => {
    const sp = side(l.who), ls = sp === "L" ? "R" : "L";
    const [sm, sg, lm, lg] = act[i] || [];
    const mid = Math.round(l.from + (l.to - l.from) * 0.55);
    if (sm) tl[sp].moods.push([l.from - 2, sm]);
    tl[sp].gestures.push([l.from - 2, sg || "auto"]);
    tl[sp].gestures.push([l.to + 4, "auto"]);
    if (lm) { tl[ls].moods.push([mid, lm]); if (lm === "shock" || lm === "angry") shakes.push(mid + 2); }
    if (lg) tl[ls].gestures.push([mid, lg]);
  });
  const last = lines[lines.length - 1];
  const endAt = last ? last.to + 3 : d;
  if (end) { tl[end[0]].moods.push([endAt, end[1]]); if (end[2]) tl[end[0]].gestures.push([endAt, end[2]]); if (end[1] === "shock" || end[1] === "angry") shakes.push(endAt + 2); }
  const speaking = lines.find((l) => f >= l.from && f <= l.to);
  const lip = speaking?.amp ? (speaking.amp[f - speaking.from] ?? 0) : undefined;
  const camX = (sd: "L" | "R") => (sd === "L" ? L.x + 140 : R.x - 140);
  const keys: [number, number, number, number, number?][] = [[0, 960, 600, 1.02]];
  lines.forEach((l, i) => {
    const sd = side(l.who);
    const isLast = i === lines.length - 1 && lines.length > 1;
    keys.push([Math.max(1, l.from - 8), camX(sd), 700, 1.35, 9]);
    if (isLast) keys.push([Math.round(l.from + (l.to - l.from) * 0.45), camX(sd) + (sd === "L" ? -60 : 60), 720, 1.62, 5]);
  });
  if (end && d - endAt > 10) { const x = end[0] === "L" ? L.x : R.x; keys.push([endAt, x, 760, 1.75, 6]); }
  return (<AbsoluteFill>
    <CamStage keys={keys} shakes={shakes}>
      {bg}
      <Bean {...L} react={false} moods={tl.L.moods} gestures={tl.L.gestures} talking={speaking?.who === L.id} mouth={lip} />
      <Bean {...R} react={false} facing={-1} moods={tl.R.moods} gestures={tl.R.gestures} talking={speaking?.who === R.id} mouth={lip} />
      {extra}
    </CamStage>
    {lines.map((l, i) => <Bubble key={i} text={l.text} from={l.from} to={l.to} x={l.who === L.id ? 140 : 1080} y={110} tail={l.who === L.id ? "left" : "right"} />)}
  </AbsoluteFill>);
};

/* ---------------- narration beats ---------------- */
export const N: Record<number, C> = {
  0: ({ d }) => { const f = useCurrentFrame(); const c = cuts(d, 3); return <Shots flash shots={[
    [c[0], <Stage d={c[1]} cam={[1300, 600, 1.15, 900, 620, 1.25]}><Bg v="night" />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 3) * 420} r={2 + rnd(i + 5) * 2} fill="#f6efd4" opacity={0.5 + osc(f, 30, 0.4, i * 7)} />)}<circle cx={1600} cy={170} r={60} fill="#f6efd4" /><Hills col="#2c2a26" /><Ground col="#1f1c18" y={780} />{[0, 1, 2].map((i) => <g key={i}><Hut x={300 + i * 520} y={880} s={1.05} smoke={false} glow={1} /></g>)}<rect width={1920} height={1080} fill="#0a0d18" opacity={0.45} /><Bean x={1750 - lin(f, 0, c[1]) * 700} y={1000} s={1.1} acc="doctor" hood="#111" mood="angry" walk facing={-1} seed={4} prop="cane" /><Rain n={50} op={0.2} /></Stage>],
    [c[1], <Stage d={c[2]} start={c[1]} cam={[960, 560, 1, 1180, 780, 1.9]}><HutInterior><Cradle x={1180} y={900} s={1.25} /></HutInterior></Stage>],
    [c[2], <Stage d={d} start={c[2]} cam={[1385, 380, 2.2, 1385, 400, 2.7]} shakeAt={c[2] + 4}><HutInterior doctor={1}><Cradle x={1180} y={900} s={1.25} mood="scared" /></HutInterior></Stage>]]} />; },
  1: ({ d }) => (<><Stage d={d} cam={[1180, 780, 1.9, 1180, 760, 2.2]}><HutInterior><Cradle x={1180} y={900} s={1.25} mood="scared" /></HutInterior></Stage><Slam text="It's being a {baby}." at={Math.round(d * 0.55)} y={110} /></>),
  2: ({ d }) => { const f = useCurrentFrame(); return (<AbsoluteFill><Stage d={d} cam={[960, 560, 1, 960, 560, 1.05]}><Bg v="parch" /><g transform={`translate(0 ${(1 - springIn(f, 6, 20)) * 400})`}><Bean x={960} y={1000} s={1.3} hourglass mood="happy" seed={3} gestures={[[Math.round(d * 0.5), "wave"]]} moods={[[Math.round(d * 0.5), "happy"]]} /></g></Stage>
    <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: "Fraunces, serif", fontStyle: "italic", fontWeight: 900, fontSize: 72, color: P.ink, opacity: lin(f, 4, 14) }}>Once upon a time… there was</div>
    <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center", fontFamily: "Fraunces, serif", fontWeight: 900, fontSize: 140, color: P.red, scale: String(springIn(f, Math.round(d * 0.5), 14)) }}>you.</div></AbsoluteFill>); },
  3: ({ d }) => { const c = cuts(d, 2); return (<><Shots shots={[
    [0, <Stage d={c[1]} cam={[500, 560, 1.15, 1400, 560, 1.15]}><Bg v="sky" /><Clouds n={6} /><Hills /><rect x={0} y={700} width={W} height={380} fill="#c9a85a" /><Water y={705} h={60} /><Wheat y={780} n={50} /><Spruce x={360} y={770} s={0.9} seed={1} /><Birch x={1050} y={780} s={0.9} seed={3} /><Church x={560} y={760} s={0.6} /><Manor x={1300} y={780} s={0.55} hl /><Windmill x={1760} y={760} s={0.9} /><Hut x={180} y={900} s={0.8} /><Hut x={900} y={960} s={0.8} /></Stage>],
    [c[1], <Stage d={d} start={c[1]} cam={[1300, 600, 1.6, 1300, 600, 1.8]}><Bg v="sky" /><Clouds n={6} /><Hills /><rect x={0} y={700} width={W} height={380} fill="#c9a85a" /><Manor x={1300} y={780} s={0.55} hl /><Bean x={1300} y={980} s={0.7} acc="hat" hood="#5a2a4a" mood="smug" /></Stage>]]} />
    <Label text="THE LORD OF THE MANOR" x={960} y={120} at={c[1] + 4} /></>); },
  4: ({ d }) => { const f = useCurrentFrame(); const links = Math.floor(lin(f, 4, d * 0.5) * 14); return (<Stage d={d} cam={[960, 640, 1, 960, 600, 1.08]}><Bg v="parch" /><Ground col="#c7b07a" y={860} /><Hut x={330} y={900} s={1.1} smoke={false} /><Manor x={1560} y={900} s={0.55} />
    {Array.from({ length: links }, (_, i) => <ellipse key={i} cx={470 + i * 62} cy={820 - Math.sin((i / 13) * Math.PI) * 90} rx={30} ry={18} fill="none" stroke="#555" strokeWidth={10} />)}
    <Bean x={480} y={1000} s={0.75} mood="happy" moods={[[Math.round(d * 0.5), "shock"], [Math.round(d * 0.5) + 26, "sad"]]} /><Scroll x={960} y={300} w={780} h={360} title="MERCHET" sub="a fee to let your daughter marry" open={prog(f, d * 0.45, d * 0.65)} seal={false} /></Stage>); },
  5: ({ d }) => { const f = useCurrentFrame(); const gone = [1, 4, 7, 9]; return (<><Stage d={d} cam={[960, 600, 1, 960, 620, 1.08]}><Bg v="night" />
    {Array.from({ length: 10 }, (_, i) => { const k = gone.indexOf(i); const tk = k < 0 ? 99999 : Math.round(d * 0.25 + k * 14); return <g key={i}>{f < tk + 4 && <Bean x={240 + i * 160} y={900} s={0.95} age="kid" seed={i} mood="happy" moods={k < 0 ? undefined : [[tk - 16, "scared"]]} />}<Poof x={240 + i * 160} y={800} t={f - tk} /></g>; })}</Stage>
    <Slam text="1 in 4 · {before age 5}" at={6} y={150} /></>); },
  6: ({ d }) => { const f = useCurrentFrame(); const marks: [string, string][] = [["31", "AT BIRTH"], ["~42", "IF YOU REACH 10"], ["~52", "IF YOU REACH 30"]]; const t = lin(f, d * 0.15, d * 0.85) * 2;
    return (<Stage d={d} cam={[960, 560, 1, 960, 560, 1.06]}><Bg v="parch" />
      <text x={960} y={250} fontSize={64} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>Average life expectancy is a trick</text>
      <path d="M260 600 H1660" stroke={P.ink} strokeWidth={12} strokeLinecap="round" />
      {marks.map(([n, l], i) => { const x = 360 + i * 600; const on = t >= i - 0.05; return <g key={i} opacity={on ? 1 : 0.25}><circle cx={x} cy={600} r={on ? 28 : 18} fill={i === Math.round(Math.min(2, t)) ? P.red : P.ink} /><text x={x} y={520} fontSize={92} textAnchor="middle" fill={i === 0 ? P.ink : P.red} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>{n}</text><text x={x} y={690} fontSize={34} textAnchor="middle" fill={P.ink} style={{ fontFamily: "system-ui", fontWeight: 800, letterSpacing: 3 }}>{l}</text></g>; })}
      <Bean x={360 + Math.min(2, t) * 600} y={560} s={0.35} walk seed={2} /></Stage>); },
  7: ({ d }) => { const f = useCurrentFrame(); const x = 200 + lin(f, 0, d) * 900; return (<Stage d={d} cam={[x + 300, 700, 1.3, x + 300, 700, 1.3]}><Bg v="sky" /><Clouds /><Hills /><Ground y={760} />
    <Bean x={x} y={940} s={0.9} age="kid" walk prop="stick" seed={4} />
    {[0, 1, 2, 3].map((i) => <Goose key={i} x={x + 260 + i * 150} y={880 + (i % 2) * 40} s={0.9} seed={i} />)}<Water y={1000} h={90} /><Spruce x={1700} y={780} s={1} seed={2} /><Birch x={150} y={790} seed={5} /></Stage>); },
  8: ({ d }) => { const c = cuts(d, 3); const f = useCurrentFrame(); return <Shots flash shots={[
    [c[0], <Stage d={c[1]} cam={[900, 700, 1.4, 960, 700, 1.5]}><Fields /><Bean x={800} y={980} s={0.9} age="kid" mood="angry" prop="stick" />{[0, 1, 2].map((i) => <path key={i} d={`M${1000 + i * 90 + f * 6} ${400 - i * 40 - f * 2} q20 -16 40 0 q20 -16 40 0`} stroke={P.ink} strokeWidth={6} fill="none" />)}</Stage>],
    [c[1], <Stage d={c[2]} start={c[1]} cam={[600, 700, 1.3, 1300, 700, 1.3]}><Bg v="sky" /><Clouds /><Ground y={780} /><Bean x={500 + (f - c[1]) * 9} y={960} s={0.9} age="kid" walk mood="sad" seed={5} /><g transform={`translate(${620 + (f - c[1]) * 9} ${850})`}><path d="M0 0 H70 L58 70 H12Z" fill="#8a5a33" stroke={P.ink} strokeWidth={6} /></g></Stage>],
    [c[2], <Stage d={d} start={c[2]} cam={[960, 760, 1.5, 960, 760, 1.6]}><Fields /><Bean x={960} y={1000} s={1} age="kid" prop="sickle" mood="angry" seed={7} /></Stage>]]} />; },
  9: ({ d }) => { const f = useCurrentFrame(); const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT"]; const lordDays = [1, 3, 5]; return (<><Stage d={d} cam={[960, 640, 1, 960, 640, 1.05]}><Bg v="parch" />
    {days.map((x, i) => { const k = lordDays.indexOf(i); const flip = k < 0 ? 0 : lin(f, d * 0.2 + k * 10, d * 0.2 + k * 10 + 8); return <g key={i} transform={`translate(${290 + i * 230} 520)`}><g transform={`translate(100 0) scale(${Math.abs(1 - flip * 2) || 0.05} 1) translate(-100 0)`}><rect width={200} height={290} rx={16} fill={flip > 0.5 ? P.red : "#e3cfa0"} stroke={P.ink} strokeWidth={7} /><text x={100} y={74} fontSize={40} textAnchor="middle" fill={flip > 0.5 ? "#fff" : P.ink} style={{ fontFamily: "system-ui", fontWeight: 900 }}>{x}</text><text x={100} y={190} fontSize={36} textAnchor="middle" fill={flip > 0.5 ? "#fff" : P.ink} style={{ fontFamily: "system-ui", fontWeight: 900 }}>{flip > 0.5 ? "LORD" : "YOU"}</text></g></g>; })}</Stage>
    <Slam text="3 days a week. {Unpaid.}" at={Math.round(d * 0.55)} y={120} /></>); },
  10: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 620, 1, 960, 620, 1.06]}><Bg v="parch" /><Ground col="#c7b07a" y={900} />
    <g transform="translate(560 900)"><path d="M-160 0 C-190 -220 -100 -330 0 -330 C100 -330 190 -220 160 0Z" fill="#c9a85a" stroke={P.ink} strokeWidth={8} /><path d="M-40 -330 Q0 -380 40 -330" fill="none" stroke={P.ink} strokeWidth={8} /></g>
    <Church x={1500} y={900} s={0.65} />
    {Array.from({ length: 10 }, (_, i) => { const t = i === 9 ? lin(f, d * 0.35, d * 0.75) : 0; return <circle key={i} cx={760 + i * 50 + t * 520} cy={600 - Math.sin(t * Math.PI) * 220 + (i % 3) * 10} r={22} fill={i === 9 ? P.red : "#e8cf8a"} stroke={P.ink} strokeWidth={5} />; })}</Stage>
    <Slam text="The church takes {1/10}" at={8} y={110} /></>); },
  11: ({ d }) => <TypeCard text="What do you {eat?}" d={d} />,
  12: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 640, 1, 960, 600, 1.12]}><Bg v="warm" /><Pot x={960} y={720} drop={lin(f, 0, d * 0.7)} /></Stage><Label text="OATS · PEAS · BEANS · CABBAGE" x={960} y={140} color="#f3e6c6" /></>); },
  13: ({ d }) => (<Stage d={d} cam={[900, 660, 1.1, 1000, 660, 1.25]}><Bg v="sky" /><Clouds /><Hills /><Ground y={780} /><Oak x={200} y={790} s={0.9} seed={1} /><Spruce x={1750} y={790} s={1} seed={3} /><Pig x={1060} y={880} s={0.9} /><g transform="translate(1420 560)"><rect x={-120} y={-56} width={240} height={96} fill="#d9c08c" stroke={P.ink} strokeWidth={7} /><rect x={-7} y={40} width={14} height={140} fill="#6b4a2a" /><text x={0} y={14} fontSize={58} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>Agnes</text></g><Bean x={560} y={980} s={0.85} age="kid" mood="happy" seed={8} gestures={[[20, "present"]]} /></Stage>),
  14: ({ d }) => { const f = useCurrentFrame(); const c = cuts(d, 2); return (<><Shots flash shots={[
    [0, <Stage d={c[1]} cam={[960, 600, 1.1, 960, 600, 1.2]}><rect width={W} height={1080} fill={["#a9c2c6", "#d8c38a", "#c48a4a", "#9aa8b0"][Math.min(3, Math.floor(lin(f, 0, c[1]) * 4))]} /><Clouds /><Hills /><rect x={0} y={700} width={W} height={380} fill={["#c9a85a", "#d6b45e", "#a8743a", "#c8ccc8"][Math.min(3, Math.floor(lin(f, 0, c[1]) * 4))]} /><Wheat /></Stage>],
    [c[1], <Stage d={d} start={c[1]} cam={[1100, 620, 1.1, 1300, 680, 1.35]}><Bg v="grey" /><Clouds dark /><rect y={680} width={W} height={400} fill="#5d7a86" /><Ship x={700} rats={lin(f, c[1] + 10, d)} /></Stage>]]} />
    <Label text="SUMMER 1348" x={960} y={130} at={c[1] + 2} color="#f3e6c6" /></>); },
  15: ({ d }) => <TypeCard text="The great {pestilence}" d={d} />,
  16: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1000, 600, 1, 1050, 650, 1.15]}><Bg v="parch" /><GBMap stain={lin(f, 0, d * 0.9)} /></Stage>); },
  17: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[300, 700, 1.4, 1600, 700, 1.4]}><Village grey crosses={lin(f, 0, d * 0.85)} smoke={false} />{[0, 1, 2].map((i) => <path key={i} d={`M${(200 + i * 500 + f * 5) % 2000} ${260 + i * 50} q20 -18 40 0 q20 -18 40 0`} stroke="#111" strokeWidth={6} fill="none" />)}<Rain n={60} op={0.25} /></Stage>); },
  18: ({ d }) => { const f = useCurrentFrame(); const red = [1, 4, 7]; return (<><Stage d={d} cam={[960, 640, 1, 960, 660, 1.08]}><Bg v="night" />
    {Array.from({ length: 9 }, (_, i) => { const k = red.indexOf(i); const on = k >= 0 && f > d * 0.2 + k * 10; return <Bean key={i} x={300 + i * 165} y={950} s={0.72} hood={on ? P.red : P.hood} mood={on ? "sad" : "scared"} seed={i} opacity={on ? 0.85 : 1} />; })}</Stage>
    <Slam text="1 in 3 · {England} · 1348–1350" at={6} y={140} size={104} /></>); },
  19: ({ d }) => (<Stage d={d} cam={[960, 700, 1.2, 960, 720, 1.35]}><Bg v="black" /><path d="M760 0 L1160 0 L1400 1080 L520 1080Z" fill="#f3e6c6" opacity={0.1} /><Cradle x={960} y={960} baby={false} /></Stage>),
  20: ({ d }) => (<><Stage d={d} cam={[960, 700, 1, 960, 640, 1.25]}><Bg v="night" /><Bean x={960} y={1260} s={2.4} age="kid" mood="scared" seed={9} gestures={[[Math.round(d * 0.4), "handsUp"]]} /></Stage><Slam text="What happens {next?}" at={Math.round(d * 0.4)} y={150} /></>),
  21: ({ d }) => (<Stage d={d} cam={[600, 640, 1.2, 1300, 640, 1.2]}><Fields dead grey><g transform="translate(1300 800) rotate(-12)"><path d="M0 0 L200 0 L170 44 L30 44Z" fill="#6b4a2a" stroke={P.ink} strokeWidth={6} /></g></Fields></Stage>),
  22: ({ d }) => { const c = cuts(d, 2); return <Shots flash shots={[
    [0, <Stage d={c[1]} cam={[960, 600, 1, 960, 600, 1.05]}><Fields><Bean x={520} y={1000} s={0.9} acc="hat" hood="#5a2a4a" mood="shock" lookX={-1} /></Fields></Stage>],
    [c[1], <Stage d={d} start={c[1]} cam={[1400, 700, 1.5, 1400, 700, 1.7]}><Fields><path d="M1280 0 L1480 0 L1560 1080 L1240 1080Z" fill="#fff6d0" opacity={0.35} /><Bean x={1400} y={1000} s={1} prop="sickle" mood="smug" /></Fields></Stage>]]} />; },
  23: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 700, 1.05, 1100, 700, 1.1]}><Bg v="sky" /><Clouds /><Ground y={800} /><Hut x={200} y={900} s={0.9} /><Hut x={1720} y={900} s={0.9} />
    {[0, 1, 2, 3].map((i) => <Bean key={i} x={420 + i * 180 + lin(f, 0, d) * 600} y={1000} s={0.8} walk seed={i * 3} mood="happy" gesture={i % 2 ? "cheer" : "auto"} />)}
    <CoinArc from={[500, 900]} to={[1600, 820]} start={6} dur={30} n={8} /></Stage><Slam text="{+60%}" at={Math.round(d * 0.5)} y={120} size={190} /></>); },
  24: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 560, 1, 960, 560, 1.06]}><Bg v="parch" /><rect x={160} y={300} width={360} height={700} fill="#7a2a2a" stroke={P.ink} strokeWidth={8} rx={20} /><Bean x={340} y={980} s={1.1} acc="crown" hood="#7a2a4a" mood="smug" talking={f < d * 0.6} gestures={[[0, "point"], [Math.round(d * 0.6), "cross"]]} moods={[[Math.round(d * 0.6), "smug"]]} /><Scroll x={1180} y={540} w={900} h={640} title="STATUTE OF" sub="LABOURERS · 1351" open={prog(f, 6, 26)} /><text x={1180} y={740} fontSize={40} textAnchor="middle" fill={P.red} opacity={lin(f, 30, 40)} style={{ fontFamily: "system-ui", fontWeight: 900, letterSpacing: 3 }}>WAGES FROZEN · NO LEAVING</text></Stage>); },
  25: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 640, 1.05, 960, 640, 1.15]}><Bg v="sky" /><Clouds /><Ground col="#b8a070" y={800} /><Bean x={700} y={1000} s={0.95} mood="happy" seed={1} moods={[[Math.round(d * 0.6), "shock"]]} gestures={[[0, "present"], [Math.round(d * 0.6), "auto"]]} /><g transform="translate(820 520)"><rect x={-10} y={0} width={14} height={200} fill="#6b4a2a" /><rect x={-150} y={-90} width={290} height={100} fill="#f3e6c6" stroke={P.ink} strokeWidth={6} /><text x={-5} y={-22} fontSize={54} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>a raise?</text></g><Bean x={1700 - lin(f, 0, d) * 420} y={1000} s={1.05} acc="helmet" hood="#5a5a6a" prop="spear" walk facing={-1} mood="angry" /></Stage>); },
  26: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 660, 1.1, 960, 660, 1.2]}><Village grey crosses={1} smoke={false} /><Bean x={960} y={1000} s={1.05} acc="helmet" hood="#5a5a6a" prop="spear" mood="shock" lookX={osc(f, 30, 1)} facing={osc(f, 60, 1) > 0 ? 1 : -1} gestures={[[Math.round(d * 0.3), "shrug"]]} /><text x={1040} y={640} fontSize={120} fill={P.ink} style={{ fontFamily: "Anton" }} opacity={lin(f, d * 0.3, d * 0.4)}>?</text></Stage>); },
  27: ({ d }) => { const f = useCurrentFrame(); const t = lin(f, 0, d); const age = t < 0.33 ? "kid" : "adult"; const s = 0.8 + t * 0.35; return (<Stage d={d} cam={[960, 700, 1.2, 960, 680, 1.25]}><Bg v="sky" /><Clouds /><Hills /><Ground y={800} /><Bean x={600 + t * 700} y={1000} s={s} age={age} walk={t < 0.66} mood="happy" moods={[[Math.round(d * 0.66), "angry"]]} seed={6} /></Stage>); },
  28: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 560, 1, 960, 560, 1.05]}><Bg v="parch" />{Array.from({ length: 8 }, (_, i) => { const add = i >= 2 && i < 5; const on = !add || f > d * 0.25 + (i - 2) * 12; return <rect key={i} x={180 + i * 200} y={220 + (on ? 0 : 60)} width={170} height={600} fill={add ? P.red : i < 2 ? "#d8bd7a" : "#e3cfa0"} fillOpacity={on ? (add ? 0.8 : 1) : 0} stroke={P.ink} strokeWidth={7} opacity={on ? 1 : 0.2} />; })}</Stage><Label text="+ STRIPS NOBODY IS LEFT TO FARM" x={960} y={930} at={Math.round(d * 0.3)} /></>); },
  29: ({ d }) => { return (<Stage d={d} cam={[900, 660, 1.1, 960, 660, 1.2]}><Bg v="sky" /><Clouds /><Ground y={800} /><Church x={1580} y={880} s={0.7} /><Bean x={620} y={1000} s={1} mood="happy" moods={[[Math.round(d * 0.5) + 4, "sad"]]} /><Bean x={820} y={1000} s={0.95} hood="#9a5a6a" acc="bonnet" seed={4} moods={[[Math.round(d * 0.5) + 10, "shock"]]} /><Bean x={1150} y={1000} s={0.95} acc="hat" hood="#5a5a7a" mood="smug" facing={-1} /><CoinArc from={[700, 860]} to={[1130, 860]} start={Math.round(d * 0.5)} n={1} dur={20} /></Stage>); },
  30: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1000, 600, 1, 1050, 650, 1.12]}><Bg v="parch" /><GBMap stain={lin(f, 0, d) * 0.7} second /></Stage>); },
  31: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 640, 1, 960, 640, 1.06]}><Bg v="night" />{Array.from({ length: 10 }, (_, i) => { const r = (i === 3 || i === 7) && f > d * 0.3; return <Bean key={i} x={240 + i * 160} y={940} s={0.75} age="kid" hood={r ? P.red : P.hood} mood={r ? "sad" : "happy"} seed={i} />; })}</Stage><Slam text="~1 in {5}" at={6} y={150} size={170} /></>); },
  32: ({ d }) => (<Stage d={d} cam={[960, 700, 1.2, 960, 720, 1.3]}><Bg v="warm" /><Fire x={600} y={860} s={0.8} /><Bean x={1000} y={960} s={0.7} age="kid" mood="sad" /><Bean x={1200} y={960} s={0.7} age="kid" mood="sad" seed={3} /><g transform="translate(1420 960)"><rect x={-10} y={-200} width={20} height={200} fill="#6b4a2a" stroke={P.ink} strokeWidth={5} /><rect x={-66} y={-160} width={132} height={20} fill="#6b4a2a" stroke={P.ink} strokeWidth={5} /></g></Stage>),
  33: ({ d }) => { const f = useCurrentFrame(); const t = 1 + lin(f, 0, d * 0.7); return (<Stage d={d} cam={[960, 560, 1, 1100, 560, 1.12]}><Bg v="parch" /><path d="M260 600 H1660" stroke={P.ink} strokeWidth={12} strokeLinecap="round" />{["31", "~42", "~52"].map((n, i) => <g key={i}><circle cx={360 + i * 600} cy={600} r={i === 2 ? 30 : 18} fill={i === 2 ? P.red : P.ink} /><text x={360 + i * 600} y={520} fontSize={92} textAnchor="middle" fill={i ? P.red : P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>{n}</text></g>)}<Bean x={360 + t * 600} y={760} s={0.5} walk={t < 1.99} seed={2} moods={[[Math.round(d * 0.7), "happy"]]} gestures={[[Math.round(d * 0.7), "cheer"]]} /><text x={960} y={260} fontSize={66} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>You made it to 30</text></Stage>); },
  34: ({ d }) => <TypeCard text="{1381}" d={d} size={260} />,
  35: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 660, 1.05, 1050, 660, 1.15]}><Bg v="sky" /><Clouds /><Ground y={800} /><Hut x={420} y={940} s={1.3} /><Bean x={1500 - lin(f, 0, d * 0.5) * 300} y={1000} s={1.05} acc="hat" hood="#3a3a5a" mood="smug" walk={f < d * 0.5} facing={-1} prop="scroll" /><CoinArc from={[700, 900]} to={[1200, 880]} start={Math.round(d * 0.55)} n={5} /></Stage><Slam text="1 shilling · {every person over 15}" at={Math.round(d * 0.35)} y={110} size={96} /></>); },
  36: ({ d }) => { return (<Stage d={d} cam={[960, 640, 1.1, 960, 660, 1.2]}><Bg v="warm" /><g transform="translate(960 620)"><path d="M-160 170 C-190 -60 -100 -160 0 -160 C100 -160 190 -60 160 170Z" fill="#8a5a33" stroke={P.ink} strokeWidth={8} /><path d="M-40 -160 Q0 -210 40 -160" fill="none" stroke={P.ink} strokeWidth={8} /></g><CoinArc from={[960, 600]} to={[1500, 960]} start={6} n={5} dur={22} /><CoinArc from={[960, 600]} to={[420, 960]} start={10} n={4} dur={22} />{Array.from({ length: 6 }, (_, i) => <Coin key={i} x={760 + i * 80} y={980} r={26} spin={i * 5} />)}</Stage>); },
  37: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 680, 1.05, 1200, 680, 1.1]}><Bg v="sky" /><Clouds /><Ground y={800} /><Hut x={220} y={900} s={0.8} /><Hut x={520} y={900} s={0.8} />{[0, 1, 2, 3, 4].map((i) => <Bean key={i} x={700 + i * 140 + lin(f, d * 0.3, d) * 500} y={1000} s={0.8} prop="pitchfork" mood="angry" walk seed={i} />)}{[0, 1].map((i) => <Bean key={i} x={1500 + i * 170 + lin(f, d * 0.2, d) * 700} y={1000} s={0.85} acc="hat" hood="#3a3a5a" mood="scared" walk facing={1} seed={i + 9} />)}</Stage><Label text="FOBBING, ESSEX · 30 MAY 1381" x={960} y={130} color={P.ink} /></>); },
  38: ({ d }) => { const f = useCurrentFrame(); const c = cuts(d, 2); return (<><Shots flash shots={[
    [0, <Stage d={c[1]} cam={[1050, 600, 1, 1100, 650, 1.15]}><Bg v="parch" /><GBMap march={lin(f, 0, c[1])} /></Stage>],
    [c[1], <Stage d={d} start={c[1]} cam={[700, 700, 1.2, 1300, 700, 1.2]}><Bg v="dusk" /><Hills col="#6a5a4a" /><Ground col="#5a4a3a" y={820} />{Array.from({ length: 9 }, (_, i) => <Bean key={i} x={160 + i * 200 + (f - c[1]) * 4} y={1010 + (i % 2) * 20} s={0.8} prop={i % 3 ? "pitchfork" : "torch"} mood="angry" walk seed={i * 2} />)}</Stage>]]} />
    <Slam text="The {peasants'} revolt" at={c[1] + 2} y={110} /></>); },
  39: ({ d }) => (<Stage d={d} cam={[960, 700, 1.1, 960, 700, 1.2]}><Bg v="sky" /><Clouds /><Ground y={800} /><path d="M960 1080 L700 780 M960 1080 L1250 780" stroke="#b8a070" strokeWidth={110} opacity={0.6} /><Smoke x={300} y={700} dark /><Smoke x={360} y={720} dark /><Bean x={960} y={1010} s={1.1} mood="sad" lookX={-1} gestures={[[Math.round(d * 0.5), "shrug"]]} /><Bean x={1500} y={980} s={0.55} age="kid" /><Bean x={1640} y={980} s={0.55} age="kid" seed={3} /><text x={330} y={640} fontSize={44} textAnchor="middle" fill={P.ink} style={{ fontFamily: "system-ui", fontWeight: 900, letterSpacing: 3 }}>← LONDON</text><text x={1570} y={640} fontSize={44} textAnchor="middle" fill={P.ink} style={{ fontFamily: "system-ui", fontWeight: 900, letterSpacing: 3 }}>YOUR FIELD →</text></Stage>),
  40: ({ d }) => <Options d={d} cross={[]} />,
  41: ({ d }) => <Options d={d} cross={[2]} anim={2} />,
  42: ({ d }) => <Options d={d} cross={[2, 0]} anim={0} />,
  43: ({ d }) => (<Stage d={d} cam={[960, 700, 1.15, 1100, 700, 1.25]}><Fields><Smoke x={120} y={640} dark /><Smoke x={180} y={660} dark /><Bean x={1100} y={1000} s={1} prop="sickle" mood="sad" seed={5} /></Fields></Stage>),
  44: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 540, 1, 960, 540, 1.06]} shakeAt={Math.round(d * 0.45)}><Bg v="parch" /><Scroll x={960} y={540} w={820} h={620} title="POLL TAX" seal={false} cross={lin(f, d * 0.3, d * 0.55)} /></Stage>); },
  45: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 540, 1, 960, 500, 1.12]}><Bg v="warm" /><Scroll x={960} y={560} w={760} h={600} title="SERF" sub="property of the lord" seal={false} burn={lin(f, 0, d * 0.9)} /><Fire x={960} y={900} s={0.6} /></Stage>); },
  46: ({ d }) => { const f = useCurrentFrame(); const t = lin(f, 0, d * 0.8) * 3; return (<Stage d={d} cam={[960, 560, 1, 960, 560, 1.05]}><Bg v="parch" /><path d="M260 480 H1660" stroke={P.ink} strokeWidth={12} strokeLinecap="round" />{[["1348", "PLAGUE"], ["1381", "REVOLT"], ["1450", "FEWER SERFS"], ["1500", "SERFDOM FADES"]].map(([n, l], i) => <g key={i} opacity={t >= i - 0.1 ? 1 : 0.25}><circle cx={340 + i * 420} cy={480} r={22} fill={i === 3 ? P.red : P.ink} /><text x={340 + i * 420} y={410} fontSize={70} textAnchor="middle" fill={i === 3 ? P.red : P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>{n}</text><text x={340 + i * 420} y={550} fontSize={30} textAnchor="middle" fill={P.ink} style={{ fontFamily: "system-ui", fontWeight: 800, letterSpacing: 2 }}>{l}</text></g>)}{Array.from({ length: 10 }, (_, i) => { const br = t > i * 0.3; return <ellipse key={i} cx={420 + i * 110 + (br ? (i - 5) * 6 : 0)} cy={780 + (br ? 40 + rnd(i) * 80 : 0)} rx={42} ry={26} fill="none" stroke="#555" strokeWidth={12} opacity={br ? 0.4 : 1} transform={`rotate(${br ? rnd(i) * 90 : 0} ${420 + i * 110} 780)`} />; })}</Stage>); },
  47: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1385, 400, 2.2, 1300, 500, 1.6]}><HutInterior doctor={1 - lin(f, 0, d * 0.8)}><Cradle x={1180} y={900} /></HutInterior></Stage>); },
  48: ({ d }) => (<Stage d={d} cam={[960, 700, 1.15, 1000, 700, 1.25]}><HutInterior><Bean x={1180} y={990} s={1.15} age="old" mood="sleep" react={false} /></HutInterior></Stage>),
  49: ({ d }) => (<><Stage d={d} cam={[960, 640, 1, 960, 660, 1.1]}><Bg v="warm" /><g transform="translate(960 680) scale(3)"><ellipse cx={0} cy={40} rx={80} ry={30} fill="#8a5a33" stroke={P.ink} strokeWidth={3} /><ellipse cx={-62} cy={30} rx={30} ry={22} fill={P.skin} stroke={P.ink} strokeWidth={3} /><ellipse cx={62} cy={30} rx={30} ry={22} fill={P.skin} stroke={P.ink} strokeWidth={3} /><path d="M-80 24 q10 -6 22 0 M-78 36 q10 -6 24 0 M54 24 q10 -6 22 0 M52 36 q10 -6 24 0" stroke="#b8907a" strokeWidth={2} fill="none" /></g></Stage><Slam text="{40} harvests" at={Math.round(d * 0.4)} y={120} size={140} /></>),
  50: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 640, 1.05, 1100, 640, 1.12]}><Bg v="sky" /><Clouds /><Ground y={800} /><Hut x={260} y={900} s={0.9} /><Manor x={1640} y={900} s={0.55} /><Cow x={700 + lin(f, 0, d) * 400} y={880} s={0.8} walk /><Bean x={1130 + lin(f, 0, d) * 400} y={1000} s={0.85} acc="hat" hood="#5a5a7a" walk mood="smug" seed={3} /><Scroll x={960} y={360} w={760} h={300} title="HERIOT" sub="the lord takes your best beast" seal={false} open={prog(f, d * 0.4, d * 0.6)} /></Stage>); },
  51: ({ d }) => (<Stage d={d} cam={[960, 560, 1, 1180, 760, 1.6]}><HutInterior win="dawn"><Cradle x={1180} y={900} mood="sleep" /></HutInterior></Stage>),
  52: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 600, 1.15, 980, 600, 1.25]}><HutInterior win="dawn"><Cradle x={1180} y={900} /><g opacity={lin(f, 4, 20)}>{Array.from({ length: 5 }, (_, i) => <rect key={i} x={560 + i * 120} y={300 - osc(f, 40, 6, i * 9)} width={100} height={150} fill="#d8bd7a" stroke={P.ink} strokeWidth={5} />)}<Coin x={480} y={380} /><Coin x={1200} y={380} spin={9} /></g></HutInterior></Stage>); },
  53: ({ d }) => (<Stage d={d} cam={[960, 640, 1.2, 960, 640, 1.1]}><HutInterior win="dawn" fireX={760}><Cradle x={1240} y={900} /></HutInterior></Stage>),
  54: ({ d }) => { const f = useCurrentFrame(); return (<AbsoluteFill><Stage d={d}><Bg v="parch" /><Bean x={960} y={1000} s={1.3} hourglass seed={3} gestures={[[14, "wave"]]} /></Stage><div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: "Fraunces, serif", fontStyle: "italic", fontWeight: 900, fontSize: 72, color: P.ink, opacity: lin(f, 0, 10) }}>Once upon a time…</div><div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center", fontFamily: "Fraunces, serif", fontWeight: 900, fontSize: 120, color: P.red, scale: String(springIn(f, 14, 14)) }}>that was you.</div></AbsoluteFill>); },
  55: ({ d }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 560, 1, 960, 560, 1.04]}><Bg v="parch" />{[["ROME", "#9a3a3a"], ["VIKINGS", "#3a5a7a"], ["POMPEII", "#5a4a3a"]].map(([t, col], i) => { const s = springIn(f, 4 + i * 8, 14); return <g key={i} transform={`translate(${460 + i * 500} 500) rotate(${(i - 1) * 5}) scale(${s})`}><rect x={-200} y={-250} width={400} height={500} rx={18} fill="#f3e6c6" stroke={P.ink} strokeWidth={8} /><rect x={-160} y={-210} width={320} height={290} fill={col} opacity={0.85} />{i === 0 ? <g><path d="M-80 40 C-80 -110 80 -110 80 40 Z" fill="#c9a24a" stroke={P.ink} strokeWidth={6} /><path d="M0 -120 C-30 -170 30 -170 0 -120" fill={P.red} stroke={P.ink} strokeWidth={5} /><rect x={-80} y={30} width={160} height={22} fill="#a8822a" stroke={P.ink} strokeWidth={5} /></g> : i === 1 ? <g><path d="M-120 10 Q0 70 120 10 L95 50 L-95 50Z" fill="#8a5a33" stroke={P.ink} strokeWidth={6} /><rect x={-5} y={-150} width={10} height={160} fill={P.ink} /><path d={`M5 -145 L${90 + osc(f, 20, 8)} -60 L5 -40Z`} fill="#e3cfa0" stroke={P.ink} strokeWidth={5} /></g> : <g><path d="M-130 60 L-40 -80 L40 -80 L130 60Z" fill="#6a4a3a" stroke={P.ink} strokeWidth={6} /><path d={`M-40 -80 Q0 ${-200 - osc(f, 8, 15)} 40 -80`} fill={P.warm} stroke={P.ink} strokeWidth={5} /></g>}<text x={0} y={190} fontSize={64} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, serif", fontWeight: 900 }}>{t}</text></g>; })}<Bean x={960} y={1060} s={0.85} mood="happy" seed={5} gesture="wave" enter={2} /></Stage><Slam text="Who should you be {next?}" at={Math.round(d * 0.3)} y={60} size={96} /></>); },
};

const Options: React.FC<{ d: number; cross: number[]; anim?: number }> = ({ d, cross, anim }) => {
  const f = useCurrentFrame();
  const opts = ["1. MARCH TO LONDON", "2. STAY HOME AND HIDE", "3. BETRAY YOUR NEIGHBOURS", "4. GO — BUT RETURN FOR HARVEST"];
  return (<AbsoluteFill style={{ backgroundColor: "#0b0907", padding: "140px 0 0 420px" }}>
    <div style={{ fontFamily: "system-ui", fontWeight: 900, fontSize: 56, letterSpacing: 6, color: "#f3e6c6", marginBottom: 50, marginLeft: 200 }}>YOUR OPTIONS</div>
    {opts.map((o, i) => { const isC = cross.includes(i); const t = i === anim ? prog(f, d * 0.25, d * 0.45) : isC ? 1 : 0; return (<div key={i} style={{ position: "relative", fontFamily: "system-ui", fontWeight: 900, fontSize: 54, letterSpacing: 2, color: t > 0.9 ? "#8a7a66" : "#f3e6c6", margin: "26px 0", opacity: springIn(f, i * 4, 10) }}>
      <span style={{ position: "relative", display: "inline-block" }}>{o}<span style={{ position: "absolute", left: -10, top: "52%", height: 9, width: `${t * 104}%`, background: P.red }} /></span></div>); })}
  </AbsoluteFill>);
};

/* ---------------- skits ---------------- */
const you = (x: number, extra: Partial<BeanProps> = {}): Who => ({ id: "you", x, y: 1010, s: 1.25, mood: "happy", ...extra });
export const SK: Record<string, C> = {
  skitMerchet: (p) => <Skit {...p} bg={<><Bg v="parch" /><Ground col="#c7b07a" y={880} /><Hut x={300} y={900} s={1} smoke={false} /><Church x={1650} y={900} s={0.65} /></>}
    L={{ id: "steward", x: 620, y: 1010, s: 1.25, acc: "hat", hood: "#5a5a7a", mood: "smug", prop: "scroll" }} R={you(1300)}
    act={[["smug", "present", "shock", "handsUp"], ["angry", "shrug", "smug", "cross"], ["smug", "point", "angry", "fist"]]} end={["R", "sad", "facepalm"]} />,
  skitWeek: (p) => <Skit {...p} bg={<Fields />} L={{ id: "lord", x: 620, y: 1010, s: 1.3, acc: "hat", hood: "#5a2a4a", mood: "smug" }} R={you(1300, { prop: "sickle" })}
    act={[["smug", "point", "shock"], ["angry", "shrug", "smug", "cross"], ["smug", "wave", "shock"]]} end={["R", "angry"]} />,
  skitTithe: (p) => <Skit {...p} bg={<><Bg v="sky" /><Clouds /><Ground y={850} /><Church x={960} y={900} s={0.75} /></>} L={{ id: "priest", x: 620, y: 1010, s: 1.25, acc: "mitre", hood: "#efe6d3", mood: "happy" }} R={you(1300)}
    act={[["happy", "present", "scared"], ["scared", "shrug", "happy", "cross"], ["happy", "cheer", "shock", "handsUp"]]} end={["R", "sad", "droop"]} />,
  skitPig: (p) => <Skit {...p} bg={<><Bg v="night" /><Ground col="#3a3a2a" y={850} /><Pig x={960} y={900} s={0.6} /></>} L={{ id: "kid", x: 560, y: 1010, s: 1.1, age: "kid", mood: "happy" }} R={{ id: "mother", x: 1350, y: 1010, s: 1.25, acc: "bonnet", hood: "#9a5a6a", mood: "sad" }}
    act={[["happy", "wave", "sad"], ["sad", "present", "sad", "droop"]]} end={["L", "sad", "droop"]} />,
  skitRumor: (p) => <Skit {...p} bg={<><Bg v="dusk" /><Hills col="#6a5a4a" /><Ground col="#5a4a3a" y={850} /><Hut x={960} y={900} s={0.9} /></>} L={{ id: "neighbor", x: 600, y: 1010, s: 1.25, hood: "#4a6a5a", mood: "scared" }} R={you(1320)}
    act={[["scared", "cover", "happy"], ["happy", "shrug", "scared", "handsUp"]]} end={["L", "scared", "cover"]} />,
  skitWages: (p) => <Skit {...p} bg={<Fields />} L={{ id: "lord", x: 620, y: 1010, s: 1.3, acc: "hat", hood: "#5a2a4a", mood: "smug" }} R={you(1300, { mood: "smug", prop: "sickle" })}
    act={[["smug", "cross", "smug"], ["smug", "present", "shock", "handsUp"], ["sad", "facepalm", "happy"]]} end={["R", "happy", "cheer"]} />,
  skitArrest: (p) => <Skit {...p} bg={<><Bg v="sky" /><Clouds /><Ground col="#b8a070" y={850} /></>} L={{ id: "guard", x: 620, y: 1010, s: 1.3, acc: "helmet", hood: "#5a5a6a", mood: "angry", prop: "spear" }} R={you(1300)}
    act={[["angry", "hold", "shock", "handsUp"], ["shock", "shrug", "angry"], ["smug", "hold", "angry", "fist"]]} end={["R", "sad", "facepalm"]} />,
  skitTax: (p) => <Skit {...p} bg={<><Bg v="sky" /><Clouds /><Ground y={850} /><Hut x={1700} y={900} s={0.9} /></>} L={{ id: "collector", x: 620, y: 1010, s: 1.25, acc: "hat", hood: "#3a3a5a", mood: "smug", prop: "scroll" }} R={you(1300)}
    act={[["smug", "hold", "shock", "handsUp"], ["angry", "shrug", "smug"], ["smug", "hold", "sad", "droop"]]} end={["R", "sad", "facepalm"]} />,
  skitMarch: (p) => <Skit {...p} bg={<><Bg v="dusk" /><Hills col="#6a5a4a" /><Ground col="#5a4a3a" y={850} /></>} L={{ id: "neighbor", x: 600, y: 1010, s: 1.25, hood: "#4a6a5a", mood: "angry", prop: "torch" }} R={you(1300, { mood: "sad" })}
    act={[["angry", "hold", "scared", "cover"], ["sad", "present", "sad"]]} end={["L", "sad"]}
    extra={<><Bean x={1580} y={1000} s={0.5} age="kid" mood="scared" seed={2} react={false} /><Bean x={1700} y={1000} s={0.5} age="kid" seed={3} mood="sad" react={false} /></>} />,
  skitHeriot: (p) => <Skit {...p} bg={<><Bg v="grey" /><Ground col="#8a8a6a" y={850} /><Cow x={1450} y={900} s={0.7} walk={false} /></>} L={{ id: "steward", x: 700, y: 1010, s: 1.3, acc: "hat", hood: "#5a5a7a", mood: "sad" }} R={{ id: "nobody", x: 2600, y: 1010 }}
    act={[["sad", "cover"], ["smug", "point"]]} />,
};
