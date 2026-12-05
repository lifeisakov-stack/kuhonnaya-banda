// Vertical 3D short assembler: one script line = one shot (shots can contain cuts via <Parts>).
// Timing from src/timings.json (scripts/fast_audio.py), captions from src/words.json.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { EffectComposer, DepthOfField, Vignette } from '@react-three/postprocessing';
import timings from '../timings.json';
import words from '../words.json';
import script from '../../script.json';
import { MONTSERRAT } from '../fontData';
import { Lights } from './toon';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
const GAP = 0.1; // seconds of air after each line (references: almost none)
const NODOF = process.env.REMOTION_NODOF === '1';
const NOSHADOW = process.env.REMOTION_NOSHADOW === '1';
export const XF = 7; // crossfade frames between shots and between parts (refs dissolve ~6–8 frames)

const fontHandle = delayRender('font', { timeoutInMilliseconds: 60000 });
let fontDone = false;
const finish = () => {
  if (!fontDone) {
    fontDone = true;
    continueRender(fontHandle);
  }
};
setTimeout(finish, 5000);
const face = new FontFace('Montserrat', `url(${MONTSERRAT})`, { weight: '100 900' });
const nunito = [
  new FontFace('Nunito', `url(${staticFile('fonts/Nunito-latin.woff2')})`, { weight: '200 1000', unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC, U+2122' }),
  new FontFace('Nunito', `url(${staticFile('fonts/Nunito-cyr.woff2')})`, { weight: '200 1000', unicodeRange: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' }),
];
Promise.all([face, ...nunito].map((x) => x.load().then((l) => document.fonts.add(l))))
  .then(finish)
  .catch(finish);

type T = { id: string; dur: number; audio: boolean };
const EXTRA: Record<string, number> = Object.fromEntries((script as { id: string; extra?: number }[]).map((x) => [x.id, x.extra ?? 0]));
export const LINES = (timings as T[]).map((t) => ({ ...t, frames: Math.ceil((t.dur + GAP + (EXTRA[t.id] ?? 0)) * FPS) }));
let acc = 0;
export const STARTS = LINES.map((l) => {
  const s = acc;
  acc += l.frames;
  return s;
});
export const TOTAL = acc + 12;
const WORDS = words as unknown as Record<string, [string, number, number][]>;

// ---------------------------------------------------------------- building blocks for shots
export const Stage: React.FC<{ sky?: string; children: React.ReactNode; overlay?: React.ReactNode; lights?: React.ReactNode; fog?: [string, number, number]; dof?: [number, number, number]; blur?: number }> = ({
  sky = 'linear-gradient(180deg,#3d8be6 0%,#7fbcf5 55%,#cfe8ff 100%)',
  children,
  overlay,
  lights,
  fog,
  dof,
  blur = 4,
}) => (
  <AbsoluteFill style={{ background: sky }}>
    <ThreeCanvas width={W} height={H} dpr={Math.min(1, window.devicePixelRatio)} shadows={NOSHADOW ? false : 'percentage'} flat gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.05, far: 300, position: [0, 2, 10] }}>
      {fog && <fog attach="fog" args={fog} />}
      {lights ?? <Lights />}
      {children}
      {dof && !NODOF && (
        <EffectComposer multisampling={0}>
          <DepthOfField target={dof} focalLength={0.02} bokehScale={blur * 0.5} height={480} />
          <Vignette offset={0.35} darkness={0.3} />
        </EffectComposer>
      )}
    </ThreeCanvas>
    {overlay}
  </AbsoluteFill>
);

// split a shot into parts by weight: parts=[[weight, (d)=><.../>, 'cut'?], ...]; parts dissolve into each other (XF frames)
// unless marked 'cut' (hard cut for impacts) or 'whip' (fast blurred push).
type Part = [number, (d: number) => React.ReactNode] | [number, (d: number) => React.ReactNode, 'cut' | 'whip'];
export const Parts: React.FC<{ d: number; parts: Part[] }> = ({ d, parts }) => {
  const tot = parts.reduce((a, p) => a + p[0], 0);
  let st = 0;
  return (
    <>
      {parts.map((p, i) => {
        const [w, render] = p;
        const mode = p[2];
        const len = i === parts.length - 1 ? d - st : Math.round((d * w) / tot);
        const from = st;
        st += len;
        const last = i === parts.length - 1;
        const nextMode = !last ? parts[i + 1][2] : 'cut';
        const extra = last || nextMode === 'cut' ? 0 : XF;
        return (
          <Sequence key={i} from={from} durationInFrames={len + extra} layout="none">
            <In mode={i === 0 ? 'cut' : mode ?? 'fade'}>
              <Render fn={render} d={len + extra} />
            </In>
          </Sequence>
        );
      })}
    </>
  );
};

// renders a part as its own component so useCurrentFrame() inside it is local to the part
const Render: React.FC<{ fn: (d: number) => React.ReactNode; d: number }> = ({ fn, d }) => <>{fn(d)}</>;

// entrance of a part/shot: dissolve (default), hard cut, or whip (blurred slide)
const In: React.FC<{ mode: 'fade' | 'cut' | 'whip'; children: React.ReactNode }> = ({ mode, children }) => {
  const f = useCurrentFrame();
  if (mode === 'cut') return <AbsoluteFill>{children}</AbsoluteFill>;
  if (mode === 'whip') {
    const t = interpolate(f, [0, XF], [1, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    return <AbsoluteFill style={{ transform: `translateX(${t * 70}%)`, filter: t > 0.02 ? `blur(${t * 24}px)` : undefined }}>{children}</AbsoluteFill>;
  }
  const o = interpolate(f, [0, XF], [0, 1], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// ---------------------------------------------------------------- HUD overlays (keep out of the caption band 52–66%)
export const Tag: React.FC<{ text: string; top?: number; color?: string; bg?: string; delay?: number; size?: number; rot?: number }> = ({
  text,
  top = 15,
  color = '#1b1b22',
  bg = '#ffd23f',
  delay = 0,
  size = 84,
  rot = -3,
}) => {
  const f = useCurrentFrame() - delay;
  const s = interpolate(f, [0, 6, 10], [0, 1.15, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: `${top}%`, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          transform: `scale(${s}) rotate(${rot}deg)`,
          background: bg,
          color,
          fontFamily: 'Montserrat',
          fontWeight: 900,
          fontSize: size,
          padding: '14px 40px',
          borderRadius: 22,
          border: '7px solid #17161c',
          boxShadow: '0 12px 0 #17161c',
          letterSpacing: 1,
          whiteSpace: 'pre',
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Counter: React.FC<{ label: string; from: number; to: number; d: number; top?: number; ez?: boolean }> = ({ label, from, to, d, top = 10, ez }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, f / Math.max(1, d - 6));
  const v = Math.round(from + (to - from) * (ez ? 1 - Math.pow(1 - t, 2) : t));
  return (
    <div style={{ position: 'absolute', top: `${top}%`, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#17161c', borderRadius: 26, padding: '18px 44px', border: '6px solid #f2f2f2', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,.35)' }}>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 38, color: '#9fb3c8', letterSpacing: 6 }}>{label}</div>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, color: '#ffd23f', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{v.toLocaleString('en-US')}</div>
      </div>
    </div>
  );
};

export const Flash: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 8, color = '#ffffff' }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, 0.95, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

export const Stamp: React.FC<{ text: string; at?: number; top?: number }> = ({ text, at = 0, top = 22 }) => {
  const f = useCurrentFrame() - at;
  const s = interpolate(f, [0, 5, 9], [2.6, 0.92, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const o = interpolate(f, [0, 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: `${top}%`, width: '100%', display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ transform: `scale(${s}) rotate(-12deg)`, color: '#e5302a', border: '14px solid #e5302a', borderRadius: 28, padding: '6px 46px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 170, letterSpacing: 10, background: 'rgba(255,255,255,.82)' }}>
        {text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- captions: one word at a time, white rounded font, thin black stroke (refs)
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let cur: { w: string; s: number } | null = null;
  LINES.forEach((l, i) => {
    const base = STARTS[i] / FPS;
    const ws = WORDS[l.id] ?? [];
    ws.forEach(([w, s], k) => {
      const st = base + s;
      const next = k + 1 < ws.length ? base + ws[k + 1][1] : base + l.frames / FPS - 0.05;
      if (t >= st && t < next) cur = { w, s: st };
    });
  });
  if (!cur) return null;
  const c = cur as { w: string; s: number };
  const age = (t - c.s) * FPS;
  const sc = interpolate(age, [0, 2, 4], [0.85, 1.06, 1], { extrapolateRight: 'clamp' });
  const word = c.w.replace(/^[,.]+/, '');
  return (
    <div style={{ position: 'absolute', top: '64%', width: '100%', textAlign: 'center' }}>
      <span
        style={{
          display: 'inline-block',
          transform: `scale(${sc})`,
          fontFamily: 'Nunito',
          fontWeight: 900,
          fontSize: 68,
          color: '#ffffff',
          WebkitTextStroke: '9px #0c0c14',
          paintOrder: 'stroke fill',
          textShadow: '0 5px 10px rgba(0,0,0,.45)',
          letterSpacing: 0.5,
        }}
      >
        {word}
      </span>
    </div>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile(`fx/grain${f % 6}.png`)} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.1 }} />;
};

export const makeShort = (SHOTS: Record<string, React.FC<{ d: number }>>, opts: { music?: boolean; cuts?: string[] } = {}) => {
  const Short: React.FC = () => (
    <AbsoluteFill style={{ background: '#000' }}>
      {LINES.map((l, i) => {
        const S = SHOTS[l.id];
        const last = i === LINES.length - 1;
        const hardIn = i === 0 || (opts.cuts ?? []).includes(l.id);
        const nextHard = !last && (opts.cuts ?? []).includes(LINES[i + 1].id);
        const d = l.frames + (last ? 12 : nextHard ? 0 : XF);
        return (
          <Sequence key={l.id} from={STARTS[i]} durationInFrames={d} name={l.id}>
            <In mode={hardIn ? 'cut' : 'fade'}>{S ? <S d={d} /> : <AbsoluteFill style={{ background: '#333' }} />}</In>
            {l.audio && <Audio src={staticFile(`audio/fast/${l.id}.wav`)} />}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 65%, rgba(0,0,0,.18) 100%)' }} />
      <Captions />
      {opts.music && <Audio src={staticFile('bed.wav')} />}
    </AbsoluteFill>
  );
  return Short;
};
