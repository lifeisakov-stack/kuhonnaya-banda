// Camera plan per scene: keys [t (0..1 of scene), cx, cy, zoom, mode]
// mode 'c' = hard cut at t, otherwise eased move from the previous key.
// Coordinates are scene space (1920x1080). Helpers frame a character standing at (x, y) with scale s.
import { SW, SH, KS } from './format';
export type Key = [number, number, number, number, ('c' | 'e')?];
export type Trans = 'whip' | 'zoom' | 'flash' | 'cut';

const cu = (x: number, y: number, s = 1): [number, number, number] => [x, y - 236 * s, Math.min(3.2, 2.7 / s)];
const ms = (x: number, y: number, s = 1): [number, number, number] => [x, y - 170 * s, Math.min(2.4, 1.75 / s)];
const at = (t: number, v: [number, number, number], m?: 'c' | 'e'): Key => [t, v[0], v[1], v[2], m];
const WIDE: [number, number, number] = [960, 540, 1];

// ---- per-project tables: fill one entry per scene id (see production/last-man/src/camera.ts for a full example)
export const CAM: Record<string, Key[]> = {
  s01: [at(0, WIDE), [0.45, 960, 560, 1.2], at(0.5, cu(700, 900), 'c'), [1, 700, 680, 3.0]],
  s02: [[0, 640, 720, 2.0], [0.5, 900, 640, 1.4, 'c'], [1, 960, 600, 1.2]],
};

// transition INTO each scene
export const TRANS: Record<string, Trans> = { s02: 'whip' };

// moments (fraction of scene) that get a camera shake + flash punch
export const SHAKE: Record<string, number[]> = { s01: [0.5] };

// cinematic letterbox
export const LETTERBOX = new Set<string>([]);

// colour grade: [shadow tint, highlight tint, light-leak colour]
type Grade = [string, string, string];
const NIGHT: Grade = ['#1b1440', '#ffb46a', '#7a5cff'];
const WARM: Grade = ['#3a1e10', '#ffd08a', '#ff9a4a'];
const CLINIC: Grade = ['#0e2a33', '#e8fbff', '#9fe6ff'];
const ALERT: Grade = ['#3a0508', '#ff8a5a', '#ff3b30'];
const DUSK: Grade = ['#2a1238', '#ffb08a', '#ff6fa0'];
export const GRADE: Record<string, Grade> = { default: NIGHT, s01: WARM, s02: DUSK };
export { NIGHT, WARM, CLINIC, ALERT, DUSK };

const smooth = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

export const camAt = (id: string, t: number): { cx: number; cy: number; z: number } => {
  const keys = CAM[id] ?? [[0, 960, 540, 1], [1, 960, 540, 1.08]];
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  let cx = a[1], cy = a[2], z = a[3];
  if (b && b[4] !== 'c') {
    const k = smooth(Math.min(1, Math.max(0, (t - a[0]) / Math.max(1e-6, b[0] - a[0]))));
    cx = a[1] + (b[1] - a[1]) * k;
    cy = a[2] + (b[2] - a[2]) * k;
    z = a[3] + (b[3] - a[3]) * k;
  } else if (!b || b[4] === 'c') {
    // hold shot: gentle creep so nothing is ever static
    const nextT = b ? b[0] : 1;
    const k = Math.min(1, Math.max(0, (t - a[0]) / Math.max(1e-6, nextT - a[0])));
    z = a[3] * (1 + 0.05 * k);
  }
  z = Math.max(1, z);
  const hw = SW / 2 / (z * KS), hh = SH / 2 / (z * KS);
  cx = Math.min(1920 - hw, Math.max(hw, cx));
  cy = Math.min(1080 - hh, Math.max(hh, cy));
  return { cx, cy, z };
};

// was there a hard cut inside the scene at local time t (for whoosh sfx + punch)?
export const cutTimes = (id: string) => (CAM[id] ?? []).filter((k) => k[4] === 'c').map((k) => k[0]);
