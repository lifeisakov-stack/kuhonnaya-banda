import { Easing, interpolate } from "remotion";

export const P = {
  ink: "#2b1d12",
  parch: "#ead9b5",
  parch2: "#d9c08c",
  red: "#c8281e",
  night: "#0f0c0a",
  night2: "#3a2a1c",
  warm: "#f2a541",
  hood: "#7a4e2d",
  skin: "#f3dcc0",
  grass: "#7d8a4a",
  field: "#c9a85a",
};
export const W = 1920;
export const H = 1080;
export const FPS = 30;

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 between frames a and b with ease-out */
export const prog = (f: number, a: number, b: number, ease = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(f, [a, b], [0, 1], { ...C, easing: ease });
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], C);
export const springIn = (f: number, a: number, dur = 18) =>
  interpolate(f, [a, a + dur], [0, 1], { ...C, easing: Easing.spring({ damping: 12, mass: 0.6 }) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const osc = (f: number, period: number, amp = 1, phase = 0) =>
  Math.sin(((f + phase) / period) * Math.PI * 2) * amp;
/** deterministic pseudo-random */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
/** blink: returns eye openness 0..1, blinking every ~period frames */
export const blink = (f: number, period = 95, seed = 0) => {
  const t = (f + seed * 37) % period;
  return t < 4 ? Math.abs(t - 2) / 2 : 1;
};
/** talking mouth openness from frame (syllable-ish rhythm) */
export const talk = (f: number, on: boolean, seed = 0) =>
  on ? Math.max(0, Math.sin((f + seed) * 0.9) * 0.6 + Math.sin((f + seed) * 0.37) * 0.4) : 0;
/** screen shake offset */
export const shake = (f: number, start: number, dur = 10, amp = 14) => {
  const t = f - start;
  if (t < 0 || t > dur) return { x: 0, y: 0 };
  const k = (1 - t / dur) * amp;
  return { x: (rnd(t + 1) - 0.5) * 2 * k, y: (rnd(t + 7) - 0.5) * 2 * k };
};
