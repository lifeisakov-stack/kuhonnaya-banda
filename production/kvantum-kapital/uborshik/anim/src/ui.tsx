import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { C, W, osc, pop, lin, prog } from "./lib";

const FONT = "Montserrat, sans-serif";

/* ---------- Room background (in world coords, 1080x1920) ---------- */
export const Room: React.FC<{ chart: number; red: boolean }> = ({ chart, red }) => {
  const f = useCurrentFrame();
  // chart: 0 flat, 1 rising, 2 bubble (off the chart), 3 bubble burst, 4 burst + slow recovery
  const N = 12;
  const shape = (t: number) => {
    if (chart === 0) return 0.25 + 0.04 * Math.sin(t * 9);
    if (chart === 1) return 0.18 + t * t * 0.6;
    if (chart === 2) return 0.12 + Math.pow(t, 3) * 1.25;
    if (chart === 3) return t < 0.55 ? 0.12 + Math.pow(t / 0.55, 3) * 0.85 : 0.97 - (t - 0.55) / 0.45 * 0.78;
    return t < 0.3 ? 0.15 + Math.pow(t / 0.3, 3) * 0.8 : t < 0.45 ? 0.95 - (t - 0.3) / 0.15 * 0.75 : 0.2 + (t - 0.45) / 0.55 * 0.8;
  };
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return `${16 + t * 190},${190 - Math.min(shape(t), 1.05) * 150}`;
  }).join(" ");
  return (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.wall1} /><stop offset="1" stopColor={C.wall2} /></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.floor1} /><stop offset="1" stopColor={C.floor2} /></linearGradient>
      </defs>
      <rect x={-400} y={-200} width={W + 800} height={1700} fill="url(#wall)" />
      <circle cx={980} cy={420} r={330} fill="#fff" opacity={0.22} />
      <circle cx={80} cy={1180} r={240} fill="#fff" opacity={0.16} />
      {[[140, 520], [610, 360], [930, 1030], [70, 900], [520, 1250], [880, 640]].map(([cx, cy], i) => (
        <g key={i} opacity={0.18} transform={`translate(${cx} ${cy + osc(f, 90, 6, i * 20)})`}>
          <circle r={26} fill="#e8b25a" /><circle r={17} fill="none" stroke="#c98d2e" strokeWidth={4} />
        </g>
      ))}
      {/* left frame: price chart */}
      <g transform="translate(60 640)">
        <rect x={0} y={0} width={230} height={230} rx={10} fill="#fffaf2" stroke="#c9a27a" strokeWidth={12} />
        <text x={18} y={44} fontFamily={FONT} fontWeight={900} fontSize={21} fill={red ? C.red : C.gcard}>{red ? "ДОЛГИ" : "АКЦИИ"} {chart === 3 ? "↓" : chart > 0 ? "↑" : ""}</text>
        <polyline points={pts} fill="none" stroke={red ? C.red : C.gcard} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 200 L214 200" stroke="#d8cbbb" strokeWidth={4} />
      </g>
      {/* right frame: mop & bucket full of gold coins */}
      <g transform="translate(780 610)">
        <rect x={0} y={0} width={250} height={260} rx={10} fill="#e8f1f6" stroke="#c9a27a" strokeWidth={12} />
        <g transform={`translate(70 70) rotate(${18 + osc(f, 60, 3)})`}>
          <rect x={-6} y={0} width={12} height={150} rx={6} fill="#c98d4e" stroke={C.ink} strokeWidth={4} />
          <rect x={-30} y={140} width={60} height={22} rx={6} fill="#4aa3df" stroke={C.ink} strokeWidth={4} />
          {[-24, -12, 0, 12, 24].map((dx, k) => <path key={k} d={`M${dx} 160 L${dx + 2} 196`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />)}
        </g>
        <g transform="translate(150 140)">
          {[[-30, -4], [-8, -14], [16, -6], [36, -16], [4, -30], [-20, -24]].map(([cx, cy], k) => (
            <g key={k} transform={`translate(${cx} ${cy + osc(f, 40, 2, k * 7)})`}><circle r={14} fill={C.yellow} stroke={C.ink} strokeWidth={3} /><text y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill="#a5761a">$</text></g>
          ))}
          <path d="M-52 0 L52 0 L42 84 L-42 84 Z" fill="#9aa3b5" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-46 20 L46 20" stroke="#7b8396" strokeWidth={5} />
        </g>
        <text x={125} y={248} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={C.ink}>$8 000 000</text>
      </g>
      {/* floor */}
      <rect x={-400} y={1440} width={W + 800} height={700} fill="url(#floor)" />
      <rect x={-400} y={1432} width={W + 800} height={14} fill="#d6a273" />
      {[1540, 1660, 1800].map((yy) => <path key={yy} d={`M-400 ${yy} L${W + 400} ${yy}`} stroke="#d39f70" strokeWidth={3} opacity={0.6} />)}
    </g>
  );
};

/* ---------- Pizza drawing ---------- */
export const PizzaArt: React.FC<{ r: number; bites?: number }> = ({ r }) => (
  <g>
    <circle r={r} fill="#d98b3a" stroke={C.ink} strokeWidth={5} />
    <circle r={r * 0.84} fill="#f6c453" />
    {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={`M0 0 L${Math.cos((a * Math.PI) / 180) * r * 0.84} ${Math.sin((a * Math.PI) / 180) * r * 0.84}`} stroke="#d9a23a" strokeWidth={3} />)}
    {[[0.4, 20], [0.55, 100], [0.35, 170], [0.6, 230], [0.45, 300], [0.15, 60]].map(([d, a], i) => (
      <circle key={i} cx={Math.cos((a * Math.PI) / 180) * r * d} cy={Math.sin((a * Math.PI) / 180) * r * d} r={r * 0.12} fill="#e5483b" stroke="#b8332a" strokeWidth={2} />
    ))}
  </g>
);

/* ---------- Fixed overlay: channel badge ---------- */
export const Badge: React.FC = () => (
  <div style={{ position: "absolute", left: 44, top: 44, display: "flex", alignItems: "center", gap: 16, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 60, padding: "8px 34px 8px 8px", boxShadow: "0 5px 0 rgba(0,0,0,.12)" }}>
    <Img src={staticFile("avatar.png")} style={{ width: 92, height: 92, borderRadius: "50%" }} />
    <div style={{ fontFamily: FONT, lineHeight: 1.05 }}>
      <div style={{ fontWeight: 900, fontSize: 40, color: C.ink }}>Квантум Капитал</div>
      <div style={{ fontWeight: 800, fontSize: 26, color: "#8a8378" }}>@КвантумКапитал</div>
    </div>
  </div>
);

/* ---------- Year plaque ---------- */
export const Year: React.FC<{ year: string; red: boolean; changed: boolean }> = ({ year, red, changed }) => {
  const f = useCurrentFrame();
  const s = changed ? pop(f, 0, 12) : 1;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 196, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", background: C.plaque, borderRadius: 18, padding: "10px 40px 12px", display: "flex", alignItems: "baseline", gap: 18, scale: String(s), boxShadow: "0 6px 0 rgba(0,0,0,.18)" }}>
        {[-1, 1].map((k) => <div key={k} style={{ position: "absolute", top: -18, left: k < 0 ? 58 : undefined, right: k > 0 ? 58 : undefined, width: 12, height: 34, borderRadius: 6, background: "#c9ccd6", border: "3px solid #8d90a0" }} />)}
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.yellow }}>{/^\d+$/.test(year) ? "год" : "штат"}</span>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: red ? "#ff5a4e" : "#fff", letterSpacing: 1 }}>{year}</span>
      </div>
    </div>
  );
};

/* ---------- Panels ---------- */
export type Card = { title: string; tag?: string; value: string; color: "blue" | "green" | "red" | "grey" };
export type Panel =
  | { t: "none" }
  | { t: "tag"; head: string; text: string }
  | { t: "cards"; a: Card; b: Card }
  | { t: "fact"; title: string; sub?: string; subColor?: string; big?: boolean }
  | { t: "note"; zeros?: boolean; sub?: string }
  | { t: "coffee" }
  | { t: "price"; from: number; to: number; q?: boolean; label?: string; icon?: "pizza" | "mop" }
  | { t: "btc"; from: number; to: number }
  | { t: "billion"; sub?: string }
  | { t: "stock"; from: number; to: number; label?: string; red?: boolean };

const HEAD: Record<Card["color"], string> = { blue: C.blue, green: C.gcard, red: C.red, grey: C.grey };

const Arrows: React.FC<{ dir: "UP" | "DOWN" | "FLAT"; f: number }> = ({ dir, f }) => (
  <svg width={190} height={60} viewBox="0 0 190 60">
    {[0, 1, 2].map((i) => {
      const s = pop(f, 4 + i * 4, 10);
      const rot = dir === "UP" ? 0 : dir === "DOWN" ? 180 : 90;
      return (<g key={i} transform={`translate(${35 + i * 60} 30) rotate(${rot}) scale(${s})`}>
        <path d="M0 -24 L18 -4 L7 -4 L7 24 L-7 24 L-7 -4 L-18 -4Z" fill={C.ink} />
      </g>);
    })}
  </svg>
);

const CardView: React.FC<{ c: Card; f: number; delay: number }> = ({ c, f, delay }) => {
  const s = pop(f, delay, 14);
  const isArrow = c.value === "UP" || c.value === "DOWN" || c.value === "FLAT";
  return (
    <div style={{ width: 420, borderRadius: 22, border: `5px solid ${C.ink}`, background: "#fff", overflow: "hidden", scale: String(s), boxShadow: "0 7px 0 rgba(0,0,0,.14)" }}>
      <div style={{ background: HEAD[c.color], display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 20px", borderBottom: `5px solid ${C.ink}` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 31, color: "#fff" }}>{c.title}</span>
        {c.tag && <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 20, color: "#fff", opacity: 0.9 }}>{c.tag}</span>}
      </div>
      <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {isArrow ? <Arrows dir={c.value as "UP"} f={f - delay} /> : <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: c.value.length > 9 ? 44 : 62, color: C.ink }}>{c.value}</span>}
      </div>
    </div>
  );
};

const WHITE_CARD: React.CSSProperties = { background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 24, boxShadow: "0 7px 0 rgba(0,0,0,.14)" };

const Note: React.FC<{ f: number; zeros?: boolean; sub?: string }> = ({ f, zeros, sub }) => {
  const digits = "100000000000000".split("");
  const counted = zeros ? Math.min(14, Math.floor(lin(f, 6, 6 + 14 * 4) * 14 + 0.0001)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ scale: String(pop(f, 0, 14)), rotate: `${-2 + osc(f, 80, 1)}deg`, width: 920, height: 250, borderRadius: 18, border: `6px solid ${C.ink}`, background: "linear-gradient(135deg,#d8ecd0,#bcd9c3 55%,#e6dcc0)", position: "relative", boxShadow: "0 9px 0 rgba(0,0,0,.18)" }}>
        <div style={{ position: "absolute", inset: 16, border: "4px solid #6d9a76", borderRadius: 10 }} />
        <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#3d6b48", letterSpacing: 2 }}>РЕЗЕРВНЫЙ БАНК ЗИМБАБВЕ</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 74, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 68, color: "#1f3d27", letterSpacing: -1, whiteSpace: "nowrap" }}>
          {digits.map((d, i) => {
            const isZero = i >= 1 && d === "0";
            const zi = i - 1; // index of zero 0..13
            const hit = zeros && isZero && zi < counted;
            const gap = (15 - i) % 3 === 0 && i > 0 ? " " : "";
            return <span key={i}>{gap}<span style={{ color: hit ? C.red : undefined }}>{d}</span></span>;
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#3d6b48" }}>{sub ?? "СТО ТРИЛЛИОНОВ ДОЛЛАРОВ"}</div>
      </div>
      {zeros && (<div style={{ ...WHITE_CARD, position: "absolute", right: 60, top: -36, rotate: "6deg", padding: "8px 26px", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.ink, scale: String(pop(f, 4, 12)) }}>
        НУЛЕЙ: <span style={{ color: C.red }}>{counted}</span>
      </div>)}
    </div>
  );
};

const DAYS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];
const Coffee: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const k = Math.min(6, Math.floor(lin(f, 8, Math.max(20, dur * 0.85)) * 6.999));
  const price = (100 * Math.pow(2, k)).toLocaleString("ru-RU").replace(/ /g, " ");
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 360, display: "flex", justifyContent: "center", gap: 44 }}>
      <CardView f={f} delay={0} c={{ title: "ДЕНЬ", tag: "неделя", value: DAYS[k], color: "grey" }} />
      <div key={k} style={{ scale: String(k > 0 ? 0.85 + 0.15 * pop(f - (8 + (k * (dur * 0.85 - 8)) / 6.999), 0, 8) : 1) }}>
        <CardView f={f} delay={3} c={{ title: "КОФЕ", tag: "₽", value: price, color: "red" }} />
      </div>
    </div>
  );
};

const fmtUsd = (v: number) => v < 1 ? "$" + v.toFixed(3).replace(".", ",") : "$" + Math.round(v).toLocaleString("ru-RU").replace(/\u00a0|\u202f/g, " ");
const roll = (f: number, a: number, b: number, from: number, to: number) => {
  const t = lin(f, a, b); const e = 1 - Math.pow(1 - t, 3);
  return Math.exp(Math.log(from) + (Math.log(to) - Math.log(from)) * e);
};
const Price: React.FC<{ f: number; dur: number; from: number; to: number; q?: boolean; label?: string; icon?: "pizza" | "mop" }> = ({ f, dur, from, to, q, label, icon }) => {
  const end = Math.max(16, dur * 0.8);
  const v = roll(f, 6, end, from, to);
  const done = f >= end;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 340, display: "flex", justifyContent: "center", alignItems: "center", gap: 6 }}>
      <svg width={210} height={210} viewBox="-105 -105 210 210" style={{ scale: String(pop(f, 0, 14)) }}>
        {icon === "mop" ? (<g transform={`rotate(${osc(f, 24, 10)})`}>
          <rect x={-8} y={-100} width={16} height={150} rx={8} fill="#c98d4e" stroke={C.ink} strokeWidth={5} />
          <rect x={-40} y={40} width={80} height={26} rx={8} fill="#4aa3df" stroke={C.ink} strokeWidth={5} />
          {[-30, -15, 0, 15, 30].map((dx, k) => <path key={k} d={`M${dx} 64 Q${dx + osc(f, 14, 6, k * 4)} 84 ${dx + 2} 100`} stroke="#fff" strokeWidth={12} strokeLinecap="round" fill="none" />)}
          <path d="M-8 -100 L8 -100" stroke={C.ink} strokeWidth={5} />
        </g>) : (<>
        <g transform={`translate(-14 -14) rotate(${f * 1.5})`}><PizzaArt r={80} /></g>
        <g transform={`translate(46 46) rotate(${f * -1.5})`}><PizzaArt r={52} /></g></>)}
      </svg>
      <div style={{ ...WHITE_CARD, padding: "12px 30px 16px", rotate: `${-3 + osc(f, 50, 1.2)}deg`, scale: String(pop(f, 3, 14) * (done ? 1 + 0.08 * Math.max(0, 1 - (f - end) / 10) : 1)) }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#8a8378" }}>{label ?? "ЦЕНА 2 ПИЦЦ"}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: v > 1e8 ? 74 : 84, color: done ? C.red : C.ink, whiteSpace: "nowrap", letterSpacing: -1 }}>{fmtUsd(v)}{q && done ? "?" : ""}</div>
      </div>
    </div>
  );
};
const fmtGbp = (v: number) => "£" + Math.round(v).toLocaleString("ru-RU").replace(/\u00a0|\u202f/g, " ");
/** share price ticker in pounds: rolls from -> to (up or down) */
const Stock: React.FC<{ f: number; dur: number; from: number; to: number; label?: string; red?: boolean }> = ({ f, dur, from, to, label, red }) => {
  const end = Math.max(16, dur * 0.8);
  const v = roll(f, 6, end, from, to);
  const done = f >= end;
  const down = to < from;
  const col = red || down ? C.red : C.gcard;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 350, display: "flex", justifyContent: "center" }}>
      <div style={{ ...WHITE_CARD, display: "flex", alignItems: "center", gap: 24, padding: "16px 36px", rotate: `${-2 + osc(f, 50, 1)}deg`, scale: String(pop(f, 0, 14) * (done ? 1 + 0.08 * Math.max(0, 1 - (f - end) / 10) : 1)) }}>
        <div style={{ width: 104, height: 104, borderRadius: 20, background: col, border: `5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff" }}>{down ? "↓" : "↑"}</div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#8a8378" }}>{label ?? "1 АКЦИЯ ЮЖНЫХ МОРЕЙ"}</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: col, whiteSpace: "nowrap", letterSpacing: -1, lineHeight: 1 }}>{fmtGbp(v)}</div>
        </div>
      </div>
    </div>
  );
};
const Btc: React.FC<{ f: number; dur: number; from: number; to: number }> = ({ f, dur, from, to }) => {
  const v = roll(f, 6, Math.max(16, dur * 0.85), from, to);
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 360, display: "flex", justifyContent: "center" }}>
      <div style={{ ...WHITE_CARD, display: "flex", alignItems: "center", gap: 26, padding: "18px 40px", scale: String(pop(f, 0, 14)) }}>
        <div style={{ width: 110, height: 110, borderRadius: "50%", background: "#f7931a", border: `5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#fff", rotate: `${osc(f, 40, 8)}deg` }}>₿</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#8a8378" }}>1 BTC =</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.gcard, minWidth: 360, whiteSpace: "nowrap" }}>{fmtUsd(v)}</div>
      </div>
    </div>
  );
};
const Billion: React.FC<{ f: number; sub?: string }> = ({ f, sub }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ background: C.yellow, border: `7px solid ${C.ink}`, borderRadius: 28, padding: "20px 34px", scale: String(pop(f, 0, 12) * (1 + osc(f, 18, 0.025))), rotate: `${-3 + osc(f, 26, 1.2)}deg`, boxShadow: "0 10px 0 rgba(0,0,0,.2)" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: C.ink, whiteSpace: "nowrap", letterSpacing: -2 }}>$1 000 000 000</div>
    </div>
    {sub && <div style={{ ...WHITE_CARD, padding: "8px 30px", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.red, scale: String(pop(f, 6, 12)) }}>{sub}</div>}
  </div>
);

export const PanelView: React.FC<{ p: Panel; dur: number; fresh: boolean }> = ({ p, dur, fresh }) => {
  const f0 = useCurrentFrame();
  const f = fresh ? f0 : 99;
  if (p.t === "none") return null;
  if (p.t === "tag") return (
    <div style={{ position: "absolute", left: 70, top: 360, width: 540, borderRadius: 20, border: `5px solid ${C.ink}`, background: "#fff", overflow: "hidden", scale: String(pop(f, 0, 14)), transformOrigin: "0 0", boxShadow: "0 7px 0 rgba(0,0,0,.14)" }}>
      <div style={{ background: C.red, padding: "8px 20px", fontFamily: FONT, fontWeight: 900, fontSize: 24, color: "#fff", borderBottom: `5px solid ${C.ink}` }}>{p.head}</div>
      <div style={{ padding: "18px 20px", fontFamily: FONT, fontWeight: 900, fontSize: p.text.length > 12 ? 46 : 58, whiteSpace: "nowrap", color: C.ink, textAlign: "center" }}>{p.text}</div>
    </div>
  );
  if (p.t === "cards") return (
    <div style={{ position: "absolute", left: 0, width: W, top: 360, display: "flex", justifyContent: "center", gap: 44 }}>
      <CardView c={p.a} f={f} delay={0} /><CardView c={p.b} f={f} delay={4} />
    </div>
  );
  if (p.t === "fact") return (
    <div style={{ position: "absolute", left: 0, width: W, top: 380, display: "flex", justifyContent: "center" }}>
      <div style={{ ...WHITE_CARD, padding: p.big ? "26px 50px" : "20px 44px", textAlign: "center", scale: String(pop(f, 0, 14)), maxWidth: 940 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: p.big ? 64 : 46, color: C.ink, lineHeight: 1.1 }}>{p.title}</div>
        {p.sub && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: p.subColor ?? C.red, marginTop: 8 }}>{p.sub}</div>}
      </div>
    </div>
  );
  if (p.t === "note") return <Note f={fresh ? f0 : 9999} zeros={p.zeros} sub={p.sub} />;
  if (p.t === "coffee") return <Coffee f={fresh ? f0 : 9999} dur={dur} />;
  if (p.t === "price") return <Price f={fresh ? f0 : 9999} dur={dur} from={p.from} to={p.to} q={p.q} label={p.label} icon={p.icon} />;
  if (p.t === "btc") return <Btc f={fresh ? f0 : 9999} dur={dur} from={p.from} to={p.to} />;
  if (p.t === "stock") return <Stock f={fresh ? f0 : 9999} dur={dur} from={p.from} to={p.to} label={p.label} red={p.red} />;
  if (p.t === "billion") return <Billion f={fresh ? f0 : 9999} sub={p.sub} />;
  return null;
};

/* ---------- Subtitles: 2–4 word chunks, {keyword} in yellow ---------- */
type Word = { w: string; hl: boolean };
const parse = (s: string): Word[] => {
  const out: Word[] = [];
  s.split(/(\{[^}]+\})/).filter(Boolean).forEach((seg) => {
    const hl = seg.startsWith("{");
    seg.replace(/[{}]/g, "").split(/\s+/).filter(Boolean).forEach((w) => out.push({ w, hl }));
  });
  // glue dashes to previous word
  return out.reduce<Word[]>((a, x) => { if ((x.w === "—" || x.w === "–") && a.length) { a[a.length - 1] = { ...a[a.length - 1], w: a[a.length - 1].w + " —" }; } else if (/^[.,!?…:»]+$/.test(x.w) && a.length) { a[a.length - 1] = { ...a[a.length - 1], w: a[a.length - 1].w + x.w }; } else a.push(x); return a; }, []);
};
const chunk = (ws: Word[]): Word[][] => {
  const res: Word[][] = []; let cur: Word[] = [];
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (cur.length >= 3 || len >= 15 || /[.?!…,:]$/.test(w.w) && len >= 8) { res.push(cur); cur = []; }
  });
  if (cur.length) { if (res.length && cur.map((x) => x.w).join(" ").length < 6) res[res.length - 1].push(...cur); else res.push(cur); }
  return res;
};

export const Subs: React.FC<{ text: string; audioFrames: number }> = ({ text, audioFrames }) => {
  const f = useCurrentFrame();
  const chunks = chunk(parse(text));
  const weights = chunks.map((c) => c.map((x) => x.w).join(" ").length + 4);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0; let idx = 0; let start = 0;
  chunks.forEach((_, i) => { const st = (acc / total) * audioFrames; if (f >= st - 2) { idx = i; start = st; } acc += weights[i]; });
  const s = 0.86 + 0.14 * prog(f, start - 2, start + 4);
  const words = chunks[idx];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1490, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.08, color: "#fff", scale: String(s),
      WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,.25)" }}>
      {words.map((x, i) => <span key={i} style={{ color: x.hl ? C.yellow : "#fff" }}>{x.w}{i < words.length - 1 ? " " : ""}</span>)}
    </div>
  );
};

/* ---------- Subscribe button ---------- */
export const Subscribe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 1720, display: "flex", justifyContent: "center", opacity: lin(f, at, at + 3) }}>
      <div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 44, padding: "16px 48px", borderRadius: 50, border: `5px solid ${C.ink}`, scale: String(pop(f, at, 14) * (1 + osc(f, 30, 0.03))) }}>▶ подпишись</div>
    </div>
  );
};
