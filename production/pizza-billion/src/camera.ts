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

// frame a character whose feet are at (x, feet) so the feet land at screen y=py (vertical: keep captions/UI clear)
const fr = (x: number, feet: number, z: number, py = 1350): [number, number, number] => [x, feet - (py - SH / 2) / (z * KS), z];
// close-up on a face of a character standing at (x, feet), scale s: head lands at screen y ~ 820
const face = (x: number, feet: number, z = 2.4, s = 1): [number, number, number] => [x, feet - 280 * s - (820 - SH / 2) / (z * KS), z];
void cu; void ms; void WIDE;

export const CAM: Record<string, Key[]> = {
  s01: [at(0, [962, 700, 2.6]), at(0.18, [962, 690, 2.2]), at(0.36, fr(960, 880, 1.25), 'c'), at(0.62, fr(960, 880, 1.4)), at(0.64, face(960, 860, 2.3), 'c'), at(1, face(960, 860, 2.6))],
  s02: [at(0, fr(860, 880, 1.3)), at(0.45, fr(960, 880, 1.25)), at(0.5, [1000, 500, 1.9], 'c'), at(1, [990, 520, 2.1])],
  s03: [at(0, fr(920, 900, 1.35)), at(0.3, fr(930, 900, 1.45)), at(0.5, face(850, 900, 2.3), 'c'), at(0.72, [960, 600, 1.6], 'c'), at(1, [960, 620, 1.75])],
  s04: [at(0, [960, 680, 1.25]), at(0.4, [960, 650, 1.5]), at(0.55, fr(1060, 1000, 1.3), 'c'), at(0.8, fr(1080, 1000, 1.45)), at(0.82, face(1150, 1000, 2.4, 0.95), 'c'), at(1, face(1150, 1000, 2.6, 0.95))],
  s05: [at(0, fr(960, 880, 1.2)), at(0.25, fr(990, 880, 1.3)), at(0.3, face(800, 890, 2.4), 'c'), at(0.55, face(800, 890, 2.6)), at(0.56, fr(960, 880, 1.3), 'c'), at(0.8, [962, 700, 2.3], 'c'), at(1, [962, 690, 2.6])],
  s06: [at(0, fr(960, 900, 1.15)), at(0.4, fr(960, 900, 1.25)), at(0.42, [960, 520, 1.6], 'c'), at(0.7, [990, 450, 1.8]), at(0.72, face(820, 900, 2.3), 'c'), at(1, fr(960, 900, 1.1))],
  s07: [at(0, fr(960, 880, 1.3)), at(0.5, fr(960, 880, 1.45)), at(0.55, face(960, 880, 2.4), 'c'), at(0.84, face(960, 880, 2.7)), at(0.855, fr(960, 880, 1.1), 'c'), at(1, fr(960, 880, 1.25))],
  s08: [at(0, face(940, 880, 2.3)), at(0.3, face(940, 880, 2.5)), at(0.45, [960, 560, 1.6], 'c'), at(0.8, [960, 520, 1.9]), at(0.82, fr(950, 880, 1.3), 'c'), at(1, fr(950, 880, 1.4))],
  s09: [at(0, fr(960, 880, 1.1)), at(0.5, fr(960, 880, 1.2)), at(0.55, [960, 700, 1.9], 'c'), at(1, [960, 690, 2.1])],
  s10: [at(0, fr(960, 880, 1.25)), at(0.4, fr(960, 880, 1.35)), at(0.45, face(960, 880, 2.3), 'c'), at(0.7, face(960, 880, 2.4)), at(0.72, fr(960, 880, 1.15), 'c'), at(1, fr(960, 880, 1.2))],
};

// transition INTO each scene
export const TRANS: Record<string, Trans> = { s02: 'flash', s03: 'whip', s04: 'zoom', s05: 'whip', s06: 'flash', s07: 'zoom', s08: 'whip', s09: 'whip', s10: 'flash' };

// moments (fraction of scene) that get a camera shake + flash punch
export const SHAKE: Record<string, number[]> = { s01: [0.36], s07: [0.855] };

// cinematic letterbox
export const LETTERBOX = new Set<string>([]);

// colour grade: [shadow tint, highlight tint, light-leak colour]
type Grade = [string, string, string];
const NIGHT: Grade = ['#1b1440', '#ffb46a', '#7a5cff'];
const WARM: Grade = ['#3a1e10', '#ffd08a', '#ff9a4a'];
const CLINIC: Grade = ['#0e2a33', '#e8fbff', '#9fe6ff'];
const ALERT: Grade = ['#3a0508', '#ff8a5a', '#ff3b30'];
const DUSK: Grade = ['#2a1238', '#ffb08a', '#ff6fa0'];
export const GRADE: Record<string, Grade> = { default: WARM, s01: WARM, s02: WARM, s04: NIGHT, s06: CLINIC, s07: ALERT, s09: NIGHT, s10: WARM };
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
