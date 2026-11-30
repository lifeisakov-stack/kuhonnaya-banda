import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, W, H, lin, pop, prog } from "./lib";
import { Defs } from "./env";
import { CamCtx } from "./fx";

export type Lang = "en" | "ru";

/** SVG stage with slow camera push (cam = [cx0, cy0, z0, cx1, cy1, z1]). */
export const Stage: React.FC<{ children: React.ReactNode; d: number; cam?: number[]; shake?: { x: number; y: number } }> = ({ children, d, cam = [960, 540, 1, 960, 540, 1.05], shake }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const z = cam[2] + (cam[5] - cam[2]) * t;
  const hw = W / (2 * z), hh = H / (2 * z);
  const cl = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
  const cx = cl(cam[0] + (cam[3] - cam[0]) * t, hw, W - hw), cy = cl(cam[1] + (cam[4] - cam[1]) * t, hh, H - hh);
  const sk = shake || { x: 0, y: 0 };
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <g transform={`translate(${W / 2 + sk.x} ${H / 2 + sk.y}) scale(${z}) translate(${-cx} ${-cy})`}><CamCtx.Provider value={{ t }}>{children}</CamCtx.Provider></g>
        <rect width={W} height={H} fill="url(#vig)" />
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Small dark pill with gold border and uppercase text (screen px). */
export const Pill: React.FC<{ text: string; x: number; y: number; at?: number; size?: number; color?: string }> = ({ text, x, y, at = 6, size = 26, color = C.gold }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (<div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.6 + pop(f, at, 14) * 0.4), opacity: lin(f, at, at + 5),
    background: "rgba(18,20,28,.88)", border: `2px solid ${color}`, borderRadius: 999, padding: `${size * 0.28}px ${size * 0.8}px`, whiteSpace: "nowrap",
    fontFamily: "Oswald", fontWeight: 600, fontSize: size, letterSpacing: size * 0.08, color: "#f6e7bf", textTransform: "uppercase", boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>{text}</div>);
};

/** Big chapter title: "1,000 YEARS" + "INTO THE PAST" over a dark band. */
export const ChapterTitle: React.FC<{ title: string; sub: string; d: number }> = ({ title, sub, d }) => {
  const f = useCurrentFrame();
  const a = prog(f, 4, 22), out = 1 - lin(f, d - 10, d);
  return (<AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
    <div style={{ position: "absolute", top: 420, left: 0, right: 0, height: 240, background: "rgba(6,12,30,.72)", opacity: a }} />
    <div style={{ position: "relative", textAlign: "center", scale: String(0.85 + a * 0.15), opacity: a }}>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 132, color: "#fff7e6", letterSpacing: 6, textShadow: "0 0 30px rgba(255,170,60,.9), 0 0 6px rgba(255,140,40,.9)" }}>{title}</div>
      <div style={{ width: 360, height: 3, background: C.gold, margin: "4px auto 12px", opacity: 0.8 }} />
      <div style={{ fontFamily: "Oswald", fontWeight: 600, fontSize: 34, color: C.gold, letterSpacing: 10 }}>{sub}</div>
    </div>
  </AbsoluteFill>);
};

/** Big headline text in screen space (like the intro title). */
export const Headline: React.FC<{ l1: string; l2?: string; y?: number; at?: number }> = ({ l1, l2, y = 70, at = 0 }) => {
  const f = useCurrentFrame();
  const a = prog(f, at, at + 18);
  return (<div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", opacity: a, translate: `0 ${(1 - a) * 20}px` }}>
    <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 64, color: "#fff", letterSpacing: 3, textShadow: "0 4px 14px rgba(0,0,0,.5)" }}>{l1}</div>
    {l2 && <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 64, color: C.sub, letterSpacing: 3, textShadow: "0 4px 14px rgba(0,0,0,.5)" }}>{l2}</div>}
  </div>);
};

/** Burned-in subtitles: chunks of ~6 words, karaoke reveal, {word} highlighted orange. */
export const Subs: React.FC<{ text: string; d: number; speechFrames: number }> = ({ text, d, speechFrames }) => {
  const f = useCurrentFrame();
  const tokens: { w: string; hi: boolean }[] = [];
  text.split(/(\{[^}]+\})/).filter(Boolean).forEach((part) => {
    const hi = part.startsWith("{");
    part.replace(/[{}]/g, "").split(/\s+/).filter(Boolean).forEach((w) => {
      if (/^[.,!?;:…]+$/.test(w) && tokens.length) tokens[tokens.length - 1].w += w; else tokens.push({ w, hi });
    });
  });
  // chunks: break at punctuation or every 6 words
  const chunks: { w: string; hi: boolean }[][] = [];
  let cur: { w: string; hi: boolean }[] = [];
  tokens.forEach((t, k) => {
    cur.push(t);
    const end = /[.?!…]$/.test(t.w) || (/[,:;—]$/.test(t.w) && cur.length >= 3) || cur.length >= 6;
    if (end || k === tokens.length - 1) { chunks.push(cur); cur = []; }
  });
  const totalChars = tokens.reduce((s, t) => s + t.w.length + 1, 0);
  const start = 4, span = Math.max(10, speechFrames);
  let acc = 0, idx = 0, local = 0;
  const bounds = chunks.map((ch) => { const a = acc; acc += ch.reduce((s, t) => s + t.w.length + 1, 0); return [a, acc]; });
  const pos = ((f - start) / span) * totalChars;
  bounds.forEach(([a], k) => { if (pos >= a) idx = k; });
  idx = Math.min(idx, chunks.length - 1);
  local = pos - bounds[idx][0];
  const ch = chunks[idx];
  let c2 = 0;
  const fadeOut = 1 - lin(f, d - 6, d);
  return (<div style={{ position: "absolute", bottom: 64, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: fadeOut }}>
    <div style={{ background: "rgba(0,0,0,.38)", borderRadius: 999, padding: "10px 34px", fontFamily: "RC", fontWeight: 700, fontSize: 44, letterSpacing: 0.5, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.6)", maxWidth: 1500, textAlign: "center" }}>
      {ch.map((t, k) => { const on = local >= c2; c2 += t.w.length + 1; return <span key={k} style={{ color: t.hi ? C.sub : "#fff", opacity: on ? 1 : 0.38 }}>{t.w}{k < ch.length - 1 ? " " : ""}</span>; })}
    </div>
  </div>);
};

const fmt = (v: string, lang: Lang) => {
  if (v === "0") return lang === "en" ? "TODAY" : "СЕГОДНЯ";
  return lang === "en" ? `${v} YEARS AGO` : `${v.replace(/,/g, " ")} ЛЕТ НАЗАД`;
};
/** Top-left years counter; rolls from previous value. */
export const Counter: React.FC<{ v: string; prev: string; lang: Lang }> = ({ v, prev, lang }) => {
  const f = useCurrentFrame();
  if (!v) return null;
  const nv = parseInt(v.replace(/,/g, ""), 10), pv = parseInt((prev || "0").replace(/,/g, ""), 10);
  let shown = v;
  const rolling = prev && prev !== v && !isNaN(pv);
  if (rolling) { const t = prog(f, 0, 26); const val = Math.round(pv + (nv - pv) * t); shown = val.toLocaleString("en-US"); }
  const flash = rolling && f < 34;
  return (<div style={{ position: "absolute", left: 34, top: 30, display: "flex", alignItems: "center", gap: 10, background: "rgba(18,20,28,.85)", border: `2px solid ${flash ? C.sub : "rgba(224,176,79,.7)"}`, borderRadius: 999, padding: "6px 18px 6px 10px",
    fontFamily: "Oswald", fontWeight: 600, fontSize: 24, letterSpacing: 2, color: "#f6e7bf" }}>
    <svg width={22} height={22} viewBox="-11 -11 22 22"><circle r={9} fill="none" stroke={C.gold} strokeWidth={2.5} /><path d="M0 -5 L0 0 L-4 3" stroke={C.gold} strokeWidth={2.5} fill="none" strokeLinecap="round" /></svg>
    {fmt(shown, lang)}
  </div>);
};

/** Channel bug, top-right: tiny hourglass in rounded square. */
export const Bug: React.FC = () => (
  <div style={{ position: "absolute", right: 34, top: 28, width: 34, height: 34, borderRadius: 9, background: "rgba(18,20,28,.8)", border: `2px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={20} height={20} viewBox="-10 -10 20 20"><path d="M-6 -8 H6 L0 0 L6 8 H-6 L0 0 Z" fill={C.gold} /></svg>
  </div>
);

/** Row of icons with a red strike (NO CITIES / NO WRITING ...). */
export const NoIcons: React.FC<{ labels: string[]; y?: number; at?: number; gap?: number }> = ({ labels, y = 300, at = 4, gap = 22 }) => {
  const f = useCurrentFrame();
  const icons = ["🏙️", "✍️", "🌾", "🌿", "🌳", "🍀"];
  return (<div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 70 }}>
    {labels.map((l, k) => { const a = pop(f, at + k * gap, 14); return (<div key={k} style={{ textAlign: "center", scale: String(0.5 + a * 0.5), opacity: Math.min(1, a * 2) }}>
      <div style={{ width: 130, height: 130, borderRadius: 999, background: "rgba(18,20,28,.85)", border: `3px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <span style={{ fontSize: 64, filter: "grayscale(.2)" }}>{IconFor(l, k, icons)}</span>
        <div style={{ position: "absolute", width: 150, height: 9, background: "#e84a3a", borderRadius: 9, rotate: "-40deg", scale: `${lin(f, at + k * gap + 8, at + k * gap + 14)} 1` }} />
      </div>
      <div style={{ marginTop: 14, fontFamily: "Oswald", fontWeight: 600, fontSize: 26, letterSpacing: 2, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>{l}</div>
    </div>); })}
  </div>);
};
const IconFor = (l: string, k: number, icons: string[]) => {
  const s = l.toLowerCase();
  if (/cit|город/.test(s)) return <Glyph kind="city" />;
  if (/writ|пис/.test(s)) return <Glyph kind="scroll" />;
  if (/farm|пол/.test(s)) return <Glyph kind="wheat" />;
  if (/grass|трав/.test(s)) return <Glyph kind="grass" />;
  if (/tree|дерев/.test(s)) return <Glyph kind="tree" />;
  if (/moss|мх/.test(s)) return <Glyph kind="moss" />;
  return <span>{icons[k]}</span>;
};
const Glyph: React.FC<{ kind: string }> = ({ kind }) => (
  <svg width={80} height={80} viewBox="-40 -40 80 80">
    {kind === "city" && <g fill="#cfd6de">{[-26, -6, 14].map((x, k) => <rect key={k} x={x} y={-20 + k * -6 + (k === 2 ? 20 : 0)} width={16} height={50 - (k === 2 ? 20 : 0) + k * 6} />)}</g>}
    {kind === "scroll" && <g><rect x={-22} y={-26} width={44} height={52} rx={4} fill="#efe2bf" />{[0, 1, 2, 3].map((k) => <line key={k} x1={-14} y1={-14 + k * 11} x2={14} y2={-14 + k * 11} stroke="#7a6a4a" strokeWidth={3} />)}</g>}
    {kind === "wheat" && <g stroke="#e3b94f" strokeWidth={4} fill="#e3b94f">{[-14, 0, 14].map((x, k) => <g key={k}><line x1={x} y1={30} x2={x} y2={-20} />{[0, 1, 2].map((j) => <ellipse key={j} cx={x} cy={-20 + j * 12} rx={5} ry={7} />)}</g>)}</g>}
    {kind === "grass" && <g fill="#7cc35a">{[-24, -10, 4, 18].map((x, k) => <path key={k} d={`M${x} 30 Q${x + 4} 0 ${x + 10} -24 Q${x + 8} 4 ${x + 12} 30 Z`} />)}</g>}
    {kind === "tree" && <g><rect x={-5} y={0} width={10} height={30} fill="#6b4a32" /><circle cy={-10} r={24} fill="#6fb24a" /></g>}
    {kind === "moss" && <g fill="#5e9a3e">{[-20, 0, 20, -10, 10].map((x, k) => <circle key={k} cx={x} cy={k < 3 ? 14 : 0} r={14} />)}</g>}
  </svg>
);

/** Horizontal bars comparing ages (oldest first). */
export const AgeBars: React.FC<{ items: [string, number][]; at?: number }> = ({ items, at = 6 }) => {
  const f = useCurrentFrame();
  const max = Math.max(...items.map((i) => i[1]));
  return (<div style={{ position: "absolute", top: 260, left: 300, width: 1320 }}>
    {items.map(([l, v], k) => { const a = prog(f, at + k * 14, at + k * 14 + 24); return (<div key={k} style={{ display: "flex", alignItems: "center", marginBottom: 34, opacity: Math.min(1, a * 3) }}>
      <div style={{ width: 360, fontFamily: "Oswald", fontWeight: 600, fontSize: 34, color: "#fff", letterSpacing: 2, textAlign: "right", paddingRight: 24 }}>{l}</div>
      <div style={{ height: 46, width: (v / max) * 820 * a, borderRadius: 12, background: k === 0 ? C.sub : "#7f8da3" }} />
      <div style={{ marginLeft: 16, fontFamily: "Oswald", fontWeight: 600, fontSize: 30, color: k === 0 ? C.sub : "#cfd6de" }}>~{v.toLocaleString("en-US")}</div>
    </div>); })}
  </div>);
};
