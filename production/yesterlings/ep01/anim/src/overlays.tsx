import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { P, W, H, prog, shake, springIn, lin } from "./lib";
import { Defs } from "./env";

/** SVG stage with camera move: zoom/pan from→to over the shot. */
export const Stage: React.FC<{ children: React.ReactNode; d: number; cam?: [number, number, number, number, number, number]; start?: number; shakeAt?: number }> = ({ children, d, cam = [960, 540, 1, 960, 540, 1.06], start = 0, shakeAt }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const z = cam[2] + (cam[5] - cam[2]) * t;
  const hw = W / (2 * z), hh = H / (2 * z);
  const clampV = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
  const cx = clampV(cam[0] + (cam[3] - cam[0]) * t, hw, W - hw), cy = clampV(cam[1] + (cam[4] - cam[1]) * t, hh, H - hh);
  const sk = shakeAt !== undefined ? shake(f, shakeAt, 12, 18) : { x: 0, y: 0 };
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <g transform={`translate(${W / 2 + sk.x} ${H / 2 + sk.y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
        <rect width={W} height={H} fill="url(#gVig)" />
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Hard-cut shots inside one beat. shots: list of [startFrame, node]. Adds a 2-frame flash on cuts if flash=true. */
export const Shots: React.FC<{ shots: [number, React.ReactNode][]; flash?: boolean }> = ({ shots, flash }) => {
  const f = useCurrentFrame();
  let idx = 0;
  shots.forEach(([s], i) => { if (f >= s) idx = i; });
  const since = f - shots[idx][0];
  return (<AbsoluteFill>
    {shots[idx][1]}
    {flash && idx > 0 && since < 3 && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: (3 - since) / 3 * 0.6 }} />}
  </AbsoluteFill>);
};

const renderWords = (t: string) => t.split(/(\{[^}]+\})/).map((p, i) => p.startsWith("{") ? <span key={i} style={{ color: P.red }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>);

/** Slam-in headline (Anton), scale overshoot + shake. */
export const Slam: React.FC<{ text: string; at?: number; y?: number; size?: number; color?: string }> = ({ text, at = 0, y = 150, size = 120, color = "#fff" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f, [at, at + 7, at + 12], [2.2, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sk = shake(f, at + 6, 10, 10);
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: y, width: "100%", textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: size, color, letterSpacing: 2, textTransform: "uppercase",
      WebkitTextStroke: `${size / 22}px #000`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,.6)", scale: String(s), translate: `${sk.x}px ${sk.y}px`, opacity: lin(f, at, at + 3) }}>{renderWords(text)}</div>
  </AbsoluteFill>);
};

/** Black interstitial with typewriter text (Paper-Billions style). */
export const TypeCard: React.FC<{ text: string; size?: number; d: number; red?: boolean }> = ({ text, size = 110, d, red }) => {
  const f = useCurrentFrame();
  const segs = text.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p.startsWith("{") ? { t: p.slice(1, -1), red: true } : { t: p, red: false }));
  const plainLen = segs.reduce((a, b) => a + b.t.length, 0);
  const n = Math.floor(interpolate(f, [4, Math.min(d * 0.55, 4 + plainLen * 2.2)], [0, plainLen], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  let left = n;
  const shown = segs.map((sg, i) => { const k = Math.max(0, Math.min(sg.t.length, left)); left -= k; return <span key={i} style={{ color: sg.red ? P.red : undefined }}>{sg.t.slice(0, k)}</span>; });
  const caret = Math.floor(f / 8) % 2 === 0;
  return (<AbsoluteFill style={{ backgroundColor: "#0b0907", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: "Anton, Impact, sans-serif", fontSize: size, color: red ? P.red : "#f3e6c6", letterSpacing: 3, textTransform: "uppercase", scale: String(1 + lin(f, 0, d) * 0.06) }}>
      {shown}<span style={{ opacity: caret && n < plainLen ? 1 : 0, color: P.red }}>|</span>
    </div>
  </AbsoluteFill>);
};

/** Speech bubble near a character (in screen px). */
export const Bubble: React.FC<{ text: string; x: number; y: number; from: number; to: number; tail?: "left" | "right" }> = ({ text, x, y, from, to, tail = "left" }) => {
  const f = useCurrentFrame();
  if (f < from || f > to + 4) return null;
  const s = springIn(f, from, 10);
  const out = f > to ? 1 - (f - to) / 4 : 1;
  return (<div style={{ position: "absolute", left: x, top: y, maxWidth: 640, padding: "22px 30px", background: "#fffaf0", border: `6px solid ${P.ink}`, borderRadius: 34,
    fontFamily: "Fraunces, Georgia, serif", fontWeight: 800, fontSize: 46, color: P.ink, lineHeight: 1.15, scale: String(s * out), transformOrigin: tail === "left" ? "0% 100%" : "100% 100%", boxShadow: "0 10px 0 rgba(0,0,0,.25)" }}>
    {text}
    <div style={{ position: "absolute", bottom: -34, [tail]: 50, width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: `36px solid ${P.ink}` } as React.CSSProperties} />
  </div>);
};

/** Top-left counter; numbers roll when they change between beats. */
export const Counter: React.FC<{ items: [string, string][]; prev?: [string, string][] }> = ({ items, prev = [] }) => {
  const f = useCurrentFrame();
  if (!items.length) return null;
  return (<div style={{ position: "absolute", left: 40, top: 36, display: "flex", gap: 14 }}>
    {items.map(([k, v]) => {
      const pv = prev.find((p) => p[0] === k)?.[1];
      const changed = pv !== undefined && pv !== v;
      const nv = parseFloat(v), npv = pv !== undefined ? parseFloat(pv) : NaN;
      const t = prog(f, 4, 22);
      const shown = changed && !isNaN(nv) && !isNaN(npv) ? String(Math.round(npv + (nv - npv) * t)) : v;
      const pop = changed ? 1 + Math.max(0, 1 - Math.abs(f - 22) / 8) * 0.25 : 1;
      return (<div key={k} style={{ background: "rgba(0,0,0,.6)", border: "3px solid rgba(243,230,198,.55)", borderRadius: 10, padding: "8px 16px", fontFamily: "system-ui, sans-serif", fontWeight: 900, fontSize: 30, color: "#f3e6c6", letterSpacing: 2, scale: String(pop) }}>
        {k} <span style={{ color: changed && f < 30 ? "#ffd27a" : "#ff6a5e" }}>{shown}</span>
      </div>);
    })}
  </div>);
};

export const Label: React.FC<{ text: string; x: number; y: number; at?: number; color?: string; size?: number }> = ({ text, x, y, at = 0, color = P.red, size = 40 }) => {
  const f = useCurrentFrame();
  return (<div style={{ position: "absolute", left: x, top: y, translate: "-50% 0", fontFamily: "system-ui, sans-serif", fontWeight: 900, fontSize: size, letterSpacing: 4, color, opacity: lin(f, at, at + 6), scale: String(0.8 + springIn(f, at, 12) * 0.2), textShadow: "0 2px 0 rgba(255,255,255,.4)" }}>{text}</div>);
};
