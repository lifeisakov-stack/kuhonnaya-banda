import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing, delayRender, continueRender } from 'remotion';
import timings from './timings.json';
import { MONTSERRAT } from './fontData';
import { W, H, CamCtx, GlobalDefs } from './lib/World';
import { rnd } from './lib/Person';
import { camAt, TRANS, SHAKE, LETTERBOX, GRADE, isStudio, cutTimes } from './camera';
import script from '../script.json';
import { MAP } from './scenes';

const fontHandle = delayRender('Montserrat', { timeoutInMilliseconds: 180000 });
let fontDone = false;
const finishFont = () => {
  if (!fontDone) {
    fontDone = true;
    continueRender(fontHandle);
  }
};
// safety net: never let a stuck font load hang the render
setTimeout(finishFont, 5000);
const face = new FontFace('Montserrat', `url(${MONTSERRAT})`, { weight: '100 900' });
face
  .load()
  .then(() => {
    document.fonts.add(face);
    finishFont();
  })
  .catch(finishFont);

export const FPS = 30;
export const XF = 8; // transition overlap frames
const LEAD = 4; // narration starts this many frames into a scene

// extra hold (seconds) after narration for scenes that need a beat
export const EXTRA: Record<string, number> = Object.fromEntries((script as { id: string; extra?: number }[]).map((x) => [x.id, x.extra ?? 0]));

type T = { id: string; dur: number; audio: boolean };
export const SCENES = (timings as T[]).map((t) => ({ ...t, frames: Math.ceil((t.dur + 0.35 + (EXTRA[t.id] ?? 0)) * FPS) + LEAD }));
let acc = 0;
export const STARTS = SCENES.map((s) => {
  const st = acc;
  acc += s.frames;
  return st;
});
export const totalFrames = acc;
// music/sfx are only mounted once narration exists (scripts/tts.py → timings.py → music.py)
const HAS_AUDIO = SCENES.some((s) => s.audio);

const outE = Easing.bezier(0.16, 1, 0.3, 1);
const inE = Easing.bezier(0.7, 0, 0.84, 0);

// ---------------------------------------------------------------- post FX
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <Img
    src={staticFile(`fx/grain${f % 6}.png`)}
    style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.16, pointerEvents: 'none' }}
  />
);

const Dust: React.FC<{ f: number; seed: number; color: string }> = ({ f, seed, color }) => (
  <>
    {Array.from({ length: 26 }).map((_, i) => {
      const r = 1.5 + rnd(i + seed) * 4;
      const x = (rnd(i * 7 + seed) * W + f * (0.3 + rnd(i + 3) * 0.8) * (i % 2 ? 1 : -1) + W) % W;
      const y = (rnd(i * 11 + seed) * H - f * (0.2 + rnd(i + 5) * 0.6) + H * 4) % H;
      const o = 0.25 + 0.35 * Math.abs(Math.sin(f / 30 + i));
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, #fff6e0 0%, rgba(255,246,224,0.5) 45%, transparent 70%)', opacity: o }} />;
    })}
    {/* out-of-focus foreground bokeh */}
    {Array.from({ length: 4 }).map((_, i) => {
      const r = 60 + rnd(i * 5 + seed) * 90;
      const x = (i % 2 ? W - 120 : -60) + Math.sin(f / 70 + i) * 40 + rnd(i + seed) * 120;
      const y = rnd(i * 13 + seed) * H + Math.cos(f / 90 + i) * 30;
      return <div key={`b${i}`} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, ${color}88 40%, transparent 70%)`, opacity: 0.16 }} />;
    })}
  </>
);

const PostFX: React.FC<{ id: string; f: number; frames: number; idx: number; punch: number }> = ({ id, f, frames, idx, punch }) => {
  const [shadow, high, leak] = GRADE[id] ?? GRADE.default;
  const lx = 20 + 60 * (0.5 + 0.5 * Math.sin(f / 90 + idx));
  const ly = 10 + 30 * (0.5 + 0.5 * Math.cos(f / 110 + idx * 2));
  const lb = LETTERBOX.has(id) ? interpolate(f, [0, 14, frames - 10, frames], [0, 1, 1, 1], { extrapolateRight: 'clamp' }) : 0;
  if (isStudio(id, f / frames))
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 42%, transparent 62%, rgba(122,74,34,0.2) 100%)' }} />
        {punch > 0.01 && <AbsoluteFill style={{ background: '#fff', opacity: punch * 0.3 }} />}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* grade: tinted shadows top/bottom, warm highlight centre */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${shadow} 0%, transparent 38%, transparent 62%, ${shadow} 100%)`, mixBlendMode: 'soft-light', opacity: 0.9 }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 42%, ${high} 0%, transparent 55%)`, mixBlendMode: 'soft-light', opacity: 0.55 }} />
      {/* moving light leak */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${lx}% ${ly}%, ${leak} 0%, transparent 45%)`, mixBlendMode: 'screen', opacity: 0.16 + 0.06 * Math.sin(f / 25 + idx) }} />
      <Dust f={f} seed={idx * 17} color={leak} />
      {/* vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(5,3,12,0.62) 100%)' }} />
      <Grain f={f} />
      {punch > 0.01 && <AbsoluteFill style={{ background: '#fff', opacity: punch * 0.35, mixBlendMode: 'screen' }} />}
      {lb > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 96 * lb, background: '#000' }} />
          <div style={{ position: 'absolute', left: 0, bottom: 0, width: W, height: 96 * lb, background: '#000' }} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- one scene with camera + transitions
const Shot: React.FC<{ id: string; frames: number; idx: number; nextTrans?: string }> = ({ id, frames, idx, nextTrans }) => {
  const fr = useCurrentFrame();
  const first = idx === 0;
  const trans = first ? 'cut' : TRANS[id] ?? 'whip';
  const f = first ? fr : Math.max(0, fr - XF); // local scene frame
  const Comp = MAP[id] ?? MAP.default;
  const t = f / frames;
  const cam = camAt(id, t);

  // shakes + punches at listed beats and at every hard in-scene cut
  const beats = [...(SHAKE[id] ?? []), ...cutTimes(id)].map((b) => b * frames);
  let sx = 0, sy = 0, punch = 0, zp = 0;
  for (const b of beats) {
    const dt = f - b;
    if (dt >= 0 && dt < 18) {
      const big = (SHAKE[id] ?? []).some((s) => Math.abs(s * frames - b) < 1);
      const A = big ? 22 : 6;
      sx += A * Math.exp(-dt / 4) * Math.sin(dt * 2.7);
      sy += A * 0.7 * Math.exp(-dt / 4) * Math.cos(dt * 3.1);
      if (big) punch = Math.max(punch, Math.exp(-dt / 3));
      zp += (big ? 0.05 : 0.025) * Math.exp(-dt / 5);
    }
  }
  // handheld drift
  sx += Math.sin(fr / 37 + idx) * 5 + Math.sin(fr / 13 + idx * 3) * 1.5;
  sy += Math.cos(fr / 41 + idx * 2) * 4 + Math.sin(fr / 17 + idx) * 1.2;
  const z = cam.z * (1 + zp);

  // transition in (first XF frames) / out (last XF frames, depending on next scene's transition)
  const dir = idx % 2 ? 1 : -1;
  let style: React.CSSProperties = {};
  let veil = 0; // white veil for flash
  if (!first && fr < XF) {
    const k = interpolate(fr, [0, XF], [0, 1], { extrapolateRight: 'clamp', easing: outE });
    if (trans === 'whip') style = { transform: `translateX(${dir * W * (1 - k)}px)`, filter: `blur(${(1 - k) * 36}px)` };
    else if (trans === 'zoom') style = { transform: `scale(${1.7 - 0.7 * k})`, filter: `blur(${(1 - k) * 22}px)`, opacity: Math.min(1, k * 1.6) };
    else style = { opacity: 0 };
    if (trans === 'flash') veil = Math.pow(fr / XF, 3);
  }
  const outStart = frames + (first ? 0 : XF) - XF;
  if (nextTrans && fr >= outStart) {
    const k = interpolate(fr, [outStart, outStart + XF], [0, 1], { extrapolateRight: 'clamp', easing: inE });
    const nd = (idx + 1) % 2 ? 1 : -1;
    if (nextTrans === 'whip') style = { transform: `translateX(${-nd * W * 0.55 * k}px)`, filter: `blur(${k * 36}px)` };
    else if (nextTrans === 'zoom') style = { transform: `scale(${1 + 1.3 * k})`, filter: `blur(${k * 22}px)` };
  }
  const flashIn = !first && trans === 'flash' && fr >= XF ? Math.exp(-(fr - XF) / 4) : 0;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          <GlobalDefs />
          <g transform={`translate(${W / 2 + sx} ${H / 2 + sy}) scale(${z}) translate(${-cam.cx} ${-cam.cy})`}>
            <CamCtx.Provider value={{ cx: cam.cx - sx / z, cy: cam.cy - sy / z, z }}>
              <Comp f={f} d={frames} />
            </CamCtx.Provider>
          </g>
        </svg>
        <PostFX id={id} f={f} frames={frames} idx={idx} punch={Math.max(punch, flashIn)} />
      </AbsoluteFill>
      {veil > 0 && <AbsoluteFill style={{ background: '#fff', opacity: veil }} />}
    </AbsoluteFill>
  );
};


// channel header (Квантум Капитал standard): avatar + name + handle, top-left; hidden on title/CTA/end card
const HIDE_HEADER = new Set(['title', 'cta', 'fell']);
const ChannelHeader: React.FC = () => {
  const fr = useCurrentFrame();
  let i = 0;
  while (i + 1 < STARTS.length && STARTS[i + 1] <= fr) i++;
  const id = SCENES[i].id;
  const local = fr - STARTS[i];
  let o = HIDE_HEADER.has(id) ? 0 : 1;
  if (!HIDE_HEADER.has(id) && i > 0 && HIDE_HEADER.has(SCENES[i - 1].id)) o = interpolate(local, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 32, top: 28, display: 'flex', alignItems: 'center', gap: 14, opacity: o, padding: '6px 26px 6px 6px', borderRadius: 50, background: '#fff', border: '4px solid #1F1D2B', boxShadow: '3px 5px 0 rgba(0,0,0,0.12)' }}>
      <Img src={staticFile('brand/avatar.jpg')} style={{ width: 62, height: 62, borderRadius: '50%', border: '3px solid #1F1D2B' }} />
      <div style={{ fontFamily: 'Montserrat, Arial', lineHeight: 1.05 }}>
        <div style={{ color: '#1F1D2B', fontWeight: 900, fontSize: 26 }}>Квантум Капитал</div>
        <div style={{ color: '#8A7A6A', fontWeight: 700, fontSize: 17 }}>@КвантумКапитал</div>
      </div>
    </div>
  );
};

// channel captions in the studio scenes: white, ink outline, yellow keywords (as in the shorts)
const TEXT: Record<string, string> = Object.fromEntries((script as { id: string; text: string }[]).map((x) => [x.id, x.text]));
const HL = /^(ньютон|гений|гравитац|ловушк|фраз|подписан|квантум|капитал|фомо|выгод|удержал|комментар|психолог|логик|толп|ценность|чужую|прибыль|карман|ставк|правил|дёшево|дорого|страшное|глуп|знаем|сделал|урок)/i;
const Captions: React.FC = () => {
  const fr = useCurrentFrame();
  let i = 0;
  while (i + 1 < STARTS.length && STARTS[i + 1] <= fr) i++;
  const sc = SCENES[i];
  const local = fr - STARTS[i] - LEAD;
  if (!isStudio(sc.id, (fr - STARTS[i]) / sc.frames) || !TEXT[sc.id] || local < 0 || sc.id === 'cta' || sc.id === 'fell') return null;
  const words = TEXT[sc.id].split(' ');
  const chunks: string[][] = [];
  for (const w of words) {
    const c = chunks[chunks.length - 1];
    if (!c || c.length >= 5 || /[.?!:]$/.test(c[c.length - 1])) chunks.push([w]);
    else c.push(w);
  }
  const len = chunks.map((c) => c.join(' ').length + 4);
  const total = len.reduce((a, b) => a + b, 0);
  const durF = sc.dur * FPS;
  let acc = 0, k = chunks.length - 1;
  for (let j = 0; j < chunks.length; j++) {
    if (local < ((acc + len[j]) / total) * durF) { k = j; break; }
    acc += len[j];
  }
  if (local > durF + 8) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52, textAlign: 'center', fontFamily: 'Montserrat, Arial', fontWeight: 900, fontSize: 58, lineHeight: 1.1 }}>
      {chunks[k].map((w, j) => (
        <span key={j} style={{ color: HL.test(w.replace(/^[«(]/, '')) ? '#FFD23F' : '#fff', WebkitTextStroke: '12px #1F1D2B', paintOrder: 'stroke fill', marginRight: 16 }}>{w}</span>
      ))}
    </div>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: '#0d0b14' }}>
    {SCENES.map((s, i) => {
      const first = i === 0;
      const next = SCENES[i + 1];
      return (
        <Sequence key={s.id} from={STARTS[i] - (first ? 0 : XF)} durationInFrames={s.frames + (first ? 0 : XF)} name={s.id}>
          <Shot id={s.id} frames={s.frames} idx={i} nextTrans={next ? TRANS[next.id] : undefined} />
        </Sequence>
      );
    })}
    <Captions />
    <ChannelHeader />
    {SCENES.map((s, i) =>
      s.audio ? (
        <Sequence key={`a${s.id}`} from={STARTS[i] + LEAD} durationInFrames={s.frames} name={`vo-${s.id}`}>
          <Audio src={staticFile(`audio/${s.id}.wav`)} />
        </Sequence>
      ) : null
    )}
    {HAS_AUDIO && <Audio src={staticFile('music.wav')} volume={0.13} />}
    {HAS_AUDIO && <Audio src={staticFile('sfx.wav')} volume={0.55} />}
  </AbsoluteFill>
);
