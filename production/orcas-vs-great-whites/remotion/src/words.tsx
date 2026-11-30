import React, { createContext, useContext } from "react";
import { useVideoConfig } from "remotion";

export type Word = { w: string; s: number; e: number }; // seconds, relative to line start
const Ctx = createContext<Word[]>([]);
const DurCtx = createContext<number>(150);
export const WordsProvider: React.FC<{ words: Word[]; dur: number; children: React.ReactNode }> = ({ words, dur, children }) => (
  <DurCtx.Provider value={dur}><Ctx.Provider value={words}>{children}</Ctx.Provider></DurCtx.Provider>
);
/** duration (frames) of the current scene */
export const useDur = () => useContext(DurCtx);

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Returns frame at which the n-th occurrence of `word` (prefix match) starts; fallback = fraction of scene or frame */
export const useAt = () => {
  const words = useContext(Ctx);
  const { fps } = useVideoConfig();
  const durationInFrames = useContext(DurCtx);
  return (word: string, fallback: number, nth = 0, end = false): number => {
    const target = clean(word);
    let k = 0;
    for (const x of words) {
      if (clean(x.w).startsWith(target)) {
        if (k === nth) return Math.round((end ? x.e : x.s) * fps);
        k++;
      }
    }
    return fallback <= 1 ? Math.round(fallback * durationInFrames) : fallback;
  };
};
