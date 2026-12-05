// Camera plan per scene: keys [t (0..1 of scene), cx, cy, zoom, mode]
// mode 'c' = hard cut at t, otherwise eased move from the previous key.
// Coordinates are scene space (1920x1080). Helpers frame a character standing at (x, y) with scale s.
export type Key = [number, number, number, number, ('c' | 'e')?];
export type Trans = 'whip' | 'zoom' | 'flash' | 'cut';

const cu = (x: number, y: number, s = 1): [number, number, number] => [x, y - 236 * s, Math.min(3.2, 2.7 / s)];
const ms = (x: number, y: number, s = 1): [number, number, number] => [x, y - 170 * s, Math.min(2.4, 1.75 / s)];
const at = (t: number, v: [number, number, number], m?: 'c' | 'e'): Key => [t, v[0], v[1], v[2], m];
const WIDE: [number, number, number] = [960, 540, 1];

// ---- per-project tables
// face close-up / medium shot on a character with feet at (x, y), scale s (head centre ≈ y - 262·s)
const fc = (x: number, y: number, s: number, z = 2.4): [number, number, number] => [x, y - 262 * s, z];
const md = (x: number, y: number, s: number, z = 1.55): [number, number, number] => [x, y - 200 * s, z];
// elevator: hero (720,945) mia (1200,945) s1.3 ; rooftop: hero (800,980) mia (1160,980) s1.25
const EH = fc(720, 945, 1.3), EM = fc(1200, 945, 1.3), E2: [number, number, number] = [960, 560, 1.25], EB: [number, number, number] = [960, 470, 1.35];
const RH = fc(800, 980, 1.25), RM = fc(1160, 980, 1.25), R2: [number, number, number] = [960, 600, 1.35];
export const CAM: Record<string, Key[]> = {
  s01: [at(0, [720, 480, 1.7]), [0.4, 760, 470, 1.9], at(0.46, [1160, 470, 1.6], 'c'), [0.8, 1180, 500, 1.9], at(0.84, E2, 'c'), [1, 960, 560, 1.4]],
  s02: [at(0, EH), [0.35, 720, 600, 2.7], at(0.4, E2, 'c'), [0.75, 960, 540, 1.15], at(0.78, EM, 'c'), [1, 1200, 600, 2.6]],
  s03: [at(0, E2), [0.3, 960, 540, 1.4], at(0.33, EH, 'c'), [0.48, 720, 560, 2.2], at(0.5, [700, 420, 1.5], 'c'), [1, 720, 470, 1.8]],
  s04: [at(0, WIDE), [0.55, 960, 520, 1.3], at(0.6, R2, 'c'), [1, 960, 640, 1.8]],
  s05: [at(0, [700, 650, 1.6]), [0.17, 600, 680, 2.0], at(0.2, [480, 720, 2.6], 'c'), [0.42, 480, 720, 3.0], at(0.46, WIDE, 'c'), [0.6, 960, 560, 1.15], at(0.66, [480, 730, 2.4], 'c'), [1, 480, 730, 2.8]],
  s06: [at(0, [960, 520, 1.1]), [0.4, 900, 560, 1.3], at(0.45, [1290, 640, 2.1], 'c'), [0.7, 1290, 640, 2.4], at(0.73, md(760, 1080, 1.5, 1.4), 'c'), [1, 700, 620, 1.6]],
  s07: [at(0, WIDE), [0.38, 960, 560, 1.15], at(0.4, [960, 470, 1.25], 'c'), [1, 960, 470, 1.35]],
  s08: [at(0, [960, 500, 1.15]), [0.5, 960, 560, 1.4], at(0.56, WIDE, 'c'), [0.8, 960, 640, 1.3], at(0.82, [960, 860, 2.2], 'c'), [1, 960, 850, 2.5]],
  s09: [at(0, [960, 540, 1.05]), [0.5, 1000, 560, 1.2], at(0.6, [1200, 560, 2.2], 'c'), [1, 1200, 580, 2.5]],
  s10: [at(0, [880, 440, 1.5]), [0.5, 860, 440, 1.7], at(0.55, EH, 'c'), [0.78, 720, 600, 2.7], at(0.8, EM, 'c'), [1, 1200, 600, 2.9]],
  s11: [at(0, [1160, 470, 1.6]), [0.5, 1180, 500, 1.9], at(0.55, EH, 'c'), [1, 720, 600, 2.8]],
  s12: [at(0, E2), [0.3, 960, 560, 1.35], at(0.33, EM, 'c'), [0.5, 1200, 600, 2.7], at(0.52, EH, 'c'), [0.68, 720, 600, 2.7], at(0.7, [960, 360, 1.3], 'c'), [1, 960, 400, 1.15]],
  s13: [at(0, [1150, 460, 1.55]), [0.6, 1150, 470, 1.75], at(0.65, EH, 'c'), [1, 720, 600, 2.6]],
  s14: [at(0, [740, 450, 1.6]), [0.55, 720, 460, 1.8], at(0.6, EH, 'c'), [0.8, 720, 600, 2.9], at(0.82, [620, 500, 1.4], 'c'), [1, 620, 520, 1.6]],
  s15: [at(0, [1150, 460, 1.55]), [0.55, 1150, 470, 1.75], at(0.6, EH, 'c'), [0.78, 720, 600, 2.7], at(0.8, E2, 'c'), [1, 960, 560, 1.3]],
  s16: [at(0, E2), [0.5, 1100, 560, 1.15], at(0.55, [720, 400, 1.7], 'c'), [1, 720, 420, 1.9]],
  s17: [at(0, md(420, 1000, 1.2, 1.6)), [0.4, 460, 650, 1.8], at(0.45, [1360, 520, 1.45], 'c'), [1, 1360, 540, 1.65]],
  s18: [at(0, WIDE), [0.35, 960, 560, 1.1], at(0.4, fc(1600, 960, 1.15, 2.6), 'c'), [0.65, 1600, 660, 2.9], at(0.68, [400, 650, 1.6], 'c'), [1, 500, 640, 1.8]],
  s19: [at(0, [1450, 500, 1.5]), [0.6, 1450, 510, 1.65], at(0.65, fc(1600, 960, 1.15, 2.6), 'c'), [1, 1600, 660, 3.0]],
  s20: [at(0, fc(1600, 960, 1.15, 2.4)), [0.22, 1600, 660, 2.6], at(0.25, WIDE, 'c'), [1, 960, 560, 1.15]],
  s21: [at(0, [580, 520, 1.45]), [0.55, 590, 530, 1.6], at(0.6, [500, 660, 1.6], 'c'), [0.8, 480, 660, 1.75], at(0.82, fc(1600, 960, 1.15, 2.6), 'c'), [1, 1600, 660, 3.0]],
  s22: [at(0, [460, 680, 1.6]), [0.3, 440, 680, 1.8], at(0.33, WIDE, 'c'), [0.5, 960, 540, 1.1], at(0.53, [1600, 560, 1.5], 'c'), [1, 1600, 500, 1.2]],
  s23: [at(0, WIDE), [0.35, 960, 540, 1.15], at(0.4, [1320, 560, 1.7], 'c'), [0.7, 1320, 560, 1.9], at(0.72, [700, 640, 1.6], 'c'), [1, 900, 600, 1.2]],
  s24: [at(0, WIDE), [0.4, 900, 600, 1.2], at(0.45, [560, 450, 1.6], 'c'), [1, 560, 470, 1.85]],
  s25: [at(0, [560, 460, 1.6]), [0.5, 560, 480, 1.85], at(0.55, fc(560, 1000, 1.25, 2.6), 'c'), [0.75, 560, 680, 2.9], at(0.78, [1460, 660, 2.2], 'c'), [1, 1460, 660, 2.5]],
  s26: [at(0, WIDE), [0.5, 900, 600, 1.2], at(0.55, fc(520, 980, 1.3, 2.3), 'c'), [1, 540, 640, 2.7]],
  s27: [at(0, [1100, 400, 1.6]), [0.6, 1150, 380, 1.8], at(0.65, fc(520, 980, 1.3, 2.4), 'c'), [1, 520, 640, 2.8]],
  s28: [at(0, WIDE), [0.35, 960, 540, 1.15], at(0.4, [1150, 440, 1.6], 'c'), [0.7, 1150, 440, 1.8], at(0.73, fc(520, 980, 1.3, 2.5), 'c'), [1, 520, 640, 2.9]],
  s29: [at(0, [1180, 500, 1.4]), [0.4, 1180, 520, 1.55], at(0.45, WIDE, 'c'), [0.75, 960, 560, 1.15], at(0.78, fc(1180, 1060, 1.4, 2.2), 'c'), [1, 1180, 700, 2.5]],
  s30: [at(0, fc(520, 980, 1.3, 2.3)), [0.5, 520, 640, 2.7], at(0.55, WIDE, 'c'), [1, 1000, 520, 1.2]],
  s31: [at(0, [960, 400, 1.3]), [0.35, 960, 500, 1.15], at(0.4, WIDE, 'c'), [0.7, 960, 560, 1.2], at(0.73, R2, 'c'), [1, 960, 640, 1.6]],
  s32: [at(0, [1160, 480, 1.55]), [0.6, 1170, 500, 1.7], at(0.65, RH, 'c'), [1, 800, 660, 2.7]],
  s33: [at(0, R2), [0.45, 960, 620, 1.6], at(0.5, fc(840, 980, 1.25, 2.4), 'c'), [1, 840, 660, 3.0]],
  s34: [at(0, [960, 420, 1.35]), [0.6, 980, 440, 1.6], at(0.65, RM, 'c'), [1, 1160, 660, 2.8]],
  s35: [at(0, [880, 500, 1.2]), [0.4, 960, 560, 1.15], at(0.45, RM, 'c'), [0.7, 1160, 660, 2.6], at(0.73, [1200, 450, 1.6], 'c'), [1, 1200, 470, 1.8]],
  s36: [at(0, [1150, 480, 1.45]), [0.6, 1160, 500, 1.6], at(0.65, fc(840, 980, 1.25, 2.4), 'c'), [1, 840, 660, 2.8]],
  s37: [at(0, [820, 470, 1.6]), [0.42, 840, 490, 1.8], at(0.47, R2, 'c'), [0.75, 960, 620, 1.7], at(0.78, [960, 640, 2.4], 'c'), [1, 960, 640, 2.7]],
  s38: [at(0, [960, 640, 2.2]), [0.3, 960, 600, 1.6], at(0.35, WIDE, 'c'), [1, 960, 500, 1.15]],
  s39: [at(0, E2), [0.4, 960, 560, 1.4], at(0.45, EH, 'c'), [0.6, 720, 600, 2.6], at(0.63, [1300, 520, 1.3], 'c'), [1, 1400, 500, 1.5]],
  s40: [at(0, [960, 560, 1.5]), [0.5, 960, 540, 1.3], at(0.55, [960, 480, 1.6], 'c'), [0.7, 960, 500, 1.5], at(0.72, WIDE, 'c'), [1, 960, 560, 1.12]],
};

// transition INTO each scene ('cut' inside dialogue runs keeps continuity)
export const TRANS: Record<string, Trans> = {
  s02: 'cut', s03: 'cut', s04: 'flash', s05: 'zoom', s06: 'whip', s07: 'whip', s08: 'cut', s09: 'whip', s10: 'cut', s11: 'cut', s12: 'cut', s13: 'cut',
  s14: 'cut', s15: 'cut', s16: 'cut', s17: 'whip', s18: 'whip', s19: 'cut', s20: 'cut', s21: 'cut', s22: 'cut', s23: 'zoom', s24: 'whip', s25: 'cut',
  s26: 'flash', s27: 'cut', s28: 'cut', s29: 'zoom', s30: 'zoom', s31: 'flash', s32: 'cut', s33: 'cut', s34: 'cut', s35: 'cut', s36: 'cut', s37: 'cut',
  s38: 'flash', s39: 'whip', s40: 'flash',
};

// moments (fraction of scene) that get a camera shake + flash punch
export const SHAKE: Record<string, number[]> = {
  s01: [0.48], s03: [0.15], s04: [0.3], s11: [0.08], s12: [0.72], s14: [0.82], s20: [0.25], s21: [0.6], s22: [0.55], s25: [0.55], s27: [0.05], s30: [0.55], s38: [0.62], s40: [0.15, 0.72],
};

// cinematic letterbox
export const LETTERBOX = new Set<string>(['s04', 's31', 's32', 's33', 's34', 's35', 's36', 's37', 's38', 's40']);

// colour grade: [shadow tint, highlight tint, light-leak colour]
type Grade = [string, string, string];
const NIGHT: Grade = ['#1b1440', '#ffb46a', '#7a5cff'];
const WARM: Grade = ['#3a1e10', '#ffd08a', '#ff9a4a'];
const CLINIC: Grade = ['#0e2a33', '#e8fbff', '#9fe6ff'];
const ALERT: Grade = ['#3a0508', '#ff8a5a', '#ff3b30'];
const DUSK: Grade = ['#2a1238', '#ffb08a', '#ff6fa0'];
const ROSE: Grade = ['#2a0f2a', '#ffd0e0', '#ff5fa2'];
const VIOLET: Grade = ['#120830', '#e0b0ff', '#a259ff'];
export const GRADE: Record<string, Grade> = {
  default: WARM,
  s01: ROSE, s02: ROSE, s03: ALERT, s04: DUSK, s05: NIGHT, s11: ROSE, s15: ROSE, s16: ROSE, s17: ROSE, s21: ALERT, s22: CLINIC, s23: ROSE,
  s26: NIGHT, s27: ROSE, s28: ROSE, s29: DUSK, s30: NIGHT, s31: DUSK, s32: DUSK, s33: DUSK, s34: ROSE, s35: NIGHT, s36: DUSK, s37: ROSE, s38: ROSE,
  s39: WARM, s40: VIOLET,
};
export { NIGHT, WARM, CLINIC, ALERT, DUSK, ROSE, VIOLET };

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
  const hw = 960 / z, hh = 540 / z;
  cx = Math.min(1920 - hw, Math.max(hw, cx));
  cy = Math.min(1080 - hh, Math.max(hh, cy));
  return { cx, cy, z };
};

// was there a hard cut inside the scene at local time t (for whoosh sfx + punch)?
export const cutTimes = (id: string) => (CAM[id] ?? []).filter((k) => k[4] === 'c').map((k) => k[0]);
