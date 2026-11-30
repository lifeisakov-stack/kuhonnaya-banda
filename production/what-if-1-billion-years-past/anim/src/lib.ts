import { Easing, interpolate } from "remotion";
export const W = 1920, H = 1080, FPS = 30;
export const C = {
  ink: "#141414", red: "#d8392b", red2: "#a92a1f", pack: "#8a5a34", cap: "#c9a96a", cap2: "#9c7f45",
  brass: "#d9a440", brass2: "#a8742a", brass3: "#f3c86a", teal: "#2f7f86", teal2: "#1f5a60", glow: "#ffcf5a",
  sky1: "#9fcbe6", sky2: "#e9f1ea", cloud: "#fbfbf6", cloud2: "#dde6ea",
  space1: "#070b1c", space2: "#151a36", ocean: "#2f6fae", ocean2: "#245a92", land: "#77ab52", land2: "#5d8f3f",
  dirt: "#8b7058", dirt2: "#6f5744", gold: "#e0b04f", sub: "#ffb347",
};
const K = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...K, easing: Easing.bezier(0.16, 1, 0.3, 1) });
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], K);
export const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...K, easing: Easing.bezier(0.45, 0, 0.55, 1) });
export const pop = (f: number, a: number, dur = 16) => interpolate(f, [a, a + dur], [0, 1], { ...K, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const osc = (f: number, period: number, amp = 1, phase = 0) => Math.sin(((f + phase) / period) * Math.PI * 2) * amp;
export const rnd = (seed: number) => { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const blink = (f: number, period = 100, seed = 0) => { const t = (f + seed * 37) % period; return t < 5 ? Math.abs(t - 2.5) / 2.5 : 1; };
export const shake = (f: number, start: number, dur = 12, amp = 14) => {
  const t = f - start; if (t < 0 || t > dur) return { x: 0, y: 0 };
  const k = (1 - t / dur) * amp; return { x: (rnd(t + 1) - 0.5) * 2 * k, y: (rnd(t + 7) - 0.5) * 2 * k };
};
