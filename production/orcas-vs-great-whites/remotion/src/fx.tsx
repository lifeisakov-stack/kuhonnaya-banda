import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** smooth pseudo-noise -1..1 */
export const noise = (t: number, seed = 0) => Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 2.7 + seed * 1.7) * 0.3 + Math.sin(t * 5.1 + seed * 2.3) * 0.2;

/* ------------------------------------------------------------ camera shake */
/** returns css transform for impacts at given frames */
export const shakeAt = (f: number, hits: number[], amp = 18, dur = 16) => {
  let x = 0, y = 0, r = 0;
  for (const h of hits) {
    const k = f - h;
    if (k >= 0 && k < dur) {
      const e = Math.pow(1 - k / dur, 2) * amp;
      x += Math.sin(k * 2.9 + h) * e;
      y += Math.cos(k * 3.7 + h) * e * 0.8;
      r += Math.sin(k * 2.1) * e * 0.04;
    }
  }
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)`;
};

export const Shake: React.FC<{ hits: number[]; amp?: number; children: React.ReactNode }> = ({ hits, amp = 18, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: shakeAt(f, hits, amp) }}>{children}</AbsoluteFill>;
};

/** Cinematic camera: keyframed zoom/pan with ease + handheld drift. keys: [frame, scale, x, y] (x,y = focus point in px) */
export const Camera: React.FC<{ keys: [number, number, number, number][]; drift?: number; hits?: number[]; amp?: number; children: React.ReactNode }> = ({ keys, drift = 1, hits = [], amp = 18, children }) => {
  const f = useCurrentFrame();
  const fr = keys.map((k) => k[0]);
  const ez = { ...clamp, easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) };
  const s = keys.length > 1 ? interpolate(f, fr, keys.map((k) => k[1]), ez) : keys[0][1];
  const cx = keys.length > 1 ? interpolate(f, fr, keys.map((k) => k[2]), ez) : keys[0][2];
  const cy = keys.length > 1 ? interpolate(f, fr, keys.map((k) => k[3]), ez) : keys[0][3];
  const sc = Math.max(1, s);
  const cxx = Math.min(1920 - 960 / sc, Math.max(960 / sc, cx));
  const cyy = Math.min(1080 - 540 / sc, Math.max(540 / sc, cy));
  const dx = noise(f / 40, 1) * 7 * drift, dy = noise(f / 47, 2) * 5 * drift, dr = noise(f / 60, 3) * 0.25 * drift;
  return (
    <AbsoluteFill style={{ transform: `${shakeAt(f, hits, amp)} translate(${960 + dx}px, ${540 + dy}px) scale(${s}) rotate(${dr}deg) translate(${-(s >= 1 ? cxx : cx)}px, ${-(s >= 1 ? cyy : cy)}px)`, transformOrigin: "0 0" }}>
      {children}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ flashes */
export const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({ at, dur = 10, color = "#fff", max = 0.85 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + dur], [0, max, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

/* ------------------------------------------------------------ bubbles */
type BubProps = { x: number; y: number; start: number; count?: number; spread?: number; size?: number; rise?: number; life?: number; seed?: string };
export const Bubbles: React.FC<BubProps> = ({ x, y, start, count = 24, spread = 80, size = 14, rise = 6, life = 70, seed = "b" }) => {
  const f = useCurrentFrame();
  const k = f - start;
  if (k < 0 || k > life + 40) return null;
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const d = random(`${seed}d${i}`) * 14;
        const t = k - d;
        if (t < 0 || t > life) return null;
        const s = size * (0.3 + random(`${seed}s${i}`) * 0.9);
        const bx = x + (random(`${seed}x${i}`) - 0.5) * spread + Math.sin(t / 5 + i) * 6 + (random(`${seed}vx${i}`) - 0.5) * t * 2;
        const by = y + (random(`${seed}y${i}`) - 0.5) * spread * 0.6 - t * rise * (0.6 + random(`${seed}v${i}`) * 0.8);
        const o = interpolate(t, [0, 6, life * 0.7, life], [0, 0.9, 0.6, 0], clamp);
        return <Bub key={i} x={bx} y={by} s={s} o={o} />;
      })}
    </>
  );
};
const Bub: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", opacity: o, border: `${Math.max(1, s / 10)}px solid rgba(220,250,255,0.75)`, background: "radial-gradient(circle at 32% 30%, rgba(255,255,255,0.9) 0 12%, rgba(200,240,255,0.15) 30%, rgba(200,240,255,0.05) 70%)" }} />
);

/** bubbles shed along a moving path (pos(frame) -> [x,y]) between frames a..b */
export const Trail: React.FC<{ pos: (fr: number) => [number, number]; a: number; b: number; every?: number; size?: number; life?: number; seed?: string }> = ({ pos, a, b, every = 2, size = 12, life = 45, seed = "t" }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let born = a; born <= Math.min(b, f); born += every) {
    const t = f - born;
    if (t > life) continue;
    const [px, py] = pos(born);
    const r = random(`${seed}${born}`);
    const s = size * (0.4 + r * 0.9);
    const o = interpolate(t, [0, 4, life], [0, 0.85, 0], clamp);
    out.push(<Bub key={born} x={px + (r - 0.5) * 40 + Math.sin(t / 4 + born) * 4} y={py + (random(`${seed}y${born}`) - 0.5) * 30 - t * (2 + r * 3)} s={s} o={o} />);
  }
  return <>{out}</>;
};

/* ------------------------------------------------------------ blood cloud */
export const Blood: React.FC<{ x: number; y: number; start: number; size?: number; count?: number; drift?: [number, number]; seed?: string; max?: number }> = ({ x, y, start, size = 260, count = 14, drift = [0.6, -0.3], seed = "bl", max = 0.85 }) => {
  const f = useCurrentFrame();
  const k = f - start;
  if (k < 0) return null;
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const d = random(`${seed}d${i}`) * 20;
        const t = k - d;
        if (t < 0) return null;
        const g = 1 - Math.exp(-t / 22);
        const s = size * (0.35 + random(`${seed}s${i}`) * 0.8) * (0.25 + g);
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const dist = size * 0.5 * random(`${seed}r${i}`) * g;
        const bx = x + Math.cos(ang) * dist + drift[0] * t;
        const by = y + Math.sin(ang) * dist * 0.7 + drift[1] * t;
        const o = max * interpolate(t, [0, 8, 160], [0, 1, 0.35], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: bx - s / 2, top: by - s / 2, width: s, height: s, borderRadius: "50%", opacity: o, background: "radial-gradient(circle, rgba(185,22,34,0.85) 0%, rgba(160,16,30,0.5) 40%, rgba(130,10,25,0) 70%)" }} />
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------ shockwave ring */
export const Shock: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; dur?: number }> = ({ x, y, at, size = 700, color = "rgba(220,250,255,0.8)", dur = 22 }) => {
  const f = useCurrentFrame();
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  const s = size * (0.15 + 0.85 * (1 - Math.pow(1 - t, 3)));
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", border: `${10 * (1 - t) + 1}px solid ${color}`, opacity: 1 - t, boxShadow: `0 0 40px ${color}` }} />;
};

/* ------------------------------------------------------------ speed lines */
export const Speed: React.FC<{ dir?: number; opacity?: number; count?: number; color?: string; y0?: number; y1?: number }> = ({ dir = -1, opacity = 0.5, count = 26, color = "rgba(210,245,255,0.6)", y0 = 0, y1 = 1080 }) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const y = y0 + random(`sy${i}`) * (y1 - y0);
        const len = 200 + random(`sl${i}`) * 500;
        const v = 60 + random(`sv${i}`) * 80;
        const x = (((random(`sx${i}`) * 2600 + f * v * -dir) % 2600) + 2600) % 2600 - 340;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: len, height: 2 + random(`sh${i}`) * 3, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ god rays */
export const Rays: React.FC<{ x?: number; count?: number; strength?: number; spread?: number }> = ({ x = 1250, count = 9, strength = 1, spread = 70 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", overflow: "hidden" }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = -spread / 2 + (spread * (i + 0.5)) / count + noise(f / 90, i) * 3;
        const wdt = 70 + random(`rw${i}`) * 180;
        const o = (0.08 + 0.1 * random(`ro${i}`)) * (0.6 + 0.4 * Math.sin(f / (40 + i * 7) + i)) * strength;
        return (
          <div key={i} style={{ position: "absolute", left: x - wdt / 2, top: -260, width: wdt, height: 1700, transformOrigin: "50% 0", transform: `rotate(${a}deg)`, opacity: o, background: "linear-gradient(90deg, rgba(190,240,255,0) 0%, rgba(190,240,255,0.9) 50%, rgba(190,240,255,0) 100%)", WebkitMaskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.5) 40%, transparent 85%)", maskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.5) 40%, transparent 85%)" }} />
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ caustics web near the surface */
export const Caustics: React.FC<{ opacity?: number; y?: number; h?: number }> = ({ opacity = 0.25, y = 0, h = 420 }) => {
  const f = useCurrentFrame();
  const lines = (fam: number) =>
    new Array(16).fill(0).map((_, i) => {
      let d = "";
      for (let k = 0; k <= 24; k++) {
        const x = -100 + k * 90;
        const yy = i * 30 + Math.sin(k * 0.9 + i * 1.7 + f / (fam ? 23 : 31)) * 22 + Math.sin(k * 0.37 - f / 40 + i) * 14 + (fam ? 15 : 0);
        d += `${k ? "L" : "M"}${x} ${yy.toFixed(1)}`;
      }
      return <path key={`${fam}${i}`} d={d} stroke="rgba(200,250,255,0.9)" strokeWidth={fam ? 2 : 3} fill="none" />;
    });
  return (
    <svg width={1920} height={h} style={{ position: "absolute", left: 0, top: y, opacity, mixBlendMode: "screen", WebkitMaskImage: "linear-gradient(180deg,#000,transparent)", maskImage: "linear-gradient(180deg,#000,transparent)" }} viewBox={`0 0 1920 ${h}`}>
      <g transform="skewX(-20)">{lines(0)}</g>
      <g transform="skewX(25) translate(-200 0)">{lines(1)}</g>
    </svg>
  );
};

/* ------------------------------------------------------------ marine snow (layered parallax) */
export const Snow: React.FC<{ layer: "far" | "mid" | "near"; px?: number; py?: number; count?: number }> = ({ layer, px = 0, py = 0, count }) => {
  const f = useCurrentFrame();
  const cfg = { far: { n: 70, s: [1.5, 3], o: 0.35, v: 0.15, par: 0.2 }, mid: { n: 40, s: [3, 6], o: 0.45, v: 0.35, par: 0.5 }, near: { n: 9, s: [30, 80], o: 0.1, v: 0.9, par: 1.4 } }[layer];
  const n = count ?? cfg.n;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const s = cfg.s[0] + random(`${layer}s${i}`) * (cfg.s[1] - cfg.s[0]);
        const x = ((random(`${layer}x${i}`) * 2100 + Math.sin(f / 60 + i) * 12 - px * cfg.par + f * cfg.v * 0.3) % 2100 + 2100) % 2100 - 90;
        const y = ((random(`${layer}y${i}`) * 1250 - f * cfg.v * (0.4 + random(`${layer}v${i}`)) - py * cfg.par) % 1250 + 1250) % 1250 - 80;
        const o = cfg.o * (0.5 + 0.5 * random(`${layer}o${i}`));
        return layer === "near" ? (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", opacity: o, background: "radial-gradient(circle, rgba(210,245,255,0.9) 0%, rgba(210,245,255,0.25) 45%, rgba(210,245,255,0) 70%)" }} />
        ) : (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", opacity: o, background: "rgba(215,240,250,1)" }} />
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ distant fish school */
export const School: React.FC<{ x: number; y: number; n?: number; scale?: number; speed?: number; opacity?: number; dir?: number; seed?: string }> = ({ x, y, n = 40, scale = 1, speed = 1, opacity = 0.35, dir = 1, seed = "sc" }) => {
  const f = useCurrentFrame();
  const cx = x + dir * f * 1.2 * speed;
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {new Array(n).fill(0).map((_, i) => {
          const a = random(`${seed}a${i}`) * Math.PI * 2;
          const r = Math.sqrt(random(`${seed}r${i}`)) * 160 * scale;
          const px = cx + Math.cos(a + f / 90) * r * 1.6 + Math.sin(f / 20 + i) * 4;
          const py = y + Math.sin(a + f / 90) * r * 0.6 + Math.cos(f / 25 + i) * 3;
          const s = (7 + random(`${seed}s${i}`) * 5) * scale;
          return <path key={i} d={`M${px} ${py} q${dir * s} ${-s * 0.45} ${dir * s * 2} 0 q${-dir * s} ${s * 0.45} ${-dir * s * 2} 0 z m0 0 l${-dir * s * 0.6} ${-s * 0.35} l0 ${s * 0.7} z`} fill="#9cc9d6" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ seabed with kelp */
export const Seabed: React.FC<{ y?: number; px?: number; tone?: string }> = ({ y = 900, px = 0, tone = "#04141b" }) => {
  const f = useCurrentFrame();
  const far = `M-100 ${y + 20} ` + new Array(13).fill(0).map((_, i) => `Q${i * 180 + 40} ${y - 40 - random(`sf${i}`) * 60} ${i * 180 + 120} ${y + 10}`).join(" ") + ` L2100 1200 L-100 1200 Z`;
  const near = `M-100 ${y + 70} ` + new Array(9).fill(0).map((_, i) => `Q${i * 260 + 60} ${y + 10 - random(`sn${i}`) * 70} ${i * 260 + 170} ${y + 60}`).join(" ") + ` L2100 1200 L-100 1200 Z`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${-px * 0.3} 0)`} opacity={0.55}><path d={far} fill="#0a2a36" /></g>
        {new Array(10).fill(0).map((_, i) => {
          const bx = 80 + i * 205 + random(`kx${i}`) * 80 - px * 0.6;
          const h = 160 + random(`kh${i}`) * 260;
          const sway = Math.sin(f / 35 + i) * 26;
          return <path key={i} d={`M${bx} ${y + 70} C${bx + sway * 0.3} ${y + 70 - h * 0.35} ${bx - 20 + sway * 0.7} ${y + 70 - h * 0.7} ${bx + sway} ${y + 70 - h}`} stroke="#0b3a2c" strokeWidth={10 + random(`kw${i}`) * 8} strokeLinecap="round" fill="none" opacity={0.85} />;
        })}
        <g transform={`translate(${-px * 0.6} 0)`}><path d={near} fill={tone} /></g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ underwater surface seen from below */
export const SurfaceBelow: React.FC<{ y?: number; bright?: number }> = ({ y = 120, bright = 1 }) => {
  const f = useCurrentFrame();
  let d = `M-50 -50 L-50 ${y}`;
  for (let k = 0; k <= 40; k++) {
    const x = -50 + k * 52;
    d += ` L${x} ${(y + Math.sin(k * 0.8 + f / 9) * 7 + Math.sin(k * 0.31 - f / 14) * 9).toFixed(1)}`;
  }
  d += " L2000 -50 Z";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="surfG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9fbff" /><stop offset="1" stopColor="#5fb6cc" /></linearGradient>
        </defs>
        <path d={d} fill="url(#surfG)" opacity={0.55 * bright} />
        <path d={d.replace(/^M-50 -50 L-50 /, "M-50 ").replace(/ L2000 -50 Z$/, "")} stroke="rgba(240,255,255,0.9)" strokeWidth={3} fill="none" opacity={bright} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 260, background: "linear-gradient(180deg, rgba(160,230,245,0.28), transparent)", mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ post: grain + vignette */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay" }}>
      <svg width={1920} height={1080}>
        <filter id={`gr${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed={seed} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={1920} height={1080} filter={`url(#gr${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.6 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)` }} />
);

/** blur + darken wrapper for depth-of-field silhouettes */
export const Depth: React.FC<{ blur?: number; dim?: number; children: React.ReactNode; tint?: string }> = ({ blur = 3, dim = 0.5, children }) => (
  <div style={{ filter: `blur(${blur}px) brightness(${1 - dim}) saturate(0.7)` }}>{children}</div>
);

/** surface splash: droplets flying out of a point */
export const Spray: React.FC<{ x: number; y: number; at: number; count?: number; power?: number; seed?: string }> = ({ x, y, at, count = 40, power = 26, seed = "sp" }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 60) return null;
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + (random(`${seed}a${i}`) - 0.5) * 2.2;
        const v = power * (0.4 + random(`${seed}v${i}`) * 0.8);
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 0.9 * t * t;
        const s = 6 + random(`${seed}s${i}`) * 14;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: s, height: s * 1.3, borderRadius: "50%", background: "rgba(235,252,255,0.9)", opacity: interpolate(t, [0, 40, 60], [1, 0.8, 0], clamp) }} />;
      })}
    </>
  );
};
