import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { P, blink, osc, talk, rnd, lerp } from "./lib";
import { Anger, Dust, Exclaim, ShockLines, Sparkles, Sweat, Tears, Zzz } from "./fx";

export type Mood = "happy" | "sad" | "scared" | "angry" | "sleep" | "smug" | "shock";
export type Acc = "none" | "crown" | "hat" | "helmet" | "mitre" | "doctor" | "headband" | "bonnet";
export type Gesture =
  | "auto" | "idle" | "talk" | "point" | "wave" | "shrug" | "fist" | "handsUp" | "facepalm"
  | "cross" | "cheer" | "cover" | "droop" | "present" | "hold";

/** Stage tells characters when the current shot started, so they "act" (do a take) on every cut. */
export const ShotCtx = createContext<{ start: number }>({ start: 0 });

export type BeanProps = {
  x: number;
  y: number; // feet position
  s?: number;
  age?: "baby" | "kid" | "adult" | "old";
  mood?: Mood;
  /** mood changes over time: [frame, mood]. Each change triggers an acting "take". */
  moods?: [number, Mood][];
  hood?: string;
  acc?: Acc;
  talking?: boolean;
  facing?: 1 | -1;
  walk?: boolean;
  seed?: number;
  prop?: "none" | "sickle" | "stick" | "pitchfork" | "scroll" | "torch" | "spear" | "coinbag" | "cane";
  hourglass?: boolean;
  opacity?: number;
  lookX?: number; // pupils offset -1..1
  gesture?: Gesture;
  /** gesture changes over time: [frame, gesture] */
  gestures?: [number, Gesture][];
  /** frame at which the character drops into the shot (squash on landing + dust) */
  enter?: number;
  /** do an automatic take at the start of every shot (default true) */
  react?: boolean;
  /** lip sync: mouth openness 0..1 for this frame (overrides the procedural talk cycle) */
  mouth?: number;
};

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.34, 1.56, 0.64, 1); // overshoot
const kf = (t: number, xs: number[], ys: number[]) => interpolate(t, xs, ys, C);

/** current value of a [frame,value] timeline, plus when it last changed and the previous value */
function track<T>(list: [number, T][] | undefined, f: number, base: T): { v: T; at: number; prev: T } {
  let v = base, at = -9999, prev = base;
  if (list) for (const [fr, val] of [...list].sort((a, b) => a[0] - b[0])) if (f >= fr) { prev = v; v = val; at = fr; }
  return { v, at, prev };
}

/* ----- hand poses: [Lx, Ly, Rx, Ry] in local coords (R = side the character faces) ----- */
const GRIP: Record<string, [number, number, number]> = { // grip offset x,y and base rotation for props held in R hand
  sickle: [-3.5, -40, 20], stick: [-3, -50, 25], pitchfork: [-3.5, -110, 8], scroll: [-23, -30, 0],
  torch: [-4, -70, 0], spear: [-3.5, -160, 0], coinbag: [-22, 2, 0], cane: [-3.5, -10, 6],
};
function pose(g: Gesture, f: number, seed: number, walk: boolean, shake: number): number[] {
  const sw = walk ? osc(f, 28, 16, seed) : osc(f, 70, 3, seed);
  const tr = shake;
  switch (g) {
    case "talk": {
      const both = Math.floor((f + seed * 7) / 44) % 2 === 1;
      return [both ? 18 + osc(f, 22, 8) : 30, both ? 128 + osc(f, 11, 8) : 166, 154 + osc(f, 22, 10, seed), 126 + osc(f, 11, 10, seed)];
    }
    case "point": return [30, 166 + sw, 188 + osc(f, 12, 4), 98];
    case "wave": return [30, 166, 160 + osc(f, 9, 16), 46];
    case "shrug": return [6, 110 + osc(f, 30, 3), 164, 110 + osc(f, 30, 3)];
    case "fist": return [38, 150, 150, 84 + osc(f, 5, 7)];
    case "handsUp": return [4 + tr, 54 + tr, 166 - tr, 54 + tr];
    case "facepalm": return [34, 164, 100, 98];
    case "cross": return [108, 150, 62, 152];
    case "cheer": return [10, 18 + Math.abs(osc(f, 16, 10)), 160, 18 + Math.abs(osc(f, 16, 10, 8))];
    case "cover": return [74 + tr, 122, 96 + tr, 122];
    case "droop": return [42, 184, 128, 184];
    case "present": return [30, 166, 178, 136 + osc(f, 30, 4)];
    case "hold": return [30 + sw, 166, 140, 150];
    default: return [30 + sw, 166, 140 - sw, 166];
  }
}
const autoGesture = (mood: Mood, talking: boolean, prop: string, hourglass: boolean): Gesture => {
  if (prop !== "none") return "hold";
  if (hourglass) return "idle";
  if (talking) return mood === "angry" ? "fist" : mood === "shock" || mood === "scared" ? "shrug" : "talk";
  return mood === "sad" ? "droop" : mood === "scared" ? "cover" : mood === "shock" ? "handsUp" : mood === "angry" ? "fist" : mood === "smug" ? "cross" : mood === "sleep" ? "droop" : "idle";
};

/** Animated bean character (the channel mascot style). Feet at (x,y). Height ≈ 300*s px for adults. */
export const Bean: React.FC<BeanProps> = ({
  x, y, s = 1, age = "adult", mood = "happy", moods, hood = P.hood, acc = "none", talking = false,
  facing = 1, walk = false, seed = 0, prop = "none", hourglass = false, opacity = 1, lookX = 0,
  gesture = "auto", gestures, enter, react = true, mouth: lip,
}) => {
  const f = useCurrentFrame();
  const shot = useContext(ShotCtx);
  if (enter !== undefined && f < enter) return null;

  const sc = age === "baby" ? 0.55 : age === "kid" ? 0.75 : 1;
  const k = s * sc * 1.55;
  const ink = P.ink;

  /* ---------- mood + take timing ---------- */
  const m = track(moods, f, mood);
  const cur = m.v;
  let takeAt = m.at;
  if (takeAt < 0 && react) takeAt = shot.start + 3 + (seed % 5) * 2; // auto take on each cut, staggered
  const t = takeAt < -999 ? 999 : f - takeAt; // frames since take
  const te = enter !== undefined ? f - enter : 999;

  /* ---------- body dynamics ---------- */
  let sy = 1, jump = 0, rx = 0, rot = 0;
  if (t >= 0 && t < 30) {
    if (cur === "shock") { sy = kf(t, [0, 3, 7, 12, 15, 20], [1, 0.8, 1.22, 1.02, 0.84, 1]); jump = kf(t, [0, 3, 8, 12], [0, 0, 56, 0]); }
    else if (cur === "scared") { sy = kf(t, [0, 3, 8, 14], [1, 0.84, 1.1, 1]); jump = kf(t, [0, 4, 9], [0, 22, 0]); rx = kf(t, [0, 5, 18], [0, -30, -16]); }
    else if (cur === "angry") { sy = kf(t, [0, 4, 8, 12, 18], [1, 0.78, 1.14, 0.92, 1]); jump = kf(t, [0, 4, 8], [0, 14, 0]); }
    else if (cur === "happy") { sy = kf(t, [0, 3, 7, 11, 16], [1, 0.86, 1.12, 0.92, 1]); jump = kf(t, [0, 3, 8, 12], [0, 0, 30, 0]); }
    else if (cur === "smug") { sy = kf(t, [0, 6, 12], [1, 1.06, 1]); }
    else if (cur === "sad") { sy = kf(t, [0, 4, 10], [1, 1.04, 1]); }
  }
  if (cur === "scared" && t >= 18) rx = -16;
  // persistent posture
  const breathe = osc(f, cur === "angry" ? 20 : cur === "sleep" ? 90 : 60, cur === "angry" ? 0.03 : cur === "sleep" ? 0.035 : 0.018, seed * 11);
  if (cur === "sad") { sy *= lerp(1, 0.94, Math.min(1, Math.max(0, t) / 14)); rot -= 4; }
  if (cur === "angry") rot += 5;
  if (cur === "smug") rot -= 5 + osc(f, 50, 1.5);
  const tremble = cur === "scared" || (cur === "shock" && t > 20) ? osc(f, 2.3, 1.8, seed) : 0;
  if (cur === "happy" && !walk) jump += Math.max(0, osc(f, 46, 7, seed * 9));
  const bounce = walk ? Math.abs(osc(f, 14, 1, seed)) * 16 : 0;
  if (walk) sy *= 1 + osc(f, 7, 0.04, seed);
  let tilt = walk ? osc(f, 28, 5, seed) : osc(f, 90, 1.5, seed * 5);
  if (talking) tilt += osc(f, 24, 2.5, seed);
  // entrance drop
  let fall = 0;
  if (te < 30) {
    fall = te < 10 ? -lerp(420, 0, Easing.in(Easing.quad)(te / 10)) : 0;
    sy *= te < 10 ? 1.22 : kf(te, [10, 13, 18, 24], [0.72, 1.12, 0.96, 1]);
  }
  const sx = 1 + (1 - sy) * 0.7;

  /* ---------- face ---------- */
  const eo = cur === "sleep" ? 0 : blink(f, 90 + (seed % 5) * 9, seed);
  const mo = talking ? (lip !== undefined ? lip : talk(f, true, seed * 13)) : 0;
  const dartPer = cur === "scared" || cur === "shock" ? 11 : 46;
  const dk = Math.floor((f + seed * 53) / dartPer);
  const dart = (rnd(dk + seed) - 0.5) * (cur === "scared" ? 2 : 1.1);
  const px = Math.max(-1.3, Math.min(1.3, lookX + dart)) * 3.2;
  const py = cur === "sad" ? 3 : 0;
  const bigEyes = cur === "shock" && t >= 0 && t < 26 ? kf(t, [0, 4, 20, 26], [1, 1.45, 1.35, 1.15]) : cur === "shock" ? 1.15 : 1;
  const happySquint = cur === "happy" && t >= 2 && t < 16;

  let eyes: React.ReactNode;
  if (cur === "sleep" || happySquint) {
    eyes = cur === "sleep"
      ? <path d="M66 93 Q72 98 78 93 M92 93 Q98 98 104 93" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      : <path d="M65 95 Q72 85 79 95 M91 95 Q98 85 105 95" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />;
  } else if (cur === "scared" || cur === "shock") {
    const r = 9 * bigEyes;
    eyes = (<>
      <ellipse cx={72} cy={92} rx={r} ry={r * Math.max(eo, 0.15)} fill="#fff" stroke={ink} strokeWidth={4} />
      <ellipse cx={98} cy={92} rx={r} ry={r * Math.max(eo, 0.15)} fill="#fff" stroke={ink} strokeWidth={4} />
      <circle cx={72 + px} cy={93} r={(cur === "shock" ? 2.6 : 3.5) * eo} fill={ink} /><circle cx={98 + px} cy={93} r={(cur === "shock" ? 2.6 : 3.5) * eo} fill={ink} />
    </>);
  } else if (cur === "smug") {
    eyes = (<>
      <path d={`M${66 + px} 93 Q${72 + px} 101 ${78 + px} 93Z M${92 + px} 93 Q${98 + px} 101 ${104 + px} 93Z`} fill={ink} />
      <path d="M64 92 H80 M90 92 H106" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    </>);
  } else {
    const ry = (cur === "angry" ? 7 : cur === "sad" ? 8 : 9.5) * Math.max(eo, 0.1);
    const pr = eo > 0.35;
    eyes = (<>
      {[72, 98].map((ex) => <g key={ex}>
        <ellipse cx={ex} cy={93} rx={8} ry={ry} fill="#fff" stroke={ink} strokeWidth={3.5} />
        {pr && <ellipse cx={ex + px * 0.9} cy={94 + py * 0.8} rx={4.6} ry={Math.min(5.6, ry - 1)} fill={ink} />}
        {pr && <circle cx={ex + px * 0.9 - 1.6} cy={91.5 + py * 0.8} r={1.7} fill="#fff" />}
        {cur === "sad" && pr && <path d={`M${ex - 8} ${88} Q${ex} ${85} ${ex + 8} ${88}`} stroke={ink} strokeWidth={3} fill={P.skin} />}
      </g>)}
    </>);
  }
  const bl = -mo * 3; // brows lift while talking
  const wig = cur === "smug" ? Math.max(0, osc(f, 40, 5, seed)) : 0;
  const brows =
    cur === "angry" ? <path d={`M60 ${78 + bl} L80 ${88 + bl} M110 ${78 + bl} L90 ${88 + bl}`} stroke={ink} strokeWidth={5.5} strokeLinecap="round" />
    : cur === "sad" ? <path d={`M62 ${86 + bl} L80 ${80 + bl} M108 ${86 + bl} L90 ${80 + bl}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
    : cur === "smug" ? <path d={`M60 82 Q70 78 80 84 M90 ${80 - wig} Q100 ${76 - wig} 110 ${80 - wig}`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    : cur === "shock" || cur === "scared" ? <path d={`M62 ${74 - (bigEyes - 1) * 14} Q72 ${68 - (bigEyes - 1) * 14} 80 ${74 - (bigEyes - 1) * 14} M90 ${74 - (bigEyes - 1) * 14} Q98 ${68 - (bigEyes - 1) * 14} 108 ${74 - (bigEyes - 1) * 14}`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    : talking ? <path d={`M63 ${80 + bl} Q71 ${76 + bl} 79 ${80 + bl} M91 ${80 + bl} Q99 ${76 + bl} 107 ${80 + bl}`} stroke={ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    : null;
  let mouth: React.ReactNode;
  if (talking) {
    mouth = cur === "angry"
      ? <g><rect x={74 - mo * 3} y={106} width={22 + mo * 6} height={4 + mo * 10} rx={4} fill="#5a1e14" stroke={ink} strokeWidth={3} /><rect x={76 - mo * 3} y={107} width={18 + mo * 6} height={3} fill="#fff" /></g>
      : cur === "happy" || cur === "smug"
        ? <path d={`M${76 - mo * 2} 106 Q85 ${110 + mo * 12} ${94 + mo * 2} 106Z`} fill="#5a1e14" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        : <ellipse cx={85} cy={112} rx={6 + mo * 3} ry={1.5 + mo * 8} fill="#5a1e14" stroke={ink} strokeWidth={3} />;
  } else {
    mouth =
      cur === "sad" ? <path d="M77 116 Q85 109 93 116" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      : cur === "angry" ? <g><rect x={74} y={108} width={22} height={9} rx={3} fill="#fff" stroke={ink} strokeWidth={3} /><path d="M80 108 V117 M85 108 V117 M90 108 V117" stroke={ink} strokeWidth={1.6} /></g>
      : cur === "shock" ? <ellipse cx={85} cy={115} rx={6 * bigEyes} ry={8 * bigEyes} fill="#5a1e14" stroke={ink} strokeWidth={3.5} />
      : cur === "scared" ? <path d={`M75 ${114 + osc(f, 4, 1)} q2.5 -4 5 0 q2.5 4 5 0 q2.5 -4 5 0 q2.5 4 5 0`} fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
      : cur === "smug" ? <path d="M77 110 Q88 114 95 106" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      : cur === "sleep" ? <ellipse cx={85} cy={112} rx={4} ry={3 + osc(f, 90, 1.5)} fill="#5a1e14" />
      : happySquint ? <path d="M75 106 Q85 124 95 106Z" fill="#5a1e14" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      : <path d="M77 108 Q85 114 93 108" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />;
  }
  const old = age === "old" && (<path d="M58 80 Q72 70 82 80 M88 80 Q98 70 112 80" stroke="#eee" strokeWidth={7} fill="none" strokeLinecap="round" />);
  const flush = cur === "angry" ? 0.25 + Math.abs(osc(f, 20, 0.15)) : 0;

  /* ---------- head motion ---------- */
  const g = track(gestures, f, gesture);
  const gNow: Gesture = g.v === "auto" ? autoGesture(cur, talking, prop, hourglass) : g.v;
  const hdy = (talking ? osc(f, 9, 2.5, seed) : 0) + (cur === "sad" ? 6 : 0) + (gNow === "shrug" ? 5 : 0) + (gNow === "facepalm" ? 4 : 0);
  const hdx = talking ? osc(f, 18, 1.5, seed) : 0;
  const hr = (talking ? osc(f, 30, 3, seed) : 0) + (cur === "sad" ? -6 : 0) + (gNow === "shrug" ? osc(f, 30, 4) : 0);

  const accN =
    acc === "crown" ? <path d="M48 30 L56 -10 L72 14 L85 -18 L98 14 L114 -10 L122 30Z" fill="#e2b33c" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
    : acc === "hat" ? <g><ellipse cx={85} cy={30} rx={70} ry={14} fill="#3a2a3a" stroke={ink} strokeWidth={5} /><path d="M50 30 Q50 -20 85 -22 Q120 -20 120 30Z" fill="#3a2a3a" stroke={ink} strokeWidth={5} /><path d={`M108 0 Q140 ${-30 + osc(f, 20, 5)} 150 ${-10 + osc(f, 20, 6, 5)}`} stroke={P.red} strokeWidth={8} fill="none" /></g>
    : acc === "helmet" ? <path d="M40 50 Q40 -6 85 -8 Q130 -6 130 50 Z" fill="#9aa0a6" stroke={ink} strokeWidth={5} />
    : acc === "mitre" ? <path d="M58 34 L66 -30 L85 -48 L104 -30 L112 34Z" fill="#f3e6c6" stroke={ink} strokeWidth={5} />
    : acc === "headband" ? <path d="M36 62 Q85 46 134 62" stroke={P.red} strokeWidth={10} fill="none" />
    : acc === "bonnet" ? <path d="M40 70 Q40 0 85 0 Q130 0 130 70" fill="#efe6d3" stroke={ink} strokeWidth={5} />
    : null;
  const isDoc = acc === "doctor";
  const glint = (Math.floor((f + seed * 20) / 70) % 2) ? osc(f, 70, 3) : -osc(f, 70, 3);
  /** plague doctor: leather hood, long bird-beak mask, round brass goggles, wide-brim hat */
  const doctorMask = isDoc && (<g>
    <ellipse cx={85} cy={90} rx={41} ry={37} fill="#2e2824" stroke={ink} strokeWidth={5} />
    <path d="M50 70 Q85 60 120 70" stroke="#4a403a" strokeWidth={3} fill="none" strokeDasharray="5 4" />
    <path d="M98 80 C140 80 182 104 212 146 C178 132 140 126 98 120 Z" fill="#e8d9b4" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M104 100 C140 102 176 118 204 140" stroke="#b9a57a" strokeWidth={3} fill="none" />
    <path d="M110 86 l4 6 M124 90 l4 6 M138 95 l4 6 M152 101 l4 6 M166 109 l4 6" stroke="#8a7650" strokeWidth={2.5} strokeLinecap="round" />
    <circle cx={126} cy={104} r={2.6} fill={ink} /><circle cx={136} cy={107} r={2.6} fill={ink} />
    <path d="M44 84 H60 M110 82 H124" stroke="#5a4a3a" strokeWidth={5} />
    {[70, 98].map((ex, i) => <g key={ex}>
      <circle cx={ex} cy={84 - i * 2} r={14} fill="#c9a24a" stroke={ink} strokeWidth={4} />
      <circle cx={ex} cy={84 - i * 2} r={9} fill="#20302e" />
      <circle cx={ex} cy={84 - i * 2} r={9} fill="#7ad0c0" opacity={0.15 + Math.abs(osc(f, 40, 0.12, i * 9))} />
      <path d={`M${ex - 5 + glint} ${80 - i * 2} q3 -3 7 -2`} stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </g>)}
    <ellipse cx={85} cy={54} rx={84} ry={15} fill="#161412" stroke={ink} strokeWidth={5} />
    <path d="M50 54 Q46 2 85 0 Q124 2 120 54Z" fill="#161412" stroke={ink} strokeWidth={5} />
    <rect x={49} y={38} width={72} height={10} fill="#5a2a1a" stroke={ink} strokeWidth={2.5} />
    <path d="M60 16 Q70 8 84 8" stroke="#3a3632" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>);

  /* ---------- arms ---------- */
  const isBaby = age === "baby";
  const shakeAmt = cur === "scared" ? osc(f, 2.3, 3, seed) : 0;
  const p1 = pose(gNow, f, seed, walk, shakeAmt);
  let hands = p1;
  if (g.at > -999 || m.at > -999) {
    const prevG: Gesture = g.at >= m.at ? (g.prev === "auto" ? autoGesture(m.prev, talking, prop, hourglass) : g.prev) : autoGesture(m.prev, talking, prop, hourglass);
    const changeAt = Math.max(g.at, m.at);
    const bt = interpolate(f, [changeAt, changeAt + 8], [0, 1], { ...C, easing: ease });
    if (bt < 1) { const p0 = pose(prevG, f, seed, walk, shakeAmt); hands = p0.map((v, i) => lerp(v, p1[i], bt)); }
  }
  // angry with prop: brandish it
  if (prop !== "none" && prop !== "cane" && (cur === "angry")) { hands = [...hands]; hands[2] = 150; hands[3] = 108 - Math.abs(osc(f, 9, 16, seed)); }
  const [lx, ly, rhx, rhy] = hands;
  const shL: [number, number] = [44, 128 - (gNow === "shrug" ? 8 : 0)], shR: [number, number] = [126, 128 - (gNow === "shrug" ? 8 : 0)];
  const arm = (sh: [number, number], hx: number, hy: number, side: number) => {
    const mx = (sh[0] + hx) / 2, my = (sh[1] + hy) / 2;
    const dx = hx - sh[0], dy = hy - sh[1];
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if (nx * side < 0) { nx = -nx; ny = -ny; }
    const bend = Math.max(6, 26 - len * 0.12);
    const d = `M${sh[0]} ${sh[1]} Q${mx + nx * bend} ${my + ny * bend + 6} ${hx} ${hy}`;
    return (<g>
      <path d={d} stroke={ink} strokeWidth={17} fill="none" strokeLinecap="round" />
      <path d={d} stroke={hood} strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>);
  };
  const hand = (hx: number, hy: number, pointing = false) => (<g>
    {pointing && <path d={`M${hx} ${hy} L${hx + 18} ${hy - 2}`} stroke={ink} strokeWidth={9} strokeLinecap="round" />}
    {pointing && <path d={`M${hx} ${hy} L${hx + 18} ${hy - 2}`} stroke={P.skin} strokeWidth={4} strokeLinecap="round" />}
    <circle cx={hx} cy={hy} r={11} fill={isDoc ? "#4a3626" : P.skin} stroke={ink} strokeWidth={4} />
  </g>);

  const grip = GRIP[prop];
  const propRot = (grip ? grip[2] : 0) + osc(f, 20, cur === "angry" ? 14 : 5, seed);
  const propN = grip && (<g transform={`translate(${rhx} ${rhy}) rotate(${propRot}) translate(${grip[0]} ${grip[1]})`}>
    {prop === "sickle" ? <g><rect x={0} y={0} width={7} height={60} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d="M3 0 C40 -10 50 30 30 45 C40 20 25 5 3 10Z" fill="#c9c9c9" stroke={ink} strokeWidth={3} /></g>
    : prop === "stick" ? <rect x={0} y={0} width={6} height={90} rx={3} fill="#6b4a2a" stroke={ink} strokeWidth={3} />
    : prop === "pitchfork" ? <g><rect x={0} y={0} width={7} height={170} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d="M-18 0 V-40 M3 0 V-46 M24 0 V-40 M-18 0 H24" stroke="#888" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
    : prop === "scroll" ? <g><rect x={0} y={0} width={46} height={64} fill="#f3e6c6" stroke={ink} strokeWidth={4} /><rect x={-5} y={-6} width={56} height={12} rx={6} fill="#d9c08c" stroke={ink} strokeWidth={3} /><path d="M8 18 H38 M8 30 H34 M8 42 H38" stroke={ink} strokeWidth={2} /></g>
    : prop === "torch" ? <g><rect x={0} y={0} width={8} height={110} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d={`M4 0 C-14 -20 -4 -40 ${4 + osc(f, 6, 5)} -62 C14 -40 24 -20 4 0Z`} fill={P.warm} stroke={ink} strokeWidth={3} /><path d={`M4 -4 C-4 -16 0 -28 ${4 + osc(f, 5, 3, 2)} -40 C10 -28 12 -16 4 -4Z`} fill="#ffe08a" /></g>
    : prop === "cane" ? <g><rect x={0} y={0} width={7} height={96} rx={3} fill="#7a5232" stroke={ink} strokeWidth={3} /><circle cx={3.5} cy={-2} r={7} fill="#c9a24a" stroke={ink} strokeWidth={3} /></g>
    : prop === "spear" ? <g><rect x={0} y={0} width={7} height={240} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d="M-8 0 L3.5 -40 L15 0Z" fill="#aaa" stroke={ink} strokeWidth={3} /></g>
    : <path d="M0 50 C-8 10 8 -6 22 -6 C36 -6 52 10 44 50Z" fill="#8a5a33" stroke={ink} strokeWidth={4} />}
  </g>);
  const hg = hourglass && (<g transform={`translate(95 128) rotate(${12 + osc(f, 50, 4)})`}><rect x={0} y={0} width={44} height={7} rx={2} fill={ink} /><rect x={0} y={55} width={44} height={7} rx={2} fill={ink} /><path d="M5 7 L39 7 L24 31 L39 55 L5 55 L20 31Z" fill="#fff8e6" stroke={ink} strokeWidth={4} /><path d="M11 12 L33 12 L22 27Z" fill={P.red} /><path d="M10 52 L34 52 L22 41Z" fill={P.red} /><rect x={21} y={27} width={2.5} height={22} fill={P.red} opacity={Math.abs(osc(f, 8, 1))} /></g>);

  const body = isBaby
    ? <path d="M85 40 C45 40 35 80 38 115 C42 160 60 185 85 185 C110 185 128 160 132 115 C135 80 125 40 85 40Z" fill="#efe4cf" stroke={ink} strokeWidth={5} />
    : (<>
      <path d="M85 18 C40 18 28 70 30 105 C32 150 46 190 85 190 C124 190 138 150 140 105 C142 70 130 18 85 18Z" fill={hood} stroke={ink} strokeWidth={5} />
      {acc === "none" || acc === "headband" ? <path d={`M85 18 C70 4 58 ${2 + osc(f, 30, 2, seed)} 52 ${6 + osc(f, 30, 2, seed)} C62 10 70 16 74 24Z`} fill={hood} stroke={ink} strokeWidth={5} strokeLinejoin="round" /> : null}
    </>);
  const lift = (ph: number) => walk ? Math.max(0, osc(f, 14, 10, seed + ph)) : 0;
  const swing = (ph: number) => walk ? osc(f, 14, 14, seed + ph) : (cur === "scared" ? osc(f, 2.3, 2, ph) : 0);
  const pants = isDoc ? "#1c1a18" : "#4a3a2c", boot = isDoc ? "#0e0d0c" : "#3a2414";
  const leg = (hx: number, ph: number) => {
    const fx = hx + swing(ph), fy = 210 - lift(ph);
    return (<g key={ph}>
      <path d={`M${hx} 176 L${fx} ${fy - 6}`} stroke={ink} strokeWidth={18} strokeLinecap="round" />
      <path d={`M${hx} 176 L${fx} ${fy - 6}`} stroke={pants} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${fx - 12} ${fy} Q${fx - 12} ${fy - 14} ${fx + 2} ${fy - 14} Q${fx + 20} ${fy - 12} ${fx + 20} ${fy} Z`} fill={boot} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${fx - 6} ${fy - 9} Q${fx + 4} ${fy - 12} ${fx + 12} ${fy - 8}`} stroke="#6a4a30" strokeWidth={2} fill="none" opacity={isDoc ? 0 : 1} />
    </g>);
  };
  const feet = !isBaby && (<g>{leg(66, 0)}{leg(104, 7)}</g>);
  const belt = !isBaby && !isDoc && (<g>
    <path d="M34 150 Q85 166 136 150" stroke={ink} strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M34 150 Q85 166 136 150" stroke="#d9b46a" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d={`M96 160 q2 14 ${-4 + osc(f, 20, 3, seed)} 24 M100 160 q4 12 ${6 + osc(f, 20, 3, seed + 4)} 22`} stroke="#d9b46a" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M48 176 Q85 188 122 176" stroke="#000" strokeOpacity={0.25} strokeWidth={4} fill="none" />
  </g>);
  const cape = isDoc && (<path d={`M34 96 Q20 150 ${26 + osc(f, 30, 6)} 196 L144 196 Q150 150 136 96Z`} fill="#0f0e0d" stroke={ink} strokeWidth={5} opacity={0.9} />);

  const faceFx = acc !== "doctor";
  const landT = te < 30 ? te - 10 : cur === "shock" ? t - 12 : cur === "angry" ? t - 8 : cur === "happy" ? t - 12 : -1;

  return (
    <g opacity={opacity} transform={`translate(${x + (rx + tremble) * facing} ${y - bounce - jump + fall}) scale(${facing * k * sx} ${k * sy * (1 + breathe)}) rotate(${tilt + rot}) translate(-85 -210)`}>
      <Dust t={landT} />
      {feet}
      {!isBaby && arm(shL, lx, ly, -1)}
      {body}{belt}{cape}
      <g transform={`translate(${hdx} ${hdy}) rotate(${hr} 85 92)`}>
        {!isDoc && <ellipse cx={85} cy={isBaby ? 100 : 92} rx={38} ry={34} fill={P.skin} stroke={ink} strokeWidth={5} />}
        {flush > 0 && faceFx && <ellipse cx={85} cy={isBaby ? 100 : 92} rx={34} ry={30} fill={P.red} opacity={flush} />}
        {!isDoc && <g transform={isBaby ? "translate(0 8)" : ""}>
          {eyes}{brows}{mouth}{old}
          <path d={`M${84 + px * 0.4} 98 Q${92 + px * 0.4} 101 ${86 + px * 0.4} 106`} stroke={ink} strokeWidth={3} fill="#eab894" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={62} cy={104} rx={6} ry={3.5} fill="#e8a08a" opacity={cur === "happy" || cur === "smug" ? 0.95 : 0.6} />
          <ellipse cx={108} cy={104} rx={6} ry={3.5} fill="#e8a08a" opacity={cur === "happy" || cur === "smug" ? 0.95 : 0.6} />
          {faceFx && cur === "sad" && <Tears f={f} seed={seed} amt={Math.min(1, Math.max(0, t) / 12)} />}
        </g>}
        {accN}{doctorMask}
        {faceFx && cur === "scared" && <Sweat f={f} seed={seed} />}
        {faceFx && cur === "angry" && <Anger f={f} seed={seed} />}
        {faceFx && cur === "sleep" && <Zzz f={f} facing={facing} />}
      </g>
      {!isBaby && arm(shR, rhx, rhy, 1)}
      {hg}{propN}
      {!isBaby && hand(lx, ly)}
      {!isBaby && hand(rhx, rhy, gNow === "point")}
      {cur === "shock" && <ShockLines t={t} />}
      {cur === "shock" && <Exclaim t={t} facing={facing} />}
      {cur === "happy" && <Sparkles t={t - 2} />}
      {gNow === "shrug" && cur !== "shock" && <Exclaim t={(g.at > -999 ? f - g.at : t) - 4} facing={facing} q />}
    </g>
  );
};
