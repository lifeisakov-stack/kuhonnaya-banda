import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame, Easing, interpolate } from "remotion";
import tl from "./timeline.json";
import { BEATS, Beat } from "./scenes";
import { Kid } from "./Kid";
import { Badge, PanelView, Panel, Room, Subs, Subscribe, Year } from "./ui";
import { W, H } from "./lib";

type Line = { i: number; who: "Z" | "F" | "G"; sub: string; frames: number; audioFrames: number; mouth: number[] };
const lines = (tl as unknown as { lines: Line[] }).lines;
export const totalFrames = Math.max(30, lines.reduce((s, l) => s + l.frames, 0));

type Resolved = Required<Pick<Beat, "cam">> & { b: Beat; year: string | null; red: boolean; panel: Panel; chart: number; yearChanged: boolean; panelChanged: boolean; prevCam: Beat["cam"] };
const resolved: Resolved[] = [];
{
  let year: string | null = null, red = false, panel: Panel = { t: "none" }, chart = 0, prevCam: Beat["cam"] = "W";
  lines.map((l) => BEATS[l.i]).forEach((b) => {
    const ny = b.year !== undefined ? b.year : year;
    const nr = b.red !== undefined ? b.red : red;
    const np = b.panel ?? panel;
    resolved.push({ cam: b.cam, b, year: ny, red: nr, panel: np, chart: b.chart ?? chart, yearChanged: ny !== year || nr !== red, panelChanged: JSON.stringify(np) !== JSON.stringify(panel), prevCam });
    year = ny; red = nr; panel = np; chart = b.chart ?? chart; prevCam = b.cam;
  });
}

const POS = { Z: 345, F: 735 };
const FEET = 1496;
const CAM: Record<Beat["cam"], [number, number, number]> = { W: [540, 960, 1], Z: [395, 820, 1.42], F: [685, 820, 1.42] };

const BeatView: React.FC<{ i: number; line: Line }> = ({ i, line }) => {
  const f = useCurrentFrame();
  const r = resolved[i] ?? resolved[resolved.length - 1];
  const b = r.b;
  const t = interpolate(f, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const a = CAM[r.prevCam], c = CAM[r.cam];
  const fx = b.fx ?? [];
  const punch = fx.includes("punch") ? 1 + 0.12 * Math.exp(-f / 6) : 1;
  const shakeA = fx.includes("shake") ? 16 * Math.exp(-f / 9) : 0;
  const sx = Math.sin(f * 2.7) * shakeA, sy = Math.cos(f * 3.3) * shakeA;
  const drift = (1 + f * 0.0004) * punch;
  const z = (a[2] + (c[2] - a[2]) * t) * drift, cx = a[0] + (c[0] - a[0]) * t, cy = a[1] + (c[1] - a[1]) * t;
  const m = line.mouth[f] ?? 0;
  const zTalk = line.who === "Z", fTalk = line.who !== "Z";
  const isLast = i === resolved.length - 1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#f6dcc0" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", transform: `translate(${sx}px, ${sy}px)` }}>
        <g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cx} ${-cy})`}>
          <Room chart={r.chart} red={r.red} />
          <Kid kind="Z" x={POS.Z} y={FEET} s={0.99} mood={b.z} gesture={b.gz} prop={b.pz} mouth={zTalk ? m : 0} look={zTalk ? 0.9 : 0.7} seed={1} />
          <Kid kind="G" x={POS.F} y={FEET} s={0.99} mood={b.f} gesture={b.gf} prop={b.pf} mouth={fTalk ? m : 0} look={fTalk ? -0.9 : -0.7} seed={2} />
        </g>
      </svg>
      <Badge />
      {r.year && <Year year={r.year} red={r.red} changed={r.yearChanged} />}
      <PanelView p={r.panel} dur={line.audioFrames} fresh={r.panelChanged} />
      <Subs text={line.sub} audioFrames={line.audioFrames} />
      {isLast && <Subscribe at={Math.round(line.audioFrames * 0.4)} />}
      {fx.includes("flash") && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 2, 10], [0, 0.85, 0], { extrapolateRight: "clamp" }) }} />}
      {(b.sfx ?? []).map((k) => k === "riser"
        ? <Audio key={k} src={staticFile("riser.wav")} volume={0.35} />
        : <Audio key={k} src={staticFile(`${k}.wav`)} volume={k === "boom" ? 0.5 : 0.4} />)}
      {r.panelChanged && <Audio src={staticFile("pop.wav")} volume={0.32} />}
      {r.yearChanged && r.year && <Audio src={staticFile("ding.wav")} volume={0.22} />}
      {r.prevCam !== r.cam && <Audio src={staticFile("whoosh.wav")} volume={0.12} />}
      {isLast && <Sequence from={Math.round(line.audioFrames * 0.4)}><Audio src={staticFile("pop.wav")} volume={0.32} /></Sequence>}
    </AbsoluteFill>
  );
};

export const Short: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f6dcc0" }}>
    <Series>
      {lines.map((l, i) => (
        <Series.Sequence key={i} name={`L${i} ${l.who}`} durationInFrames={l.frames}>
          <BeatView i={i} line={l} />
        </Series.Sequence>
      ))}
    </Series>
    <Audio src={staticFile("mix.wav")} />
    <Audio src={staticFile("music.wav")} />
  </AbsoluteFill>
);
