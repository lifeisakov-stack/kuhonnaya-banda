import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { C } from "./theme";

/* =====================================================================
   Procedural swimmers: the body is built around a spine that carries a
   travelling wave (head -> tail), so the whole animal undulates like a
   real swimmer instead of a rigid sticker with a wagging tail.
   Every patch / fin is attached in body coordinates and bends with it.
   ===================================================================== */

type P = [number, number];
type Prof = [number, number][]; // [u, thickness as fraction of length]

const lerpProf = (pr: Prof, u: number) => {
  if (u <= pr[0][0]) return pr[0][1];
  for (let i = 1; i < pr.length; i++) {
    if (u <= pr[i][0]) {
      const [u0, v0] = pr[i - 1];
      const [u1, v1] = pr[i];
      const t = (u - u0) / (u1 - u0);
      const s = t * t * (3 - 2 * t);
      return v0 + (v1 - v0) * s;
    }
  }
  return pr[pr.length - 1][1];
};

/** closed / open Catmull-Rom spline through points -> SVG path */
export const spline = (pts: P[], closed = true, tension = 0.5): string => {
  const n = pts.length;
  if (n < 2) return "";
  const g = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const k = tension / 3;
    const c1: P = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2: P = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (closed ? " Z" : "");
};

type Body = {
  at: (u: number) => { p: P; t: P; n: P };
  bp: (u: number, v: number) => P; // v: -1 bottom edge .. 0 spine .. +1 top edge
  fin: (u: number, pts: P[], rot?: number, pivot?: P) => P[]; // local pts (x along body, y up)
  outline: string;
  topLine: string;
  top: (u: number) => number;
  bot: (u: number) => number;
};

const makeBody = (o: { x0: number; x1: number; y: number; top: Prof; bot: Prof; amp: number; waves: number; time: number; head?: number }): Body => {
  const L = o.x1 - o.x0;
  const spineY = (u: number) => {
    const env = (o.head ?? 0.12) + (1 - (o.head ?? 0.12)) * Math.pow(1 - u, 2.2);
    return o.y + o.amp * L * env * Math.sin(o.time + Math.PI * 2 * o.waves * u);
  };
  const at = (u: number) => {
    const x = o.x0 + u * L;
    const y = spineY(u);
    const e = 0.004;
    const dy = (spineY(Math.min(1, u + e)) - spineY(Math.max(0, u - e))) / (L * (Math.min(1, u + e) - Math.max(0, u - e)));
    const len = Math.hypot(1, dy);
    const t: P = [1 / len, dy / len];
    const n: P = [t[1], -t[0]]; // "up" normal in SVG coords
    return { p: [x, y] as P, t, n };
  };
  const top = (u: number) => lerpProf(o.top, u) * L;
  const bot = (u: number) => lerpProf(o.bot, u) * L;
  const bp = (u: number, v: number): P => {
    const { p, n } = at(u);
    const d = v >= 0 ? v * top(u) : v * bot(u);
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  };
  const fin = (u: number, pts: P[], rot = 0, pivot: P = [0, 0]) => {
    const { p, t, n } = at(u);
    const c = Math.cos(rot), s = Math.sin(rot);
    return pts.map(([lx0, ly0]) => {
      const dx = lx0 - pivot[0], dy = ly0 - pivot[1];
      const lx = pivot[0] + dx * c - dy * s;
      const ly = pivot[1] + dx * s + dy * c;
      return [p[0] + t[0] * lx + n[0] * ly, p[1] + t[1] * lx + n[1] * ly] as P;
    });
  };
  const N = 34;
  const tp: P[] = [], bt: P[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    tp.push(bp(u, 1));
    bt.push(bp(u, -1));
  }
  const outline = spline([...tp, ...bt.reverse()], true);
  const topLine = spline(tp.slice(4), false);
  return { at, bp, fin, outline, topLine, top, bot };
};

const sc = (pts: P[], k: number, ox = 0, oy = 0): P[] => pts.map(([x, y]) => [ox + (x - ox) * k, oy + (y - oy) * k]);
const uid = () => useId().replace(/[^a-zA-Z0-9]/g, "");
const sw = (f: number, speed: number, phase: number) => -(f / 30) * Math.PI * 2 * 0.9 * speed + phase;

type AnimalProps = { w?: number; speed?: number; phase?: number; style?: React.CSSProperties };

/* ------------------------------------------------------------------ ORCA
   viewBox 0 -60 400 220 (faces right) — same frame as before so layouts hold */
export const VOrca: React.FC<AnimalProps & { bodyless?: boolean; fin?: "tall" | "port" | "starboard" | "female"; mask?: boolean; tie?: boolean; mouthOpen?: number; amp?: number; lit?: number }> = ({
  w = 400, speed = 1, phase = 0, fin = "tall", style, mask, tie, mouthOpen = 0, amp = 0.032, lit = 1, bodyless,
}) => {
  const f = useCurrentFrame();
  const id = uid();
  const time = sw(f, speed, phase);
  const B = makeBody({
    x0: 92, x1: 394, y: 86, amp: speed === 0 ? 0 : amp, waves: 0.55, time,
    top: [[0, 0.036], [0.1, 0.068], [0.25, 0.125], [0.45, 0.165], [0.65, 0.165], [0.82, 0.138], [0.92, 0.1], [0.975, 0.06], [1, 0.016]],
    bot: [[0, 0.034], [0.1, 0.06], [0.25, 0.115], [0.45, 0.158], [0.68, 0.17], [0.84, 0.14], [0.93, 0.096], [0.985, 0.046], [1, 0.016]],
  });
  const pec = Math.sin(time * 0.7 + 1) * 0.18;
  const t55 = B.top(0.55);
  const finPts: Record<string, P[]> = {
    tall: [[44, t55 - 8], [22, t55 + 60], [8, t55 + 116], [0, t55 + 132], [-6, t55 + 128], [-12, t55 + 96], [-26, t55 + 36], [-48, t55 - 8]],
    female: [[42, t55 - 8], [20, t55 + 40], [-2, t55 + 72], [-12, t55 + 74], [-16, t55 + 60], [-26, t55 + 26], [-46, t55 - 8]],
    port: [[42, t55 - 8], [32, t55 + 52], [16, t55 + 90], [-14, t55 + 104], [-52, t55 + 84], [-64, t55 + 66], [-36, t55 + 80], [-8, t55 + 70], [-20, t55 + 30], [-46, t55 - 8]],
    starboard: [[44, t55 - 8], [20, t55 + 30], [8, t55 + 70], [36, t55 + 80], [64, t55 + 62], [58, t55 + 82], [22, t55 + 104], [-12, t55 + 92], [-30, t55 + 52], [-42, t55 - 8]],
  };
  const flukes = B.fin(0, sc([[12, 13], [-20, 15], [-56, 24], [-78, 20], [-80, 10], [-70, 2], [-80, -8], [-78, -16], [-56, -16], [-20, -11], [12, -13]], 0.72));
  const b76 = B.bot(0.76);
  const pecPts = B.fin(0.76, sc([[18, -b76 + 10], [8, -b76 - 30], [-14, -b76 - 74], [-34, -b76 - 84], [-44, -b76 - 72], [-30, -b76 - 34], [-14, -b76 + 8]], 0.68, 0, -b76), pec, [0, -b76 + 4]);
  const pecFar = B.fin(0.72, sc([[16, -b76 + 12], [4, -b76 - 18], [-18, -b76 - 46], [-32, -b76 - 48], [-30, -b76 - 30], [-14, -b76 + 10]], 0.68, 0, -b76), -pec * 0.8, [0, -b76 + 4]);
  // white patches (u, v)
  const belly: P[] = ([[0.995, -0.3], [0.95, -0.52], [0.88, -0.7], [0.8, -0.84], [0.7, -0.8], [0.58, -0.6], [0.48, -0.44], [0.4, -0.16], [0.35, 0.2], [0.305, 0.3], [0.27, 0.14], [0.26, -0.4], [0.28, -0.9], [0.4, -1], [0.6, -1], [0.8, -1], [0.93, -0.92], [0.985, -0.62]] as P[]).map(([u, v]) => B.bp(u, v));
  const eyePatch: P[] = ([[0.73, 0.3], [0.76, 0.52], [0.83, 0.6], [0.885, 0.52], [0.9, 0.38], [0.86, 0.27], [0.79, 0.24]] as P[]).map(([u, v]) => B.bp(u, v));
  const saddle: P[] = ([[0.64, 0.97], [0.58, 0.78], [0.5, 0.7], [0.4, 0.74], [0.33, 0.9], [0.38, 1], [0.5, 1.02]] as P[]).map(([u, v]) => B.bp(u, v));
  const sheen: P[] = ([[0.25, 0.55], [0.45, 0.72], [0.65, 0.7], [0.85, 0.55]] as P[]).map(([u, v]) => B.bp(u, v));
  const eye = B.bp(0.885, 0.12);
  const m0 = B.bp(0.845, -0.18), m1 = B.bp(0.93, -0.12 - mouthOpen * 0.02), m2 = B.bp(0.995, -0.05);
  const jaw = B.bp(0.93, -0.12 - mouthOpen * 0.06);
  return (
    <svg viewBox="0 -60 400 220" width={w} height={(w * 220) / 400} style={{ overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={`ob${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a333b" />
          <stop offset="0.45" stopColor="#12171c" />
          <stop offset="1" stopColor="#07090b" />
        </linearGradient>
        <linearGradient id={`ow${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#e9f0f2" />
          <stop offset="1" stopColor="#a9bcc4" />
        </linearGradient>
        <linearGradient id={`of${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c353d" />
          <stop offset="1" stopColor="#090b0d" />
        </linearGradient>
        <filter id={`bl${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {!bodyless && (<>
      {/* far pectoral */}
      <path d={spline(pecFar)} fill="#06080a" />
      <path d={spline(flukes)} fill={`url(#of${id})`} />
      <path d={spline(B.fin(0.55, sc(finPts[fin], 0.66, 0, t55)))} fill={`url(#of${id})`} />
      <path d={spline(B.fin(0.55, sc(finPts[fin].slice(1, -1).map(([x, y]) => [x * 0.5 - 4, y - 6] as P), 0.66, 0, t55)))} fill="rgba(140,190,210,0.08)" />
      <path d={B.outline} fill={`url(#ob${id})`} />
      <path d={spline(saddle)} fill="#5f6a73" opacity={0.85} />
      <path d={spline(belly)} fill={`url(#ow${id})`} />
      <path d={spline(eyePatch)} fill="#f6fafb" />
      {lit > 0 && <path d={spline(sheen, false)} stroke="rgba(170,220,240,0.22)" strokeWidth={9} fill="none" strokeLinecap="round" filter={`url(#bl${id})`} opacity={lit} />}
      {lit > 0 && <path d={B.topLine} stroke="rgba(160,225,245,0.45)" strokeWidth={2} fill="none" opacity={lit} />}
      {/* mouth */}
      {mouthOpen > 0 ? (
        <path d={`M${m0[0]} ${m0[1]} Q${m1[0]} ${m1[1] - 4} ${m2[0]} ${m2[1]} Q${jaw[0] + 6} ${jaw[1] + mouthOpen * 1.6} ${m0[0]} ${m0[1]} Z`} fill="#3a1416" stroke="#0b0d0f" strokeWidth={1.5} />
      ) : (
        <path d={`M${m0[0]} ${m0[1]} Q${m1[0]} ${m1[1] + 2} ${m2[0]} ${m2[1]}`} stroke="#3c464e" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      )}
      <circle cx={eye[0]} cy={eye[1]} r={3.2} fill="#050607" />
      <circle cx={eye[0] + 1} cy={eye[1] - 1} r={1} fill="#cfe7ef" />
      <path d={spline(pecPts)} fill={`url(#of${id})`} />
      </>)}
      {mask && (() => {
        const a = B.bp(0.84, 0.25), b = B.bp(1.0, 0.1), c = B.bp(1.0, -0.6), d = B.bp(0.86, -0.75);
        return (
          <g>
            <path d={`M${a[0]} ${a[1]} L${b[0] + 6} ${b[1]} L${c[0] + 6} ${c[1]} L${d[0]} ${d[1]} Z`} fill="#8fd0e2" stroke="#5aa9c0" strokeWidth={1.5} />
            <path d={`M${a[0]} ${a[1] + 3} L${a[0] - 42} ${a[1] - 8} M${d[0]} ${d[1] - 3} L${d[0] - 42} ${d[1] - 2}`} stroke="#8fd0e2" strokeWidth={2.4} />
          </g>
        );
      })()}
      {tie && (() => {
        const k = B.bp(0.8, -0.95);
        return (
          <g transform={`translate(${k[0]} ${k[1]})`}>
            <path d="M-8 0 L8 0 L4 8 L-4 8 Z" fill={C.red} />
            <path d="M-4 7 L-11 38 L0 48 L11 38 L4 7 Z" fill={C.red} />
          </g>
        );
      })()}
    </svg>
  );
};

/* ------------------------------------------------------------ GREAT WHITE
   viewBox 0 -40 400 200 (faces right) */
export const VShark: React.FC<AnimalProps & { bodyless?: boolean; tint?: string; belly?: string; crown?: boolean; upside?: boolean; scared?: boolean; xray?: boolean; liver?: number; cut?: boolean; teeth?: boolean; mouthOpen?: number; amp?: number; scars?: boolean; lit?: number }> = ({
  w = 400, speed = 1, phase = 0, style, tint, belly, crown, upside, scared, xray, liver = 0, cut, teeth, mouthOpen = 0, amp = 0.03, scars = true, lit = 1, bodyless,
}) => {
  const f = useCurrentFrame();
  const id = uid();
  const time = sw(f, speed, phase);
  const B = makeBody({
    x0: 84, x1: 396, y: 82, amp: speed === 0 ? 0 : amp, waves: 0.6, time, head: 0.08,
    top: [[0, 0.02], [0.1, 0.028], [0.25, 0.058], [0.42, 0.108], [0.58, 0.134], [0.72, 0.128], [0.85, 0.1], [0.93, 0.07], [0.975, 0.04], [0.995, 0.012], [1, 0.004]],
    bot: [[0, 0.02], [0.1, 0.026], [0.25, 0.05], [0.42, 0.095], [0.6, 0.125], [0.74, 0.126], [0.86, 0.098], [0.94, 0.068], [0.985, 0.036], [1, 0.014]],
  });
  const top = tint ?? "#5e7380";
  const mid = tint ? tint : "#7a8f9a";
  const bel = belly ?? "#eef3f3";
  const pec = Math.sin(time * 0.6 + 0.6) * 0.08;
  const tailExtra = speed === 0 ? 0 : Math.cos(time) * 0.12;
  const t56 = B.top(0.56), b72 = B.bot(0.72), b36 = B.bot(0.36), b13 = B.bot(0.13), t12 = B.top(0.12);
  const caudal = B.fin(0, sc([[8, 10], [-14, 26], [-46, 72], [-62, 96], [-56, 96], [-38, 52], [-24, 8], [-28, -8], [-44, -50], [-50, -62], [-40, -58], [-14, -20], [8, -10]], 0.78), tailExtra, [0, 0]);
  const dorsal = B.fin(0.56, sc([[32, t56 - 6], [10, t56 + 50], [-4, t56 + 84], [-12, t56 + 88], [-16, t56 + 78], [-22, t56 + 44], [-44, t56 - 6]], 0.7, 0, t56));
  const pecN = B.fin(0.72, sc([[24, -b72 + 8], [2, -b72 - 30], [-28, -b72 - 70], [-44, -b72 - 82], [-44, -b72 - 70], [-26, -b72 - 30], [-14, -b72 + 6]], 0.74, 0, -b72), pec, [0, -b72 + 4]);
  const pecF = B.fin(0.7, sc([[18, -b72 + 8], [0, -b72 - 18], [-20, -b72 - 40], [-30, -b72 - 42], [-26, -b72 - 26], [-12, -b72 + 6]], 0.74, 0, -b72), -pec, [0, -b72 + 4]);
  const d2 = B.fin(0.12, [[6, t12 - 2], [-4, t12 + 13], [-10, t12 + 13], [-13, t12 - 2]]);
  const anal = B.fin(0.13, [[6, -b13 + 2], [-6, -b13 - 13], [-12, -b13 - 12], [-13, -b13 + 2]]);
  const pelv = B.fin(0.36, [[10, -b36 + 3], [-8, -b36 - 22], [-17, -b36 - 22], [-15, -b36 + 3]]);
  // jagged countershading line
  const cs: P[] = [];
  for (let i = 0; i <= 26; i++) {
    const u = 0.04 + (0.955 * i) / 26;
    const v = -0.16 + 0.07 * Math.sin(u * 31 + 1) + 0.05 * Math.sin(u * 79) + 0.035 * Math.sin(u * 173) + (u > 0.82 ? (u - 0.82) * 1.4 : 0) + (u < 0.15 ? (0.15 - u) * 1.5 : 0);
    cs.push(B.bp(u, v));
  }
  for (let i = 26; i >= 0; i--) cs.push(B.bp(0.04 + (0.955 * i) / 26, -1.02));
  const sheen: P[] = ([[0.2, 0.5], [0.45, 0.68], [0.7, 0.66], [0.9, 0.45]] as P[]).map(([u, v]) => B.bp(u, v));
  const eye = B.bp(0.935, 0.26);
  const mouthPts: P[] = [B.bp(0.835, -0.5), B.bp(0.9, -0.62 - mouthOpen * 0.01), B.bp(0.965, -0.55), B.bp(0.995, -0.25)];
  const lowJaw: P[] = [B.bp(0.835, -0.5), B.bp(0.9, -0.8 - mouthOpen * 0.09), B.bp(0.975, -0.9 - mouthOpen * 0.08)];
  const liverPts: P[] = ([[0.5, -0.1], [0.62, 0.25], [0.76, 0.22], [0.82, -0.05], [0.72, -0.4], [0.58, -0.38]] as P[]).map(([u, v]) => B.bp(u, v));
  const cutA = B.bp(0.66, -0.98), cutB = B.bp(0.8, -0.95);
  const crownAt = B.bp(0.58, 1);
  return (
    <svg viewBox="0 -40 400 200" width={w} height={(w * 200) / 400} style={{ overflow: "visible", ...style, transform: upside ? "scaleY(-1)" : undefined }}>
      <defs>
        <linearGradient id={`sb${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint ? tint : "#4e616c"} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={top} />
        </linearGradient>
        <linearGradient id={`sw${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bel} />
          <stop offset="0.7" stopColor={belly ? belly : "#dce5e8"} />
          <stop offset="1" stopColor={belly ? belly : "#9fb1b9"} />
        </linearGradient>
        <linearGradient id={`sf${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tint ? tint : "#6b808b"} />
          <stop offset="1" stopColor={tint ? tint : "#3f505a"} />
        </linearGradient>
        <filter id={`bl${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {!bodyless && (<>
      <path d={spline(pecF)} fill="#33434c" />
      <path d={spline(caudal)} fill={`url(#sf${id})`} />
      <path d={spline(d2)} fill={`url(#sf${id})`} />
      <path d={spline(anal)} fill={`url(#sf${id})`} />
      <path d={spline(pelv)} fill={`url(#sf${id})`} />
      <path d={spline(dorsal)} fill={`url(#sf${id})`} />
      <path d={B.outline} fill={`url(#sb${id})`} />
      <path d={spline(cs)} fill={`url(#sw${id})`} />
      {lit > 0 && <path d={spline(sheen, false)} stroke="rgba(220,245,255,0.22)" strokeWidth={8} fill="none" strokeLinecap="round" filter={`url(#bl${id})`} opacity={lit} />}
      {lit > 0 && <path d={B.topLine} stroke="rgba(190,235,250,0.5)" strokeWidth={1.8} fill="none" opacity={lit} />}
      {/* gills */}
      {[0, 1, 2, 3, 4].map((i) => {
        const u = 0.79 + i * 0.022;
        const a = B.bp(u, 0.42 - i * 0.03), b = B.bp(u - 0.012, -0.05), c = B.bp(u, -0.5 + i * 0.03);
        return <path key={i} d={`M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`} stroke="rgba(30,40,46,0.55)" strokeWidth={1.6} fill="none" />;
      })}
      {scars && [[0.6, 0.55, 0.66, 0.4], [0.68, 0.62, 0.72, 0.5], [0.5, 0.3, 0.55, 0.42]].map(([u0, v0, u1, v1], i) => {
        const a = B.bp(u0, v0), b = B.bp(u1, v1);
        return <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke="rgba(220,235,240,0.28)" strokeWidth={1.2} />;
      })}
      {/* mouth */}
      {mouthOpen > 0 || teeth ? (
        <g>
          <path d={`${spline(mouthPts, false)} L${lowJaw[2][0]} ${lowJaw[2][1]} Q${lowJaw[1][0]} ${lowJaw[1][1]} ${lowJaw[0][0]} ${lowJaw[0][1]} Z`} fill="#4a1a1e" />
          {new Array(9).fill(0).map((_, i) => {
            const u = 0.85 + i * 0.016;
            const a = B.bp(u, -0.56 - (i < 5 ? 0.06 : 0));
            const b = B.bp(u + 0.007, -0.56 - 0.12 - mouthOpen * 0.015);
            const c = B.bp(u + 0.014, -0.56);
            return <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} Z`} fill="#f4f1e8" />;
          })}
        </g>
      ) : (
        <path d={spline(mouthPts, false)} stroke="#26323a" strokeWidth={2} fill="none" strokeLinecap="round" />
      )}
      {/* eye */}
      <circle cx={eye[0]} cy={eye[1]} r={scared ? 5.5 : 3.6} fill={scared ? "#f8fbfb" : "#060708"} />
      {scared ? <circle cx={eye[0] + 1.2} cy={eye[1]} r={2.2} fill="#060708" /> : <circle cx={eye[0] + 1} cy={eye[1] - 1.1} r={1} fill="#d8eef5" />}
      <path d={spline(pecN)} fill={`url(#sf${id})`} />
      </>)}
      {bodyless && scared && (<><circle cx={eye[0]} cy={eye[1]} r={5.5} fill="#f8fbfb" /><circle cx={eye[0] + 1.2} cy={eye[1]} r={2.2} fill="#060708" /></>)}
      {xray && (
        <g>
          <path d={B.outline} fill="rgba(6,30,46,0.78)" stroke="#7fd3ea" strokeWidth={2} />
          {new Array(16).fill(0).map((_, i) => {
            const u = 0.12 + i * 0.05;
            const a = B.bp(u, 0.6), b = B.bp(u, -0.6);
            return <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke="rgba(127,211,234,0.25)" strokeWidth={1.4} />;
          })}
          <path d={spline([B.bp(0.08, 0.1), B.bp(0.5, 0.15), B.bp(0.9, 0.2)], false)} stroke="#7fd3ea" strokeWidth={2.4} strokeDasharray="6 5" fill="none" />
          <path d={spline(liverPts)} fill={C.yellow} opacity={1 - liver} stroke="#ffe08a" strokeWidth={2} />
          {liver > 0.5 && <path d={spline(liverPts)} fill="none" stroke={C.red} strokeWidth={2.5} strokeDasharray="5 4" />}
        </g>
      )}
      {cut && (
        <g>
          <path d={`M${cutA[0]} ${cutA[1]} Q${(cutA[0] + cutB[0]) / 2} ${cutA[1] + 8} ${cutB[0]} ${cutB[1]}`} stroke="#6b0f14" strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d={`M${cutA[0]} ${cutA[1]} Q${(cutA[0] + cutB[0]) / 2} ${cutA[1] + 8} ${cutB[0]} ${cutB[1]}`} stroke={C.red} strokeWidth={3} strokeLinecap="round" fill="none" />
        </g>
      )}
      {crown && (
        <g transform={`translate(${crownAt[0] - 32} ${crownAt[1] - 70})`}>
          <path d="M0 40 L6 6 L20 26 L32 0 L44 26 L58 6 L64 40 Z" fill={C.yellow} stroke="#b88a1b" strokeWidth={2} />
          <circle cx={32} cy={30} r={4} fill={C.red} />
        </g>
      )}
    </svg>
  );
};

/* ---------- SEAL (faces right) viewBox 0 0 200 90 ---------- */
export const VSeal: React.FC<AnimalProps & { tint?: string }> = ({ w = 160, speed = 1, phase = 0, style, tint }) => {
  const f = useCurrentFrame();
  const id = uid();
  const time = sw(f, speed * 1.4, phase);
  const B = makeBody({
    x0: 30, x1: 196, y: 50, amp: speed === 0 ? 0 : 0.04, waves: 0.5, time,
    top: [[0, 0.03], [0.2, 0.08], [0.5, 0.12], [0.75, 0.1], [0.86, 0.06], [0.92, 0.075], [0.98, 0.05], [1, 0.02]],
    bot: [[0, 0.03], [0.2, 0.07], [0.5, 0.11], [0.75, 0.09], [0.86, 0.06], [0.92, 0.06], [0.98, 0.04], [1, 0.02]],
  });
  const fl = B.fin(0, [[4, 4], [-14, 16], [-26, 18], [-22, 4], [-26, -10], [-14, -14], [4, -4]], Math.sin(time) * 0.2);
  const fr = B.fin(0.66, [[6, -12], [-4, -34], [-14, -38], [-14, -26], [-6, -10]], Math.sin(time * 0.8) * 0.25, [0, -10]);
  const eye = B.bp(0.94, 0.35);
  const nose = B.bp(0.995, 0.1);
  return (
    <svg viewBox="0 0 200 90" width={w} height={(w * 90) / 200} style={{ overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={`se${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint ?? "#5b5046"} />
          <stop offset="0.55" stopColor={tint ?? "#7d7063"} />
          <stop offset="1" stopColor="#b3a591" />
        </linearGradient>
      </defs>
      <path d={spline(fl)} fill="#4a4038" />
      <path d={B.outline} fill={`url(#se${id})`} />
      <path d={B.topLine} stroke="rgba(230,240,240,0.35)" strokeWidth={1.4} fill="none" />
      <circle cx={eye[0]} cy={eye[1]} r={3} fill="#0b0b0b" />
      <circle cx={eye[0] + 0.8} cy={eye[1] - 0.8} r={0.9} fill="#fff" />
      <circle cx={nose[0]} cy={nose[1]} r={2} fill="#1a1412" />
      <path d={`M${nose[0] - 4} ${nose[1] + 3} l10 -2 M${nose[0] - 4} ${nose[1] + 4} l10 3`} stroke="rgba(240,240,230,0.6)" strokeWidth={0.8} />
      <path d={spline(fr)} fill="#4f453c" />
    </svg>
  );
};

/* ---------- PENGUIN viewBox 0 0 60 100 ---------- */
export const Penguin: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 60, style }) => {
  const f = useCurrentFrame();
  const r = Math.sin(f / 8) * 4;
  return (
    <svg viewBox="0 0 60 100" width={w} height={(w * 100) / 60} style={{ overflow: "visible", ...style }}>
      <g style={{ transformOrigin: "30px 95px", rotate: `${r}deg` }}>
        <ellipse cx={30} cy={58} rx={22} ry={36} fill="#16191c" />
        <ellipse cx={30} cy={64} rx={15} ry={28} fill="#f5f5f5" />
        <path d="M18 60 h24" stroke="#16191c" strokeWidth={3} opacity={0.7} />
        <circle cx={30} cy={22} r={14} fill="#16191c" />
        <path d="M20 24 C24 14 36 14 40 24" stroke="#fff" strokeWidth={3} fill="none" />
        <circle cx={35} cy={20} r={1.8} fill="#fff" />
        <path d="M40 24 L52 28 L40 30 Z" fill="#e8a33a" />
        <path d="M20 94 L28 92 L26 98 Z M34 92 L42 94 L36 98 Z" fill="#e8a33a" />
      </g>
    </svg>
  );
};

/* ---------- STICK FIGURE (the viewer, "YOU") viewBox 0 0 60 140 ---------- */
export const Stick: React.FC<{ h?: number; color?: string; wave?: boolean; style?: React.CSSProperties }> = ({ h = 140, color = C.white, wave, style }) => {
  const f = useCurrentFrame();
  const a = wave ? Math.sin(f / 4) * 20 : 0;
  return (
    <svg viewBox="0 0 60 140" width={(h * 60) / 140} height={h} style={{ overflow: "visible", ...style }}>
      <circle cx={30} cy={16} r={12} fill={color} />
      <path d="M30 28 L30 88 M30 88 L14 134 M30 88 L46 134 M30 46 L10 74" stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" />
      <g style={{ transformOrigin: "30px 46px", rotate: `${-a}deg` }}>
        <path d={wave ? "M30 46 L52 20" : "M30 46 L50 74"} stroke={color} strokeWidth={7} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* ---------- FISH ---------- */
export const Fish: React.FC<{ w?: number; color?: string }> = ({ w = 26, color = "#9fc7d3" }) => (
  <svg viewBox="-6 0 32 12" width={w} height={(w * 12) / 26} style={{ overflow: "visible" }}>
    <path d="M2 6 C8 0 18 0 24 6 C18 12 8 12 2 6 Z M2 6 L-4 1 L-4 11 Z" fill={color} />
    <circle cx={19} cy={5} r={1} fill="#123" />
  </svg>
);

/* ---------- BOAT viewBox 0 0 300 120 ---------- */
export const Boat: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 300, style }) => (
  <svg viewBox="0 0 300 120" width={w} height={(w * 120) / 300} style={{ overflow: "visible", ...style }}>
    <defs>
      <linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#b9c6cc" /></linearGradient>
    </defs>
    <path d="M10 70 L290 70 L262 110 L40 110 Z" fill="url(#hull)" />
    <path d="M24 90 L276 90" stroke={C.red} strokeWidth={6} />
    <rect x={90} y={34} width={120} height={36} rx={4} fill="#dfe6e9" />
    <rect x={104} y={42} width={22} height={16} fill="#20404f" />
    <rect x={138} y={42} width={22} height={16} fill="#20404f" />
    <rect x={172} y={42} width={22} height={16} fill="#20404f" />
    <path d="M150 34 L150 4" stroke="#cfd8dc" strokeWidth={4} />
    <path d="M60 70 v-14 h170 v14" stroke="#aab6bb" strokeWidth={3} fill="none" />
  </svg>
);

/* ---------- HELICOPTER viewBox 0 0 300 140 ---------- */
export const Heli: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 300, style }) => {
  const f = useCurrentFrame();
  const r = Math.abs(Math.sin(f * 1.3));
  return (
    <svg viewBox="0 0 300 140" width={w} height={(w * 140) / 300} style={{ overflow: "visible", ...style }}>
      <ellipse cx={150} cy={18} rx={140 * r + 10} ry={4} fill="#cfd8dc" opacity={0.8} />
      <path d="M150 18 L150 40" stroke="#9aa5ab" strokeWidth={5} />
      <path d="M96 60 C100 40 180 36 200 48 C214 56 214 86 196 92 L110 92 C96 92 92 76 96 60 Z" fill={C.red} />
      <path d="M180 50 C196 52 204 62 204 74 L176 74 Z" fill="#9fd6ea" />
      <path d="M100 66 L20 58 L14 46 L6 48 L12 72 L100 78 Z" fill={C.red} />
      <path d="M110 104 L200 104 M126 92 L120 104 M184 92 L190 104" stroke="#9aa5ab" strokeWidth={4} />
    </svg>
  );
};

/* ---------- CAR silhouette viewBox 0 0 200 80 ---------- */
export const Car: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 200, style }) => (
  <svg viewBox="0 0 200 80" width={w} height={(w * 80) / 200} style={style}>
    <path d="M10 56 L14 38 C20 34 40 32 54 30 L78 12 C90 6 130 6 146 14 L170 32 C186 34 194 40 194 56 Z" fill="rgba(240,245,245,0.25)" stroke={C.white} strokeWidth={3} />
    <circle cx={50} cy={60} r={14} fill={C.deep} stroke={C.white} strokeWidth={3} />
    <circle cx={152} cy={60} r={14} fill={C.deep} stroke={C.white} strokeWidth={3} />
  </svg>
);
