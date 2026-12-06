import { Easing, interpolate } from "remotion";
export const W = 1080, H = 1920, FPS = 30;
export const C = {
  ink: "#1f1d2b", skin: "#f2c9a0", skinSh: "#e3b088", blush: "#f2a7a0",
  green: "#2fb36b", greenSh: "#25955a", purple: "#8b5cf6", purpleSh: "#7445e0",
  jeans: "#26345f", black: "#25242c", white: "#ffffff",
  hairZ: "#9b5a2a", hairF: "#1f1d2b",
  wall1: "#fbeedd", wall2: "#f6dcc0", floor1: "#e9bf93", floor2: "#dcae80",
  red: "#e5483b", blue: "#2f7be5", gcard: "#22b573", grey: "#8a8d99", yellow: "#ffd23f", plaque: "#23253a",
};
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const prog = (f: number, a: number, b: number, ease = Easing.bezier(0.16, 1, 0.3, 1)) => interpolate(f, [a, b], [0, 1], { ...CL, easing: ease });
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], CL);
export const pop = (f: number, a: number, dur = 14) => interpolate(f, [a, a + dur * 0.55, a + dur], [0, 1.12, 1], { ...CL, easing: Easing.out(Easing.quad) });
export const osc = (f: number, period: number, amp = 1, phase = 0) => Math.sin(((f + phase) / period) * Math.PI * 2) * amp;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const blink = (f: number, period = 100, seed = 0) => { const t = (f + seed * 37) % period; return t < 5 ? Math.abs(t - 2.5) / 2.5 : 1; };
