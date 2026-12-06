// Scene timeline shared by Video.tsx and scenes (mirrors scripts/common.py)
import timings from './timings.json';
import script from '../script.json';
import words from './words.json';
export const FPS = 30;
export const LEAD = 4;
const EXTRA: Record<string, number> = Object.fromEntries((script as { id: string; extra?: number }[]).map((x) => [x.id, x.extra ?? 0]));
type T = { id: string; dur: number; audio: boolean };
export const SC = (timings as T[]).map((t) => ({ ...t, frames: Math.ceil((t.dur + 0.35 + (EXTRA[t.id] ?? 0)) * FPS) + LEAD }));
let acc = 0;
export const ST: Record<string, number> = {};
for (const s of SC) {
  ST[s.id] = acc;
  acc += s.frames;
}
export const TOTAL = acc;
export type Word = [string, number, number];
const TEXT: Record<string, string> = Object.fromEntries((script as { id: string; text: string }[]).map((x) => [x.id, x.text]));
// words of a scene with timings (seconds from clip start); falls back to an even spread over the estimated duration
export const wordsOf = (id: string): Word[] => {
  const w = (words as unknown as Record<string, Word[]>)[id];
  if (w && w.length) return w;
  const toks = (TEXT[id] ?? '').split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x));
  const dur = SC.find((s) => s.id === id)?.dur ?? 3;
  const L = toks.reduce((a, t) => a + t.length + 1, 0);
  let c = 0;
  return toks.map((t) => {
    const a = (dur * c) / L;
    c += t.length + 1;
    return [t, a, (dur * c) / L] as Word;
  });
};
// local scene frame at which the first word containing `sub` starts
export const atWord = (id: string, sub: string, fallback = 0): number => {
  const w = wordsOf(id).find((x) => x[0].toLowerCase().includes(sub.toLowerCase()));
  return w ? LEAD + w[1] * FPS : fallback;
};
