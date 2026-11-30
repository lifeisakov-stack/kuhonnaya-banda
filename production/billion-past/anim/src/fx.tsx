import React, { createContext, useContext } from "react";
import { C, W, H, osc, rnd, lin } from "./lib";

/** Camera progress shared by Stage so layers can parallax. */
export const CamCtx = createContext({ t: 0 });
/** Parallax layer: depth < 1 = far (moves less), > 1 = near (moves more). */
export const Par: React.FC<{ depth: number; children: React.ReactNode; amp?: number }> = ({ depth, children, amp = 70 }) => {
  const { t } = useContext(CamCtx);
  const dx = (1 - depth) * amp * (t - 0.5) * 2;
  const s = 1 + (depth - 1) * 0.04 * t;
  return <g transform={`translate(${dx + W / 2} ${H / 2}) scale(${s}) translate(${-W / 2} ${-H / 2})`}>{children}</g>;
};

/** Defs used by effects (inserted by Stage via Defs in env). */
export const FxDefs: React.FC = () => (
  <>
    <radialGradient id="fog"><stop offset="0%" stopColor="#fff" stopOpacity={0.9} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></radialGradient>
    <radialGradient id="glowW"><stop offset="0%" stopColor="#fff" stopOpacity={1} /><stop offset="40%" stopColor="#fff" stopOpacity={0.35} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></radialGradient>
    <radialGradient id="glowO"><stop offset="0%" stopColor="#fff3c0" stopOpacity={1} /><stop offset="35%" stopColor="#ffb347" stopOpacity={0.6} /><stop offset="100%" stopColor="#ff6a2a" stopOpacity={0} /></radialGradient>
    <radialGradient id="glowC"><stop offset="0%" stopColor="#d8fbff" stopOpacity={1} /><stop offset="40%" stopColor="#5fe6ff" stopOpacity={0.4} /><stop offset="100%" stopColor="#5fe6ff" stopOpacity={0} /></radialGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff" stopOpacity={0.55} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></linearGradient>
    <radialGradient id="nebA"><stop offset="0%" stopColor="#7b5cff" stopOpacity={0.35} /><stop offset="100%" stopColor="#7b5cff" stopOpacity={0} /></radialGradient>
    <radialGradient id="nebB"><stop offset="0%" stopColor="#ff5c9e" stopOpacity={0.22} /><stop offset="100%" stopColor="#ff5c9e" stopOpacity={0} /></radialGradient>
    <radialGradient id="nebC"><stop offset="0%" stopColor="#3fd1d0" stopOpacity={0.2} /><stop offset="100%" stopColor="#3fd1d0" stopOpacity={0} /></radialGradient>
  </>
);

/** Fan of soft light rays from a point. */
export const GodRays: React.FC<{ x: number; y: number; f: number; n?: number; color?: string; opacity?: number; len?: number; spread?: number; dir?: number }> = ({ x, y, f, n = 9, color = "#fff6d8", opacity = 0.25, len = 1400, spread = 1.1, dir = Math.PI / 2 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {[...Array(n)].map((_, k) => {
      const a = dir - spread / 2 + (k / (n - 1)) * spread + osc(f, 300, 0.03, k * 40);
      const w = 0.025 + rnd(k + 3) * 0.05;
      const op = opacity * (0.5 + 0.5 * Math.sin(f * 0.03 + k * 1.7));
      const p = (aa: number) => `${x + Math.cos(aa) * len} ${y + Math.sin(aa) * len}`;
      return <path key={k} d={`M${x} ${y} L${p(a - w)} L${p(a + w)} Z`} fill={color} opacity={op} />;
    })}
    <circle cx={x} cy={y} r={160} fill="url(#glowW)" opacity={opacity * 1.6} />
  </g>
);

export type PK = "snow" | "blizzard" | "dust" | "embers" | "pollen" | "fireflies" | "ash" | "bubbles" | "motes" | "leaves" | "gold" | "sand";
/** Particle field. depth scales size/speed (use several layers for depth). */
export const Particles: React.FC<{ kind: PK; f: number; n?: number; seed?: number; depth?: number; wind?: number; area?: [number, number, number, number] }> = ({ kind, f, n = 60, seed = 1, depth = 1, wind = 0, area = [0, 0, W, H] }) => {
  const [ax, ay, aw, ah] = area;
  return (<g>{[...Array(n)].map((_, k) => {
    const r1 = rnd(k * 3 + seed), r2 = rnd(k * 7 + seed * 3), r3 = rnd(k * 11 + seed * 5);
    let x = 0, y = 0, el: React.ReactNode = null;
    const sp = (0.6 + r3) * depth;
    const wrapX = (v: number) => ax + ((((v - ax) % aw) + aw) % aw);
    const wrapY = (v: number) => ay + ((((v - ay) % ah) + ah) % ah);
    switch (kind) {
      case "snow": case "blizzard": {
        const bl = kind === "blizzard";
        x = wrapX(ax + r1 * aw + f * (wind + (bl ? 9 : 1)) * sp + Math.sin(f * 0.04 + k) * 18);
        y = wrapY(ay + r2 * ah + f * (bl ? 5 : 2.2) * sp);
        const rr = (1.5 + r3 * 3.5) * depth;
        el = bl ? <line x1={x} y1={y} x2={x - 18 * sp} y2={y - 8 * sp} stroke="#fff" strokeWidth={rr} strokeLinecap="round" opacity={0.85} /> : <circle cx={x} cy={y} r={rr} fill="#fff" opacity={0.9} />;
        break; }
      case "dust": case "sand": {
        x = wrapX(ax + r1 * aw + f * (wind + 2) * sp); y = ay + r2 * ah + Math.sin(f * 0.05 + k) * 10;
        el = kind === "sand" ? <line x1={x} y1={y} x2={x - 30 * sp} y2={y} stroke="#f6d3a0" strokeWidth={2 * depth} opacity={0.5} strokeLinecap="round" /> : <circle cx={x} cy={y} r={(1 + r3 * 2) * depth} fill="#fff4dc" opacity={0.35 + 0.3 * Math.sin(f * 0.1 + k)} />;
        break; }
      case "motes": {
        x = ax + r1 * aw + Math.sin(f * 0.01 + k) * 30; y = ay + r2 * ah + Math.cos(f * 0.013 + k * 2) * 24;
        el = <circle cx={x} cy={y} r={(1.2 + r3 * 2) * depth} fill="#ffe9b8" opacity={0.25 + 0.35 * Math.sin(f * 0.07 + k)} />;
        break; }
      case "pollen": {
        x = wrapX(ax + r1 * aw + f * (wind + 0.6) * sp + Math.sin(f * 0.03 + k) * 30); y = ay + r2 * ah + Math.sin(f * 0.02 + k * 1.3) * 40;
        el = <circle cx={x} cy={y} r={(1.5 + r3 * 2) * depth} fill="#fff7c8" opacity={0.6} />;
        break; }
      case "fireflies": {
        x = ax + r1 * aw + Math.sin(f * 0.02 + k * 3) * 60; y = ay + r2 * ah + Math.cos(f * 0.017 + k) * 40;
        const g = Math.max(0, Math.sin(f * 0.09 + k * 2.1));
        el = <g opacity={g}><circle cx={x} cy={y} r={14 * depth} fill="url(#glowO)" opacity={0.6} /><circle cx={x} cy={y} r={2.5 * depth} fill="#fff6b0" /></g>;
        break; }
      case "embers": {
        const life = ((f * 0.8 * sp + r2 * 200) % 200) / 200;
        x = ax + r1 * aw + Math.sin(f * 0.05 + k) * 30 + life * 80 * (wind || 0.5); y = ay + ah - life * ah;
        el = <g opacity={(1 - life) * 0.95}><circle cx={x} cy={y} r={10 * depth} fill="url(#glowO)" opacity={0.5} /><circle cx={x} cy={y} r={(1.5 + r3 * 2) * depth} fill="#ffd27a" /></g>;
        break; }
      case "ash": {
        x = wrapX(ax + r1 * aw + f * (wind + 0.8) * sp + Math.sin(f * 0.03 + k) * 20); y = wrapY(ay + r2 * ah + f * 1.2 * sp);
        el = <rect x={x} y={y} width={4 * depth} height={3 * depth} fill="#3a3330" opacity={0.7} transform={`rotate(${f * 3 + k * 40} ${x} ${y})`} />;
        break; }
      case "bubbles": {
        x = ax + r1 * aw + Math.sin(f * 0.06 + k) * 12; y = wrapY(ay + ah - r2 * ah - f * 2 * sp);
        el = <circle cx={x} cy={y} r={(3 + r3 * 7) * depth} fill="none" stroke="#dff" strokeOpacity={0.55} strokeWidth={2} />;
        break; }
      case "leaves": {
        x = wrapX(ax + r1 * aw + f * (wind + 1.6) * sp); y = wrapY(ay + r2 * ah + f * 1.4 * sp + Math.sin(f * 0.05 + k) * 30);
        el = <ellipse cx={x} cy={y} rx={7 * depth} ry={3.5 * depth} fill={["#c9a24a", "#8fb24a", "#d9823a"][k % 3]} transform={`rotate(${f * 4 + k * 50} ${x} ${y})`} />;
        break; }
      case "gold": {
        const life = ((f * 0.6 * sp + r2 * 240) % 240) / 240;
        x = ax + r1 * aw + Math.sin(f * 0.04 + k) * 26; y = ay + ah - life * ah;
        el = <g opacity={Math.sin(life * Math.PI)}><circle cx={x} cy={y} r={16 * depth} fill="url(#glowO)" opacity={0.45} /><circle cx={x} cy={y} r={2.4 * depth} fill="#fff1b8" /></g>;
        break; }
    }
    return <g key={k}>{el}</g>;
  })}</g>);
};

/** Drifting fog band made of soft radial blobs. */
export const Fog: React.FC<{ y: number; f: number; h?: number; color?: string; opacity?: number; speed?: number; n?: number; seed?: number }> = ({ y, f, h = 160, color = "#fff", opacity = 0.35, speed = 0.4, n = 7, seed = 1 }) => (
  <g opacity={opacity} style={{ mixBlendMode: "screen" }}>
    {[...Array(n)].map((_, k) => {
      const w = 500 + rnd(k + seed) * 500;
      const x = ((rnd(k * 5 + seed) * (W + w) + f * speed * (0.6 + rnd(k + 9))) % (W + w)) - w / 2;
      return <ellipse key={k} cx={x} cy={y + (rnd(k * 3 + seed) - 0.5) * h * 0.6} rx={w / 2} ry={h / 2} fill={color === "#fff" ? "url(#fog)" : color} />;
    })}
  </g>
);

/** Anamorphic lens flare. */
export const Flare: React.FC<{ x: number; y: number; f: number; opacity?: number; color?: string }> = ({ x, y, f, opacity = 0.6, color = "#fff2c8" }) => {
  const cx = W / 2, cy = H / 2, dx = cx - x, dy = cy - y;
  return (<g opacity={opacity * (0.85 + 0.15 * Math.sin(f * 0.07))} style={{ mixBlendMode: "screen" }}>
    <ellipse cx={x} cy={y} rx={520} ry={10} fill={color} opacity={0.35} />
    <circle cx={x} cy={y} r={120} fill="url(#glowW)" opacity={0.7} />
    {[[0.4, 40, 0.18], [0.7, 18, 0.25], [1.1, 70, 0.1], [1.4, 26, 0.2], [1.8, 110, 0.07]].map(([k, r, o], i) => <circle key={i} cx={x + dx * k} cy={y + dy * k} r={r} fill={i % 2 ? "#9fd8ff" : "#ffd28a"} opacity={o} />)}
  </g>);
};

/** Swirling time vortex (cockpit window / chapter tunnel). */
export const Vortex: React.FC<{ cx: number; cy: number; r: number; f: number; speed?: number; opacity?: number }> = ({ cx, cy, r, f, speed = 1, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={cx} cy={cy} r={r} fill="#0a0f2e" />
    {[...Array(7)].map((_, k) => {
      const rr = ((f * 6 * speed + k * (r / 7) * 1.0) % r);
      return <circle key={`r${k}`} cx={cx} cy={cy} r={rr} fill="none" stroke={k % 2 ? "#7b5cff" : "#3fd1d0"} strokeWidth={2 + rr * 0.06} opacity={(rr / r) * 0.8} />;
    })}
    {[...Array(6)].map((_, k) => {
      const a0 = (k / 6) * Math.PI * 2 + f * 0.05 * speed;
      let d = `M${cx} ${cy}`;
      for (let i = 1; i <= 24; i++) { const t = i / 24, a = a0 + t * 3.2, rr = t * r; d += ` L${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`; }
      return <path key={k} d={d} stroke={k % 2 ? "#ffb347" : "#bfe9ff"} strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />;
    })}
    <circle cx={cx} cy={cy} r={r * 0.35} fill="url(#glowW)" opacity={0.9} />
  </g>
);

export const Shockwave: React.FC<{ cx: number; cy: number; t: number; r?: number; color?: string }> = ({ cx, cy, t, r = 900, color = "#fff3c0" }) => t <= 0 || t >= 1 ? null : (
  <g><circle cx={cx} cy={cy} r={r * t} fill="none" stroke={color} strokeWidth={40 * (1 - t) + 2} opacity={1 - t} />
    <circle cx={cx} cy={cy} r={r * t * 0.8} fill="none" stroke="#ffb347" strokeWidth={14 * (1 - t)} opacity={(1 - t) * 0.7} /></g>
);

export const Sparks: React.FC<{ x: number; y: number; f: number; at: number; n?: number; color?: string }> = ({ x, y, f, at, n = 18, color = "#ffd27a" }) => {
  const t = (f - at) / 20;
  if (t < 0 || t > 1) return null;
  return (<g>{[...Array(n)].map((_, k) => { const a = rnd(k) * Math.PI * 2, v = 80 + rnd(k + 2) * 160; const px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 120 * t * t; return <line key={k} x1={px} y1={py} x2={px - Math.cos(a) * 14} y2={py - Math.sin(a) * 14} stroke={color} strokeWidth={3} opacity={1 - t} strokeLinecap="round" />; })}
    <circle cx={x} cy={y} r={60 * (1 - t)} fill="url(#glowO)" opacity={1 - t} /></g>);
};

/** Underwater moving caustic light network. */
export const Caustics: React.FC<{ f: number; y?: number; h?: number; opacity?: number }> = ({ f, y = 0, h = H, opacity = 0.18 }) => (
  <g opacity={opacity} style={{ mixBlendMode: "screen" }}>
    {[...Array(40)].map((_, k) => { const x = rnd(k) * W + osc(f, 90, 30, k * 9), yy = y + rnd(k + 4) * h + osc(f, 110, 20, k * 13); const s = 40 + rnd(k + 8) * 70;
      return <path key={k} d={`M${x - s} ${yy} Q${x} ${yy - s * 0.5 + osc(f, 60, 10, k)} ${x + s} ${yy} Q${x} ${yy + s * 0.4} ${x - s} ${yy} Z`} fill="none" stroke="#e9ffff" strokeWidth={4} />; })}
  </g>
);

/** Volcanic lightning bolt that flickers at given frames. */
export const Bolt: React.FC<{ x: number; y: number; f: number; at: number; seed?: number; len?: number }> = ({ x, y, f, at, seed = 1, len = 260 }) => {
  const t = f - at;
  if (t < 0 || t > 8 || (t > 2 && t < 4)) return null;
  let d = `M${x} ${y}`, cx = x, cy = y;
  for (let i = 0; i < 9; i++) { cx += (rnd(i + seed * 13) - 0.5) * 70; cy += len / 9; d += ` L${cx} ${cy}`; }
  return <g><path d={d} stroke="#cfe3ff" strokeWidth={10} opacity={0.35} fill="none" /><path d={d} stroke="#fff" strokeWidth={3.5} fill="none" /><circle cx={x} cy={y + len / 2} r={260} fill="url(#glowW)" opacity={0.25} /></g>;
};

/** Distant flock of birds. */
export const Birds: React.FC<{ f: number; x0?: number; y0?: number; n?: number; speed?: number; color?: string }> = ({ f, x0 = -200, y0 = 260, n = 7, speed = 2.2, color = "#3a3a44" }) => (
  <g>{[...Array(n)].map((_, k) => { const x = ((x0 + f * speed + k * 46 - (k % 2) * 20) % (W + 400)) - 100, y = y0 + Math.abs(k - n / 2) * 18 + osc(f, 40, 4, k * 7); const fl = osc(f, 10, 7, k * 3);
    return <path key={k} d={`M${x - 14} ${y - fl} Q${x - 6} ${y - 4} ${x} ${y} Q${x + 6} ${y - 4} ${x + 14} ${y - fl}`} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />; })}</g>
);

/** Shooting star crossing the sky every `period` frames. */
export const ShootingStar: React.FC<{ f: number; period?: number; seed?: number }> = ({ f, period = 120, seed = 1 }) => {
  const t = (f % period) / 30;
  if (t > 1) return null;
  const x0 = 300 + rnd(Math.floor(f / period) + seed) * 1000, y0 = 80 + rnd(Math.floor(f / period) + seed + 3) * 200;
  const x = x0 + t * 520, y = y0 + t * 200;
  return <g opacity={Math.sin(t * Math.PI)}><line x1={x} y1={y} x2={x - 180} y2={y - 70} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} /><circle cx={x} cy={y} r={14} fill="url(#glowW)" /></g>;
};

/** Space backdrop with nebula clouds. */
export const Nebula: React.FC<{ f: number }> = ({ f }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <ellipse cx={400 + osc(f, 900, 30)} cy={300} rx={700} ry={360} fill="url(#nebA)" />
    <ellipse cx={1500} cy={800 + osc(f, 800, 20)} rx={760} ry={380} fill="url(#nebB)" />
    <ellipse cx={1200} cy={200} rx={500} ry={260} fill="url(#nebC)" />
  </g>
);

/** Full-screen color grade (top/bottom tint). */
export const Grade: React.FC<{ top: string; bottom: string; opacity?: number; id: string }> = ({ top, bottom, opacity = 0.25, id }) => (
  <g opacity={opacity} style={{ mixBlendMode: "soft-light" }}>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={top} /><stop offset="100%" stopColor={bottom} /></linearGradient>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </g>
);

/** Foreground swaying grass blades (place last for depth). */
export const GrassFront: React.FC<{ f: number; y?: number; color?: string; color2?: string; n?: number; h?: number; seed?: number }> = ({ f, y = 1080, color = "#4f7f3a", color2 = "#6d9a4a", n = 70, h = 110, seed = 1 }) => (
  <g>{[...Array(n)].map((_, k) => { const x = (k / n) * W + rnd(k + seed) * 40, hh = h * (0.6 + rnd(k * 3 + seed) * 0.8), sw = osc(f, 70 + rnd(k) * 40, 14, k * 9);
    return <path key={k} d={`M${x - 7} ${y} Q${x + sw * 0.4} ${y - hh * 0.6} ${x + sw} ${y - hh} Q${x + sw * 0.4 + 4} ${y - hh * 0.5} ${x + 7} ${y} Z`} fill={k % 3 ? color : color2} />; })}</g>
);

export const Flash: React.FC<{ f: number; at: number; dur?: number; color?: string }> = ({ f, at, dur = 10, color = "#fff" }) => {
  const t = f - at;
  if (t < 0 || t > dur) return null;
  return <rect width={W} height={H} fill={color} opacity={(1 - t / dur) * 0.9} />;
};
void C; void lin;
