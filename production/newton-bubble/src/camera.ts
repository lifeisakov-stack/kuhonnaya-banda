// Camera plan per scene: keys [t (0..1 of scene), cx, cy, zoom, mode]
// mode 'c' = hard cut at t, otherwise eased move from the previous key.
// Coordinates are scene space (1920x1080). Helpers frame a character standing at (x, y) with scale s.
export type Key = [number, number, number, number, ('c' | 'e')?];
export type Trans = 'whip' | 'zoom' | 'flash' | 'cut';

const cu = (x: number, y: number, s = 1): [number, number, number] => [x, y - 236 * s, Math.min(3.2, 2.7 / s)];
const ms = (x: number, y: number, s = 1): [number, number, number] => [x, y - 170 * s, Math.min(2.4, 1.75 / s)];
const at = (t: number, v: [number, number, number], m?: 'c' | 'e'): Key => [t, v[0], v[1], v[2], m];
const WIDE: [number, number, number] = [960, 540, 1];

// ---- per-project tables (Newton vs the Market)
export const CAM: Record<string, Key[]> = {
  // Квантум Капитал studio: Roma (x 690) and Tim (x 1230) as hosts — slow push to whoever reacts
  promise: [[0, 960, 540, 1.0], [0.6, 960, 540, 1.04], [1, 760, 520, 1.12]],
  unknown: [[0, 960, 540, 1.0], [0.5, 1000, 530, 1.06], [1, 1140, 520, 1.14]],
  textbook: [[0, 960, 540, 1.0], [1, 780, 520, 1.12]],
  but: [[0, 960, 520, 1.25], [1, 960, 540, 1.05]],
  cta: [[0, 960, 540, 1.06], [1, 960, 540, 1.0]],
  fomo: [[0, 960, 540, 1.0], [0.5, 760, 520, 1.16], [1, 960, 540, 1.04]],
  ask: [[0, 960, 540, 1.0], [1, 820, 520, 1.12]],
  why: [[0, 960, 540, 1.0], [1, 960, 520, 1.08]],
  psychology: [[0, 960, 540, 1.0], [1, 1100, 520, 1.1]],
  lesson1: [[0, 960, 540, 1.0], [1, 800, 520, 1.1]],
  lesson2: [[0, 960, 540, 1.0], [1, 1100, 520, 1.1]],
  lesson3: [[0, 960, 540, 1.0], [1, 800, 520, 1.1]],
  lesson4: [[0, 960, 540, 1.0], [1, 1100, 520, 1.1]],
  rules: [[0, 960, 540, 1.0], [1, 1120, 520, 1.1]],

  apple: [at(0, WIDE), [0.28, 900, 640, 1.35], at(0.32, cu(900, 900, 1.05), 'c'), [0.6, 900, 640, 2.2], at(0.62, [1300, 400, 1.3], 'c'), [1, 1450, 300, 1.6]],
  orbits: [[0, 960, 540, 1.25], [1, 960, 540, 1.0]],
  genius: [[0, 960, 520, 1.0], [1, 960, 480, 1.2]],
  hero: [[0, 960, 420, 1.6], [1, 960, 540, 1.0]],
  newton77: [[0, 960, 460, 1.05], [0.5, 960, 420, 1.3, 'c'], [1, 1100, 420, 1.15]],
  crash_hook: [[0, 900, 600, 1.0], [0.6, 1200, 600, 1.15], [1, 1300, 650, 1.25]],
  gravity: [[0, 960, 500, 1.15], [1, 960, 560, 1.0]],
  title: [[0, 960, 540, 1.25], [1, 960, 540, 1.0]],
  london: [[0, 600, 450, 1.35], [1, 1150, 480, 1.1]],
  war: [[0, 960, 540, 1.0], [1, 960, 600, 1.2]],
  debts: [at(0, WIDE), at(0.5, ms(290, 900, 0.85), 'c'), [1, 420, 640, 1.6]],
  company: [[0, 960, 620, 1.5], [1, 960, 520, 1.0]],
  monopoly: [[0, 700, 500, 1.3], [1, 1150, 520, 1.1]],
  problem: [[0, 960, 540, 1.0], [1, 960, 600, 1.3]],
  spain: [[0, 1300, 560, 1.4], [1, 1000, 560, 1.05]],
  ships: [[0, 760, 520, 1.6], [1, 900, 540, 1.0]],
  story: [[0, 960, 600, 1.35], [1, 960, 540, 1.0]],
  coffee: [[0, 600, 600, 1.4], [0.5, 1350, 600, 1.4, 'c'], [1, 1100, 560, 1.1]],
  alley: [[0, 960, 380, 1.5], [1, 960, 600, 1.05]],
  coachman: [at(0, WIDE), at(0.4, ms(620, 900, 1.2), 'c'), at(0.7, ms(1300, 900, 1.2), 'c'), [1, 1300, 600, 1.2]],
  mint: [[0, 560, 600, 1.4], [0.45, 1420, 600, 1.3, 'c'], [1, 1400, 600, 1.1]],
  sells: [at(0, WIDE), [1, 960, 480, 1.2]],
  breaks: [[0, 960, 600, 1.0], [1, 960, 560, 1.7]],
  watching: [at(0, ms(500, 900, 1.15)), at(0.5, [1270, 420, 1.5], 'c'), [1, 1270, 480, 1.3]],
  september: [[0, 960, 540, 1.25], [1, 960, 540, 1.0]],
  ruined: [[0, 960, 540, 1.0], [1, 960, 600, 1.25]],
  newton_loss: [at(0, ms(460, 900, 1.2)), at(0.35, WIDE, 'c'), [1, 1100, 500, 1.1]],
  quote: [[0, 960, 540, 1.0], [1, 960, 600, 1.12]],
  attributed: [[0, 960, 700, 1.6], [1, 960, 540, 1.0]],
  fell: [[0, 900, 640, 1.6], [0.3, 900, 620, 1.9], [0.45, 960, 540, 1.0, 'c'], [1, 960, 540, 1.0]],
  next_time: [[0, 960, 540, 1.0], [0.55, 960, 540, 1.1], [0.56, 960, 650, 1.5, 'c'], [1, 960, 600, 1.7]],
  people_same: [at(0, [480, 540, 1.6]), at(0.25, [1440, 540, 1.6], 'c'), at(0.45, WIDE, 'c'), [1, 960, 540, 1.05]],
};

// transition INTO each scene (default whip)
export const TRANS: Record<string, Trans> = {
  crash_hook: 'flash', title: 'flash', gravity_on: 'flash', breaks: 'flash', but: 'flash', quote: 'zoom', hero: 'zoom', fomo: 'zoom', fell: 'zoom',
  orbits: 'zoom', genius: 'cut', promise: 'cut', p350: 'cut', p600: 'cut', p950: 'cut', p1050: 'cut', quarter: 'cut', p124: 'cut',
  step2: 'cut', step3: 'cut', must_rise: 'cut', unknown: 'cut', profit: 'cut', income: 'cut', textbook: 'cut', neighbors: 'cut', watching: 'cut', ask: 'cut',
  slide: 'cut', lost_all: 'cut', lesson2: 'cut', lesson3: 'cut', lesson4: 'cut', rules: 'cut', legend: 'zoom', they_paid: 'cut', psychology: 'cut', story: 'cut',
};

// moments (fraction of scene) that get a camera shake + flash punch
export const SHAKE: Record<string, number[]> = {
  apple: [0.32], crash_hook: [0.7], not_war: [0.58], p1050: [0.7], parliament: [0.35], breaks: [0.25, 0.6], gravity_on: [0.3], quarter: [0.7],
  september: [0.1], ruined: [0.1], sells: [0.3, 0.55], must_rise: [0.5], fomo: [0.62], lesson4: [0.65], psychology: [0.5], title: [0.05],
};

// cinematic letterbox
export const LETTERBOX = new Set<string>(['title', 'quote', 'breaks', 'apple', 'attributed']);

// colour grade: [shadow tint, highlight tint, light-leak colour]
type Grade = [string, string, string];
const NIGHT: Grade = ['#1b1440', '#ffb46a', '#7a5cff'];
const WARM: Grade = ['#3a1e10', '#ffd08a', '#ff9a4a'];
const CLINIC: Grade = ['#0e2a33', '#e8fbff', '#9fe6ff'];
const ALERT: Grade = ['#3a0508', '#ff8a5a', '#ff3b30'];
const DUSK: Grade = ['#2a1238', '#ffb08a', '#ff6fa0'];
const GOLDG: Grade = ['#24140a', '#ffe2a0', '#f2c14e'];
const g = (ids: string, gr: Grade) => Object.fromEntries(ids.split(' ').map((i) => [i, gr]));
export const GRADE: Record<string, Grade> = {
  default: NIGHT,
  ...g('london war debts company founded monopoly spain ships story problem offer coffee alley coachman bubbles legend they_paid half unknown sells profit income textbook letter mint', WARM),
  ...g('p128 p350 p600 p950 p1050 step1 step2 step3 engine must_rise kept_rising buys_back april_right', CLINIC),
  ...g('crash_hook gravity_on slide leak september quarter p124 ruined breaks but all_in newton_loss lost_all', ALERT),
  ...g('title genius hero newton77 cta lesson1 lesson2 lesson3 lesson4 parliament', GOLDG),
  ...g('quote attributed fell fomo ask', DUSK),
};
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
  const hw = 960 / z, hh = 540 / z;
  cx = Math.min(1920 - hw, Math.max(hw, cx));
  cy = Math.min(1080 - hh, Math.max(hh, cy));
  return { cx, cy, z };
};

// was there a hard cut inside the scene at local time t (for whoosh sfx + punch)?
export const cutTimes = (id: string) => (CAM[id] ?? []).filter((k) => k[4] === 'c').map((k) => k[0]);

// scenes in the channel's bright studio: no dark grade, light warm vignette like the shorts
export const STUDIO = new Set<string>('promise unknown textbook but cta fomo ask why psychology lesson1 lesson2 lesson3 lesson4 rules'.split(' '));
export const isStudio = (id: string, t: number) => STUDIO.has(id) || (id === 'fell' && t > 0.45);
