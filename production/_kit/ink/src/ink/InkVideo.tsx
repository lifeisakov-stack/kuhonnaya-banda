// Ink-doc composition: one scene per narration line, hard cuts, slow camera drift, number captions, paper grain.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender } from 'remotion';
import timings from '../timings.json';
import script from '../../script.json';
import { W, H, InkDefs, ease, clamp01, lerp, SceneCtx } from './core';
import { Guy, Actor } from './Guy';
import { Item } from './props';
import { SETS, FRONT } from './sets';

export const FPS = 30;
const LEAD = 4;
const ACTOR_SCALE = 1.28; // reference figures are big: head ~1/4 of frame height in medium shots
const TAIL = 0.35; // seconds of air after each line

type Line = { id: string; text: string; set?: string; cast?: Actor[]; props?: { k: string; x: number; y: number; s?: number; face?: number; slide?: [number, number]; walk?: [number, number] }[]; cap?: string; cam?: string; extra?: number; [k: string]: unknown };
const LINES = script as Line[];
const BY_ID: Record<string, Line> = Object.fromEntries(LINES.map((l) => [l.id, l]));
type T = { id: string; dur: number; audio: boolean };
export const SCENES = (timings as T[]).map((t) => ({ ...t, frames: Math.ceil((t.dur + TAIL + (BY_ID[t.id]?.extra ?? 0)) * FPS) + LEAD }));
let acc = 0;
export const STARTS = SCENES.map((s) => { const st = acc; acc += s.frames; return st; });
export const totalFrames = Math.max(1, acc);
const HAS_AUDIO = SCENES.some((s) => s.audio);

// caption font (Oswald Bold, Cyrillic), embedded as base64 so no tab ever waits on a network fetch
import { CAP_FONT_B64 } from './capFont';
const fontHandle = delayRender('CapFont', { timeoutInMilliseconds: 170000 });
try {
  const bin = atob(CAP_FONT_B64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const face = new FontFace('CapFont', buf.buffer);
  face.load().then((f) => { document.fonts.add(f); continueRender(fontHandle); }).catch(() => continueRender(fontHandle));
} catch {
  continueRender(fontHandle);
}

// camera: [zoom0, zoom1, x0, x1, y0, y1] in design px offsets
const CAMS: Record<string, [number, number, number, number, number, number]> = {
  in: [1.0, 1.09, 0, 0, 0, 0],
  out: [1.1, 1.0, 0, 0, 0, 0],
  r: [1.08, 1.08, -55, 55, 0, 0],
  l: [1.08, 1.08, 55, -55, 0, 0],
  up: [1.08, 1.08, 0, 0, 40, -40],
  down: [1.08, 1.08, 0, 0, -40, 40],
  static: [1.03, 1.04, 0, 0, 0, 0],
};

const Caption: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const k = clamp01(f / 4);
  const size = text.length > 16 ? 112 : 135;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: H * 0.045, textAlign: 'center', fontFamily: 'CapFont, Oswald, Impact, sans-serif', fontSize: size, lineHeight: 1, color: '#fff', WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', letterSpacing: 1, transform: `scale(${0.92 + 0.08 * k})`, opacity: k, textShadow: '0 6px 0 rgba(0,0,0,0.35)' }}>
      {text.toUpperCase()}
    </div>
  );
};

const Scene: React.FC<{ line: Line; frames: number; idx: number }> = ({ line, frames, idx }) => {
  const f = useCurrentFrame();
  const t = clamp01(f / frames);
  const cam = CAMS[line.cam ?? ['in', 'r', 'out', 'l', 'up'][idx % 5]] ?? CAMS.in;
  const e = ease(t);
  const z = lerp(cam[0], cam[1], e), cx = lerp(cam[2], cam[3], e), cy = lerp(cam[4], cam[5], e);
  const ctx: SceneCtx = { f, d: frames, t, o: line as never };
  const SetFn = SETS[line.set ?? ''] ?? SETS.desk_top;
  const cast = [...(line.cast ?? [])].sort((a, b) => a.y - b.y);
  return (
    <AbsoluteFill style={{ background: '#1d1813' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <InkDefs />
        <g transform={`translate(${W / 2 + cx} ${H / 2 + cy}) scale(${z}) translate(${-W / 2} ${-H / 2})`}>
          <g filter="url(#wobS)">{SetFn(ctx)}</g>
          {(line.props ?? []).map((p, i) => {
            const k = clamp01(f / 30);
            const x = p.walk ? lerp(p.walk[0], p.walk[1], t) : p.x + (p.slide ? p.slide[0] * ease(k) : 0);
            const y = p.y + (p.slide ? p.slide[1] * ease(k) : 0);
            return <Item key={`p${i}`} k={p.k} x={x} y={y} s={p.s ?? 1} f={f} face={p.face ?? 1} />;
          })}
          {cast.map((a, i) => <Guy key={`a${i}`} a={{ ...a, s: (a.s ?? 1) * ACTOR_SCALE }} f={f} d={frames} />)}
          {FRONT[line.set ?? ''] && <g filter="url(#wobS)">{FRONT[line.set ?? '']!(ctx)}</g>}
        </g>
        {/* grade: teal shadows, warm centre, heavy vignette like the reference */}
        <rect x={0} y={0} width={W} height={H} fill="url(#gradeTeal)" style={{ mixBlendMode: 'multiply' }} />
        <rect x={0} y={0} width={W} height={H} fill="url(#gradeWarm)" style={{ mixBlendMode: 'soft-light' }} />
        {/* paper tint + vignette */}
        <rect x={0} y={0} width={W} height={H} fill="#d8b878" opacity={0.07} style={{ mixBlendMode: 'multiply' }} />
        <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
      </svg>
      <Img src={staticFile(`fx/grain${(f >> 1) % 4}.png`)} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.12 }} />
      {line.cap && <Caption text={line.cap} f={f} />}
    </AbsoluteFill>
  );
};

export const InkVideo: React.FC = () => {
  const { width } = useVideoConfig();
  const k = width / W;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        {SCENES.map((s, i) => (
          <Sequence key={s.id} from={STARTS[i]} durationInFrames={s.frames} name={s.id}>
            <Scene line={BY_ID[s.id]} frames={s.frames} idx={i} />
          </Sequence>
        ))}
      </div>
      {HAS_AUDIO && SCENES.map((s, i) => s.audio ? (
        <Sequence key={`a${s.id}`} from={STARTS[i] + LEAD} durationInFrames={s.frames} name={`vo-${s.id}`}>
          <Audio src={staticFile(`audio/${s.id}.wav`)} />
        </Sequence>
      ) : null)}
    </AbsoluteFill>
  );
};
