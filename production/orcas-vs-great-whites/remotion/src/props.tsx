import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land50 from "world-atlas/land-50m.json";
import { C, FONT, MONO } from "./theme";
import { clamp, prog, pop } from "./ui";

/* ---------- top-down animals ---------- */
export const TopOrca: React.FC<{ w?: number; phase?: number }> = ({ w = 90, phase = 0 }) => {
  const f = useCurrentFrame();
  const t = Math.sin(f / 5 + phase) * 10;
  return (
    <svg viewBox="0 0 60 200" width={w} height={(w * 200) / 60} style={{ overflow: "visible" }}>
      <g style={{ transformOrigin: "30px 160px", rotate: `${t}deg` }}>
        <path d="M30 150 L30 182 M30 178 C18 184 6 192 2 198 C14 198 24 192 30 186 C36 192 46 198 58 198 C54 192 42 184 30 178" stroke={C.orca} strokeWidth={6} fill={C.orca} />
      </g>
      <path d="M30 4 C46 8 52 40 50 80 C48 120 40 150 30 166 C20 150 12 120 10 80 C8 40 14 8 30 4 Z" fill={C.orca} />
      <path d="M18 70 L-14 96 C-16 100 -12 102 -8 100 L20 86 Z M42 70 L74 96 C76 100 72 102 68 100 L40 86 Z" fill={C.orca} />
      <path d="M22 96 C26 92 34 92 38 96 C36 104 24 104 22 96 Z" fill={C.orcaSaddle} />
      <ellipse cx={19} cy={34} rx={4} ry={9} fill={C.orcaWhite} />
      <ellipse cx={41} cy={34} rx={4} ry={9} fill={C.orcaWhite} />
    </svg>
  );
};

export const TopShark: React.FC<{ w?: number; phase?: number }> = ({ w = 70, phase = 0 }) => {
  const f = useCurrentFrame();
  const t = Math.sin(f / 4 + phase) * 14;
  return (
    <svg viewBox="0 0 60 200" width={w} height={(w * 200) / 60} style={{ overflow: "visible" }}>
      <g style={{ transformOrigin: "30px 150px", rotate: `${t}deg` }}>
        <path d="M26 146 L22 198 L30 186 L38 198 L34 146 Z" fill={C.sharkTop} />
      </g>
      <path d="M30 4 C40 10 44 40 42 80 C40 112 36 140 30 156 C24 140 20 112 18 80 C16 40 20 10 30 4 Z" fill={C.sharkTop} />
      <path d="M20 62 L-10 98 L22 80 Z M40 62 L70 98 L38 80 Z" fill={C.sharkTop} />
    </svg>
  );
};

/* ---------- Throne ---------- */
export const Throne: React.FC<{ w?: number; crack?: number; vacant?: boolean }> = ({ w = 420, crack = 0 }) => (
  <svg viewBox="0 0 300 300" width={w} height={w} style={{ overflow: "visible" }}>
    <path d="M60 30 C60 10 240 10 240 30 L240 180 L60 180 Z" fill="#c09a3a" stroke="#7d6020" strokeWidth={5} />
    <path d="M84 50 L216 50 L216 170 L84 170 Z" fill="#8a2430" />
    <path d="M40 170 L260 170 L260 210 L40 210 Z" fill="#c09a3a" stroke="#7d6020" strokeWidth={5} />
    <path d="M56 210 L80 290 M244 210 L220 290" stroke="#7d6020" strokeWidth={14} strokeLinecap="round" />
    <circle cx={150} cy={34} r={10} fill={C.yellow} />
    {crack > 0 && (
      <path d="M150 20 L138 70 L160 100 L132 150 L152 190 L140 240" stroke="#1a1208" strokeWidth={6} fill="none" strokeLinejoin="round" strokeDasharray={260} strokeDashoffset={260 * (1 - crack)} />
    )}
  </svg>
);

/* ---------- Big jaw with conveyor teeth ---------- */
export const Jaw: React.FC<{ w?: number }> = ({ w = 1200 }) => {
  const f = useCurrentFrame();
  const shift = (f * 1.6) % 60;
  const row = (y: number, up: boolean, sc: number, off: number) => (
    <g>
      {new Array(22).fill(0).map((_, i) => {
        const x = i * 60 - shift * sc - off;
        return <path key={i} d={up ? `M${x} ${y} l${30 * sc} ${70 * sc} l${30 * sc} ${-70 * sc} Z` : `M${x} ${y} l${30 * sc} ${-70 * sc} l${30 * sc} ${70 * sc} Z`} fill="#f4f1e6" stroke="#b8b1a0" strokeWidth={2} />;
      })}
    </g>
  );
  return (
    <svg viewBox="0 0 1200 600" width={w} height={w / 2}>
      <defs>
        <clipPath id="mouth"><path d="M0 120 C300 40 900 40 1200 120 L1200 480 C900 560 300 560 0 480 Z" /></clipPath>
      </defs>
      <path d="M0 120 C300 40 900 40 1200 120 L1200 480 C900 560 300 560 0 480 Z" fill="#3a0e14" />
      <g clipPath="url(#mouth)">
        {row(80, true, 1.25, 0)}
        {row(150, true, 0.8, 20)}
        {row(520, false, 1.25, 10)}
        {row(450, false, 0.8, 30)}
      </g>
      <path d="M0 120 C300 40 900 40 1200 120" stroke="#7e8d95" strokeWidth={60} fill="none" />
      <path d="M0 480 C300 560 900 560 1200 480" stroke="#dfe5e6" strokeWidth={60} fill="none" />
    </svg>
  );
};

/* ---------- Icons ---------- */
export const LiverIcon: React.FC<{ w?: number; color?: string }> = ({ w = 120, color = "#9c3b3b" }) => (
  <svg viewBox="0 0 120 80" width={w} height={(w * 80) / 120}>
    <path d="M8 30 C10 10 50 4 80 8 C104 11 116 22 112 34 C108 48 88 54 70 64 C54 74 40 74 30 66 C14 56 6 46 8 30 Z" fill={color} />
    <path d="M60 10 C58 30 62 50 70 64" stroke="rgba(0,0,0,0.25)" strokeWidth={3} fill="none" />
  </svg>
);
export const BrainIcon: React.FC<{ w?: number }> = ({ w = 140 }) => (
  <svg viewBox="0 0 140 110" width={w} height={(w * 110) / 140}>
    <path d="M70 12 C50 0 22 8 20 30 C4 36 4 62 18 70 C16 92 40 104 58 96 C64 104 76 104 82 96 C100 104 124 92 122 70 C136 62 136 36 120 30 C118 8 90 0 70 12 Z" fill="#f2a7b4" stroke="#c76b7c" strokeWidth={4} />
    <path d="M70 14 L70 98 M40 34 C52 40 50 54 38 60 M100 34 C88 40 90 54 102 60 M30 76 C42 72 50 80 54 88 M110 76 C98 72 90 80 86 88" stroke="#c76b7c" strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);
export const Bolt: React.FC<{ w?: number }> = ({ w = 60 }) => (
  <svg viewBox="0 0 40 60" width={w} height={w * 1.5}><path d="M24 0 L4 34 L18 34 L12 60 L36 22 L22 22 Z" fill={C.yellow} /></svg>
);
export const Drop: React.FC<{ w?: number }> = ({ w = 50 }) => (
  <svg viewBox="0 0 40 56" width={w} height={w * 1.4}><path d="M20 0 C28 16 38 26 38 38 C38 48 30 56 20 56 C10 56 2 48 2 38 C2 26 12 16 20 0 Z" fill={C.red} /></svg>
);
export const Star: React.FC<{ w?: number; on?: boolean }> = ({ w = 50, on = true }) => (
  <svg viewBox="0 0 40 40" width={w} height={w}><path d="M20 2 L25 15 L39 15 L28 24 L32 38 L20 30 L8 38 L12 24 L1 15 L15 15 Z" fill={on ? C.yellow : "#ccc"} /></svg>
);

/* ---------- Splash ---------- */
export const Splash: React.FC<{ at: number; w?: number }> = ({ at, w = 300 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 22], [0, 1], clamp);
  if (f < at) return null;
  return (
    <svg viewBox="-150 -150 300 300" width={w} height={w} style={{ overflow: "visible", opacity: 1 - p }}>
      {new Array(12).fill(0).map((_, i) => {
        const a = -Math.PI * (0.1 + 0.8 * (i / 11));
        const r = 30 + p * 120 + (i % 3) * 14;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r + p * p * 60} r={10 - (i % 3) * 2} fill="#cfeef7" />;
      })}
    </svg>
  );
};

/* ---------- Viewfinder overlay ---------- */
export const Viewfinder: React.FC<{ label?: string }> = ({ label = "REC" }) => {
  const f = useCurrentFrame();
  const corner = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 90, height: 90, borderColor: "rgba(255,255,255,0.85)", borderStyle: "solid", ...s }} />;
  return (
    <>
      {corner({ left: 80, top: 70, borderWidth: "6px 0 0 6px" })}
      {corner({ right: 80, top: 70, borderWidth: "6px 6px 0 0" })}
      {corner({ left: 80, bottom: 70, borderWidth: "0 0 6px 6px" })}
      {corner({ right: 80, bottom: 70, borderWidth: "0 6px 6px 0" })}
      <div style={{ position: "absolute", left: 130, top: 110, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 36, fontWeight: 800, color: "#fff" }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: C.red, opacity: Math.floor(f / 15) % 2 ? 1 : 0.2 }} />
        {label}
      </div>
    </>
  );
};

/* ---------- Geo map ---------- */
const landGeo = feature(land50 as never, (land50 as never as { objects: { land: never } }).objects.land) as never;
export type Marker = { lon: number; lat: number; label?: string; at?: number; color?: string; side?: "r" | "l" };
export const GeoMap: React.FC<{
  from: { lon: number; lat: number; scale: number };
  to?: { lon: number; lat: number; scale: number };
  a?: number; b?: number;
  markers?: Marker[];
  children?: (proj: (p: [number, number]) => [number, number]) => React.ReactNode;
}> = ({ from, to, a = 0, b = 60, markers = [], children }) => {
  const f = useCurrentFrame();
  const t = to ? prog(f, a, b) : 0;
  const T = to ?? from;
  const lsc = Math.exp(Math.log(from.scale) + (Math.log(T.scale) - Math.log(from.scale)) * t);
  const lon = from.lon + (T.lon - from.lon) * t;
  const lat = from.lat + (T.lat - from.lat) * t;
  const proj = geoMercator().center([lon, lat]).scale(lsc).translate([960, 540]);
  const path = geoPath(proj);
  const P = (p: [number, number]) => proj(p) as [number, number];
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, #0f3b4d 0%, #06202b 80%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="grid" width={80} height={80} patternUnits="userSpaceOnUse"><path d="M80 0 L0 0 0 80" stroke="rgba(160,220,235,0.06)" strokeWidth={2} fill="none" /></pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#grid)" />
        <path d={path(landGeo) ?? ""} fill={C.land} stroke={C.landEdge} strokeWidth={2.5} />
        {children?.(P)}
      </svg>
      {markers.map((m, i) => {
        const [x, y] = P([m.lon, m.lat]);
        const p = pop(f, m.at ?? 0);
        const pulse = (f % 40) / 40;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, p * 2) }}>
            <div style={{ position: "absolute", left: -40 * pulse - 8, top: -40 * pulse - 8, width: 16 + 80 * pulse, height: 16 + 80 * pulse, borderRadius: "50%", border: `3px solid ${m.color ?? C.red}`, opacity: 1 - pulse }} />
            <div style={{ position: "absolute", left: -10, top: -10, width: 20, height: 20, borderRadius: 10, background: m.color ?? C.red, boxShadow: "0 0 18px rgba(0,0,0,0.6)" }} />
            {m.label && (
              <div style={{ position: "absolute", left: m.side === "l" ? undefined : 26, right: m.side === "l" ? 26 : undefined, top: -22, whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: "#fff", background: "rgba(5,15,20,0.75)", padding: "4px 14px", borderRadius: 6, scale: `${0.7 + 0.3 * p}` }}>
                {m.label}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Pyramid ---------- */
export const Pyramid: React.FC<{ levels: string[]; at?: number; highlight?: number }> = ({ levels, at = 0, highlight = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 960, top: 640, translate: "-50% -50%", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {levels.map((l, i) => {
        const p = pop(f, at + (levels.length - 1 - i) * 6);
        return (
          <div key={i} style={{ width: 300 + i * 150, height: 92, background: i === highlight ? "#7a2a2e" : `rgba(70,140,160,${0.35 + 0.12 * i})`, clipPath: "polygon(8% 0, 92% 0, 100% 100%, 0 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: "#eaf6f8", opacity: Math.min(1, p * 2), scale: `${0.8 + 0.2 * p}` }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Choose-your-move menu ---------- */
export const Menu: React.FC<{ sel: number; crossed: number[]; win?: number; at?: number }> = ({ sel, crossed, win = -1, at = 0 }) => {
  const f = useCurrentFrame();
  const items = ["FIGHT", "OUTSWIM", "HIDE", "LEAVE"];
  const p = pop(f, at, 14);
  return (
    <div style={{ position: "absolute", left: 160, top: 540, translate: "0 -50%", width: 620, padding: "40px 48px", background: "rgba(6,18,24,0.92)", border: `3px solid ${C.yellow}88`, borderRadius: 16, opacity: Math.min(1, p * 2), scale: `${0.85 + 0.15 * p}` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: C.yellow, marginBottom: 28 }}>CHOOSE YOUR MOVE</div>
      {items.map((it, i) => (
        <div key={it} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 18px", marginBottom: 8, borderRadius: 8, background: i === sel ? "rgba(244,197,66,0.18)" : "transparent", fontFamily: FONT, fontWeight: 900, fontSize: 46, letterSpacing: 3, color: crossed.includes(i) ? "#6d7a80" : i === win ? C.green : "#eef3f4", textDecoration: crossed.includes(i) ? "line-through" : "none", textDecorationColor: C.red, textDecorationThickness: 6 }}>
          <span style={{ width: 30, color: C.yellow, opacity: i === sel ? 1 : 0 }}>▶</span>
          {it}
        </div>
      ))}
    </div>
  );
};

/* ---------- Family tree ---------- */
export const FamilyTree: React.FC<{ at?: number; liverTo?: number }> = ({ at = 0, liverTo = -1 }) => {
  const f = useCurrentFrame();
  const nodes = [
    { x: 960, y: 260, l: "GRANDMA" },
    { x: 640, y: 520, l: "MUM" },
    { x: 1280, y: 520, l: "AUNT" },
    { x: 480, y: 790, l: "CALF" },
    { x: 800, y: 790, l: "CALF" },
    { x: 1280, y: 790, l: "COUSIN" },
  ];
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {edges.map(([a, b], i) => {
          const p = prog(f, at + 8 + i * 5, at + 22 + i * 5);
          const A = nodes[a], B = nodes[b];
          const mid = (A.y + B.y) / 2;
          return <path key={i} d={`M${A.x} ${A.y + 60} L${A.x} ${mid} L${B.x} ${mid} L${B.x} ${B.y - 60}`} stroke={C.yellow} strokeWidth={4} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - p)} opacity={0.8} />;
        })}
      </svg>
      {nodes.map((n, i) => {
        const p = pop(f, at + i * 5);
        const lit = liverTo >= 0 && i <= liverTo;
        return (
          <div key={i} style={{ position: "absolute", left: n.x, top: n.y, translate: "-50% -50%", width: 230, height: 120, borderRadius: 12, background: "rgba(8,28,36,0.9)", border: `3px solid ${lit ? C.red : "rgba(160,210,225,0.35)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: Math.min(1, p * 2), scale: `${0.7 + 0.3 * p}` }}>
            <svg viewBox="0 0 120 50" width={110}><path d="M10 26 C30 14 70 12 96 18 C108 22 114 28 112 32 C100 38 60 40 30 36 L10 40 L4 30 Z" fill="#111" /><ellipse cx={92} cy={22} rx={6} ry={2.5} fill="#fff" /><path d="M56 16 L62 2 L68 16 Z" fill="#111" /></svg>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: "#e7f1f3", marginTop: 4 }}>{n.l}</div>
            {lit && <div style={{ position: "absolute", right: -30, top: -30 }}><LiverIcon w={70} /></div>}
          </div>
        );
      })}
    </>
  );
};

/* ---------- Stopwatch ---------- */
export const Stopwatch: React.FC<{ sec: number; size?: number }> = ({ sec, size = 420 }) => {
  const a = (sec / 60) * 360;
  return (
    <svg viewBox="-110 -130 220 240" width={size} height={(size * 240) / 220}>
      <rect x={-14} y={-128} width={28} height={22} rx={4} fill="#cfd8dc" />
      <circle r={100} fill="#f2f4f4" stroke="#cfd8dc" strokeWidth={10} />
      <path d={`M0 0 L0 -88 A88 88 0 ${a % 360 > 180 ? 1 : 0} 1 ${88 * Math.sin((a % 360) * Math.PI / 180)} ${-88 * Math.cos((a % 360) * Math.PI / 180)} Z`} fill="rgba(229,56,59,0.25)" />
      {new Array(12).fill(0).map((_, i) => <path key={i} d="M0 -92 L0 -78" stroke="#1d2226" strokeWidth={4} transform={`rotate(${i * 30})`} />)}
      <path d="M0 8 L0 -80" stroke={C.red} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={8} fill="#1d2226" />
    </svg>
  );
};

/* ---------- Shark cage ---------- */
export const Cage: React.FC<{ w?: number }> = ({ w = 260 }) => (
  <svg viewBox="0 0 200 240" width={w} height={(w * 240) / 200}>
    <rect x={10} y={10} width={180} height={220} fill="rgba(180,200,210,0.08)" stroke="#b9c6cc" strokeWidth={8} />
    {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${10 + i * 30} 10 L${10 + i * 30} 230`} stroke="#b9c6cc" strokeWidth={4} />)}
    {[1, 2, 3].map((i) => <path key={i} d={`M10 ${10 + i * 55} L190 ${10 + i * 55}`} stroke="#b9c6cc" strokeWidth={4} />)}
  </svg>
);

/* ---------- Rocks + seals ---------- */
export const Rock: React.FC<{ w?: number }> = ({ w = 300 }) => (
  <svg viewBox="0 0 300 120" width={w} height={(w * 120) / 300}><path d="M0 120 C10 60 60 30 110 40 C140 10 210 14 240 50 C280 60 300 90 300 120 Z" fill="#4a4f52" /><path d="M110 40 C140 10 210 14 240 50 C200 40 150 36 110 40 Z" fill="#62686b" /></svg>
);

export const Num: React.FC<{ v: string; size?: number; color?: string }> = ({ v, size = 140, color = C.yellow }) => (
  <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color }}>{v}</span>
);
