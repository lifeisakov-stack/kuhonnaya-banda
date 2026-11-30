import React, { useContext } from "react";
import { SceneIdx } from "./sceneCtx";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, MONO } from "./theme";
import { Caustics, Rays, School, Snow, Vignette } from "./fx";
import { EPIC } from "./fonts";
import { useDur } from "./words";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0→1 progress between two frames with ease-out */
export const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
/** springy pop 0→1 */
export const pop = (f: number, start: number, dur = 12) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });

/* ---------------- Backgrounds ---------------- */
/** painted background plate: slow drift + "living water" — the image is cut into thin horizontal
 *  strips that sway on travelling waves (underwater wobble / rolling sea). */
export type Ripple = { amp: number; y0?: number; y1?: number; k?: number; speed?: number; grow?: boolean };
export const Plate: React.FC<{ name: string; px?: number; zoom?: number; dim?: number; blur?: number; drift?: number; oy?: number; ripple?: Ripple | false; clipY?: [number, number]; shiftY?: number }> = ({ name, px = 0, zoom = 1.08, dim = 0, blur = 0, drift = 1, oy = 0, ripple = { amp: 5 }, clipY, shiftY = 0 }) => {
  const f = useCurrentFrame();
  const s = zoom + f * 0.00012 * drift;
  const dx = Math.sin(f / 240) * 18 * drift - px * 0.15;
  const dy = Math.cos(f / 300) * 10 * drift + oy;
  const src = staticFile(`gen/plates/${name}.jpg`);
  const filter = `${blur ? `blur(${blur}px) ` : ""}brightness(${1 - dim})`;
  const img = <Img src={src} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${dx}px, ${dy}px) scale(${s})`, filter }} />;
  if (!ripple) return <AbsoluteFill style={{ overflow: "hidden" }}>{img}</AbsoluteFill>;
  const N = 72, H = 1080 / N;
  const { amp, y0 = 0, y1 = 1080, k = 0.035, speed = 1, grow } = ripple;
  const t = (f / 30) * speed;
  const [c0, c1] = clipY ?? [0, 1080];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {new Array(N).fill(0).map((_, i) => {
        const y = i * H;
        if (y + H < c0 || y > c1) return null;
        const inZone = y >= y0 && y <= y1;
        const g = grow ? Math.max(0, (y - y0) / Math.max(1, y1 - y0)) : 1;
        const a = inZone ? amp * (0.35 + 0.65 * g) : amp * 0.15;
        const sx = a * (Math.sin(y * k + t * 2.1) * 0.65 + Math.sin(y * k * 2.3 - t * 1.3 + 1) * 0.35);
        const sy = inZone ? a * 0.25 * Math.sin(y * k * 0.7 + t * 1.7) + shiftY : shiftY;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: y, width: 1920, height: H + 1, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: sx, top: -y + sy, width: 1920, height: 1080 }}>{img}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Ocean: React.FC<{ dark?: number; children?: React.ReactNode; tint?: string; surface?: number | false; floor?: number | false; school?: boolean; rays?: number; px?: number; plate?: string }> = ({ dark = 0, children, surface = false, floor = false, school = true, rays = 1, px = 0, plate }) => {
  const idx = useContext(SceneIdx);
  const pool = ["uw_open", "uw_alt", "uw_reef", "uw_surface"];
  const name = plate ?? (surface !== false ? "uw_surface" : floor !== false ? "uw_reef" : pool[(idx * 7) % pool.length]);
  return (
    <AbsoluteFill style={{ background: "#062433", overflow: "hidden" }}>
      <Plate name={name} px={px} />
      {rays > 0 && <Rays strength={rays * 0.7} x={1250 - px * 0.1} />}
      <Caustics opacity={surface !== false ? 0.22 : 0.1} y={surface !== false ? surface : -60} />
      {school && <School x={-300} y={360} n={40} scale={0.8} opacity={0.18} speed={0.6} />}
      <Snow layer="far" px={px} />
      <Snow layer="mid" px={px} />
      {children}
      <Snow layer="near" px={px} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,8,14,0.4) 100%)" }} />
      <Vignette strength={0.6} />
      {dark > 0 && <AbsoluteFill style={{ background: `rgba(2,8,12,${dark})` }} />}
    </AbsoluteFill>
  );
};

export const Dark: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#02070a" }}>
    <Plate name="uw_deep" dim={0.45} blur={2} />
    <Rays strength={0.3} x={960} spread={50} count={6} />
    <Snow layer="far" count={40} />
    {children}
    <Vignette strength={0.55} />
  </AbsoluteFill>
);

export const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    {new Array(22).fill(0).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 120 + i * 46, height: 2, background: C.paperLine }} />
    ))}
    <div style={{ position: "absolute", left: 170, top: 0, bottom: 0, width: 3, background: "rgba(229,56,59,0.45)" }} />
    {children}
  </AbsoluteFill>
);

/* ---------------- Text ---------------- */
export const Title: React.FC<{ children: React.ReactNode; at?: number; y?: number; size?: number; color?: string; x?: number; align?: "center" | "left" }> = ({
  children, at = 0, y = 110, size = 64, color = C.white, x, align = "center",
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 14);
  return (
    <div style={{ position: "absolute", top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: align, fontFamily: EPIC, fontWeight: 400, fontSize: size * 1.08, color, letterSpacing: 3, textTransform: "uppercase", opacity: p, translate: `0px ${(1 - p) * 24}px`, textShadow: "0 4px 24px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.8)" }}>
      {children}
    </div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; x: number; y: number; at?: number; size?: number; color?: string; bg?: string; center?: boolean }> = ({
  children, x, y, at = 0, size = 30, color = C.white, bg, center,
}) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: center ? "-50% -50%" : undefined, fontFamily: FONT, fontWeight: 800, fontSize: size, color, letterSpacing: 1.5, textTransform: "uppercase", opacity: Math.min(1, p * 1.5), scale: `${0.6 + 0.4 * p}`, background: bg, padding: bg ? "8px 18px" : 0, borderRadius: 8, whiteSpace: "nowrap", textShadow: bg ? undefined : "0 3px 12px rgba(0,0,0,0.6)" }}>
      {children}
    </div>
  );
};

/** Big punch word: slams in with chromatic split + glow */
export const Punch: React.FC<{ children: React.ReactNode; at?: number; color?: string; size?: number; y?: number }> = ({ children, at = 0, color = C.white, size = 120, y = 540 }) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0) return null;
  const p = pop(f, at, 9);
  const ca = Math.max(0, 1 - k / 10) * 14;
  const jit = k < 8 ? Math.sin(k * 3) * (8 - k) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, translate: `${jit}px -50%`, textAlign: "center", fontFamily: EPIC, fontWeight: 400, fontSize: size * 1.1, color, letterSpacing: 2, textTransform: "uppercase", opacity: Math.min(1, p * 2), scale: `${1.6 - 0.6 * p}`, textShadow: `${ca}px 0 rgba(255,40,60,0.7), ${-ca}px 0 rgba(40,220,255,0.7), 0 0 40px rgba(0,0,0,0.65), 0 8px 0 rgba(0,0,0,0.35)`, WebkitTextStroke: "2px rgba(0,0,0,0.35)" }}>
      {children}
    </div>
  );
};

/* ---------------- Positioning helper ---------------- */
export const At: React.FC<{ x: number; y: number; children: React.ReactNode; rot?: number; flip?: boolean; scale?: number; opacity?: number; z?: number }> = ({ x, y, children, rot = 0, flip, scale = 1, opacity = 1, z }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", rotate: `${rot}deg`, scale: `${flip ? -scale : scale} ${scale}`, opacity, zIndex: z }}>{children}</div>
);

/* ---------------- Counter box (top-right) ---------------- */
export const Counter: React.FC<{ label: string; value: string; at?: number; color?: string; x?: number; y?: number }> = ({ label, value, at = 0, color = C.yellow, x = 1480, y = 60 }) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "14px 26px", background: "rgba(5,15,20,0.82)", border: `2px solid ${color}55`, borderRadius: 10, opacity: Math.min(1, p * 2), scale: `${0.8 + 0.2 * p}`, minWidth: 300 }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 58, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.dim, letterSpacing: 3, marginTop: 6 }}>{label}</div>
    </div>
  );
};

/** rolling number */
export const roll = (f: number, a: number, b: number, from: number, to: number) => Math.round(interpolate(f, [a, b], [from, to], { ...clamp, easing: ease }));

/* ---------------- Card ---------------- */
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; at?: number; children: React.ReactNode; bg?: string; rot?: number; border?: string }> = ({ x, y, w, h, at = 0, children, bg = "#f4f1ea", rot = 0, border }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, translate: "-50% -50%", background: bg, borderRadius: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.45)", rotate: `${rot}deg`, opacity: Math.min(1, p * 2), scale: `${0.7 + 0.3 * p}`, border, color: C.ink, fontFamily: FONT, overflow: "hidden" }}>
      {children}
    </div>
  );
};

/* ---------------- Check / cross marks ---------------- */
export const Mark: React.FC<{ ok: boolean; size?: number; at?: number }> = ({ ok, size = 46, at = 0 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 10);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ verticalAlign: "middle" }}>
      {ok ? (
        <path d="M6 21 L16 31 L35 8" stroke={C.green} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={50} strokeDashoffset={50 * (1 - p)} />
      ) : (
        <path d="M8 8 L32 32 M32 8 L8 32" stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={70} strokeDashoffset={70 * (1 - p)} />
      )}
    </svg>
  );
};

/* ---------------- Camera (slow push) ---------------- */
export const Cam: React.FC<{ children: React.ReactNode; from?: number; to?: number; ox?: number; oy?: number }> = ({ children, from = 1, to = 1.06, ox = 50, oy = 50 }) => {
  const f = useCurrentFrame();
  const durationInFrames = useDur();
  return (
    <AbsoluteFill style={{ scale: `${interpolate(f, [0, durationInFrames], [from, to], clamp)}`, transformOrigin: `${ox}% ${oy}%` }}>{children}</AbsoluteFill>
  );
};

/** linear movement helper for swimming */
export const lerp = (f: number, a: number, b: number, from: number, to: number, e = true) =>
  interpolate(f, [a, b], [from, to], e ? { ...clamp, easing: Easing.inOut(Easing.cubic) } : clamp);
