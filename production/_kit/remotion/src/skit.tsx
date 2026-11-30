import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P } from "./lib";
import { Bean, BeanProps, Gesture, Mood } from "./Bean";
import { Bg, Clouds, Ground, Hills, Hut, Wheat, Spruce, Birch, Oak } from "./env";
import { Bubble, CamStage } from "./overlays";

/* Reusable scene building blocks: types, Village / Fields backdrops and the dialogue Skit. */
export type Line = { who: string; text: string; from: number; to: number; amp?: number[] };
export type SceneProps = { d: number; lines?: Line[] };
export type C = React.FC<SceneProps>;
export const cuts = (d: number, n: number) => Array.from({ length: n }, (_, i) => Math.round((d * i) / n));

/* ---------------- reusable compositions ---------------- */
export const Village: React.FC<{ grey?: boolean; crosses?: number; smoke?: boolean; dead?: boolean }> = ({ grey, crosses = 0, smoke = true, dead }) => (<>
  <Bg v={grey ? "grey" : "sky"} /><Clouds n={6} dark={grey} />
  <Hills col={grey ? "#7d806a" : "#98a065"} />
  <Ground col={grey ? "#8a8a6a" : dead ? "#7a8450" : P.grass} y={760} />
  {[60, 600, 1310, 1860].map((x, i) => i % 2 ? <Birch key={x} x={x} y={800} s={1.1} seed={i} /> : <Spruce key={x} x={x} y={800} s={1.2} seed={i} col={grey ? "#4d5a4c" : undefined} />)}
  {[1, 3, 0, 2].map((i) => <Hut key={i} x={250 + i * 480} y={i % 2 ? 830 : 900} s={0.85} cross={Math.max(0, Math.min(1, crosses * 4 - i))} smoke={smoke && !grey} />)}
</>);
export const Fields: React.FC<{ dead?: boolean; grey?: boolean; children?: React.ReactNode }> = ({ dead, grey, children }) => (<>
  <Bg v={grey ? "grey" : "sky"} /><Clouds n={5} dark={grey} /><Hills col={grey ? "#7d806a" : "#a8a86a"} />
  <Birch x={120} y={720} s={0.9} seed={2} /><Oak x={1800} y={720} s={0.8} seed={4} col={grey ? "#5f6a55" : undefined} />
  <path d="M0 700 Q480 680 960 700 T1920 690 V1080 H0Z" fill={dead ? "#6f7a45" : "#c9a85a"} stroke={P.ink} strokeWidth={5} />
  <Wheat dead={dead} />{children}
</>);

/** Acting per line: [speakerMood, speakerGesture, listenerMood, listenerGesture]. Listener reacts mid-line. */
export type Act = [Mood?, Gesture?, Mood?, Gesture?];
export type Who = BeanProps & { id: string };

/** Dialogue skit: one continuous camera that whips to the speaker on each line, listener reacts in the middle
 *  of the line, punch-in on the punchline, final close-up on the reaction. */
export const Skit: React.FC<SceneProps & { bg: React.ReactNode; L: Who; R: Who; extra?: React.ReactNode; act?: Act[]; end?: ["L" | "R", Mood, Gesture?] }> = ({ d, lines = [], bg, L, R, extra, act = [], end }) => {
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

