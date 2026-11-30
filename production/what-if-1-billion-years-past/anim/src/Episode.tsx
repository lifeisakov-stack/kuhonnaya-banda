import React from "react";
import { AbsoluteFill, Series } from "remotion";
import en from "./timeline_en.json";
import ru from "./timeline_ru.json";
import { SC } from "./scenes";
import { ChapterTitle, Counter, Bug, Subs, Lang } from "./ui";

export type Beat = { s: string; frames: number; sp: number; text: string; lab?: string; c: string; prev: string };
export const TL: Record<Lang, Beat[]> = { en: en.beats as Beat[], ru: ru.beats as Beat[] };

const BeatView: React.FC<{ b: Beat; lang: Lang }> = ({ b, lang }) => {
  const Comp = SC[b.s];
  return (<AbsoluteFill style={{ backgroundColor: "#000" }}>
    {Comp ? <Comp d={b.frames} lab={b.lab} lang={lang} sp={b.sp} /> : <AbsoluteFill style={{ color: "#fff", fontSize: 60 }}>{b.s}</AbsoluteFill>}
    {b.s === "chapter" && <ChapterTitle title={b.lab || ""} sub={lang === "en" ? "INTO THE PAST" : "В ПРОШЛОЕ"} d={b.frames} />}
    <Counter v={b.c} prev={b.prev} lang={lang} />
    <Bug />
    <Subs text={b.text} d={b.frames} speechFrames={b.sp} />
  </AbsoluteFill>);
};

export const Episode: React.FC<{ lang: Lang; from?: number; to?: number }> = ({ lang, from = 0, to }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Series>
      {TL[lang].slice(from, to).map((b, k) => (
        <Series.Sequence key={k} name={`${from + k}:${b.s}`} durationInFrames={b.frames}><BeatView b={b} lang={lang} /></Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
export const totalFrames = (lang: Lang, from = 0, to?: number) => TL[lang].slice(from, to).reduce((s, b) => s + b.frames, 0);
