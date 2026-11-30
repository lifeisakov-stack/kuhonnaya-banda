/* Painted animals: AI-painted sprites (img2img over the exact vector anatomy) animated by
   strip-warping along the same travelling wave as the vector body, so fins/tail undulate. */
import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { VOrca, VSeal, VShark } from "./animals";

type Geo = { x0: number; x1: number; waves: number; head: number; vbW: number; vbH: number; spriteH: number; tmul: number };
const GEO: Record<string, Geo> = {
  shark: { x0: 84, x1: 396, waves: 0.6, head: 0.08, vbW: 400, vbH: 200, spriteH: 850, tmul: 1 },
  orca: { x0: 92, x1: 394, waves: 0.55, head: 0.12, vbW: 400, vbH: 220, spriteH: 935, tmul: 1 },
  seal: { x0: 30, x1: 196, waves: 0.5, head: 0.12, vbW: 200, vbH: 90, spriteH: 765, tmul: 1.4 },
};
const SPR_W = 1700, CAN_W = 2048, CAN_H = 1152, STRIPS = 64;

const Warp: React.FC<{ src: string; g: Geo; w: number; speed: number; phase: number; amp: number; filter?: string }> = ({ src, g, w, speed, phase, amp, filter }) => {
  const f = useCurrentFrame();
  const k = w / SPR_W; // px per sprite px
  const vb = w / g.vbW; // px per viewBox unit
  const iw = CAN_W * k, ih = CAN_H * k;
  const left = -((CAN_W - SPR_W) / 2) * k;
  const top = -((CAN_H - g.spriteH) / 2) * k;
  const time = -(f / 30) * Math.PI * 2 * 0.9 * speed * g.tmul + phase;
  const L = g.x1 - g.x0;
  const sw = iw / STRIPS;
  const dy = (xPx: number) => {
    if (speed === 0) return 0;
    const xv = (xPx + left) / vb; // viewBox x of this strip centre
    const u = Math.max(-0.35, Math.min(1, (xv - g.x0) / L));
    const env = g.head + (1 - g.head) * Math.pow(1 - u, 2.2);
    return amp * L * env * Math.sin(time + Math.PI * 2 * g.waves * u) * vb;
  };
  return (
    <div style={{ position: "absolute", left, top, width: iw, height: ih, filter }}>
      {new Array(STRIPS).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: i * sw, top: 0, width: sw + 1.5, height: ih, overflow: "hidden", transform: `translateY(${dy(i * sw + sw / 2).toFixed(2)}px)` }}>
          <Img src={src} style={{ position: "absolute", left: -i * sw, top: 0, width: iw, height: ih }} />
        </div>
      ))}
    </div>
  );
};

/** body life: gentle pitch + bob synced to the tail beat, and a slow forward glide that eases in and settles */
const useLife = (w: number, speed: number, phase: number, tmul = 1, glideOn = true) => {
  const f = useCurrentFrame();
  if (speed === 0) return "";
  const beat = (-(f / 30) * Math.PI * 2 * 0.9 * speed * tmul + phase) * 0.5;
  const pitch = Math.sin(beat) * 1.6;
  const bob = Math.sin(beat + 1.2) * 0.012 * w;
  const glide = glideOn ? 130 * (1 - Math.exp((-f * 0.0035 * w) / 130)) : 0;
  return `translate(${glide.toFixed(1)}px, ${bob.toFixed(1)}px) rotate(${pitch.toFixed(2)}deg)`;
};

type Common = { noGlide?: boolean; w?: number; speed?: number; phase?: number; amp?: number; style?: React.CSSProperties };

export const Shark: React.FC<Common & React.ComponentProps<typeof VShark>> = (p) => {
  const { w = 400, speed = 1, phase = 0, amp = 0.03, tint, xray, upside, style } = p;
  if (xray) return <VShark {...p} />;
  const g = GEO.shark;
  const life = useLife(w, speed, phase, 1, !p.noGlide);
  const open = p.teeth || (p.mouthOpen ?? 0) > 0;
  const filt = tint ? "sepia(0.75) saturate(1.6) hue-rotate(-12deg) brightness(0.95)" : undefined;
  return (
    <div style={{ position: "relative", width: w, height: (w * g.vbH) / g.vbW, transform: `${upside ? "scaleY(-1) " : ""}${life}`, ...style }}>
      <Warp src={staticFile(`gen/${open ? "shark_open" : "shark"}.png`)} g={g} w={w} speed={speed} phase={phase} amp={amp} filter={filt} />
      {(p.cut || p.crown || p.scared) && <div style={{ position: "absolute", inset: 0 }}><VShark {...p} upside={false} style={undefined} bodyless /></div>}
    </div>
  );
};

export const Orca: React.FC<Common & React.ComponentProps<typeof VOrca>> = (p) => {
  const { w = 400, speed = 1, phase = 0, amp = 0.032, fin = "tall", mouthOpen = 0, style } = p;
  const g = GEO.orca;
  const life = useLife(w, speed, phase, 1, !p.noGlide);
  const kind = mouthOpen > 0 ? (fin === "starboard" || fin === "port" ? "orca_open_starboard" : "orca_open_female") : `orca_${fin}`;
  return (
    <div style={{ position: "relative", width: w, height: (w * g.vbH) / g.vbW, transform: life, ...style }}>
      <Warp src={staticFile(`gen/${kind}.png`)} g={g} w={w} speed={speed} phase={phase} amp={amp} />
      {(p.mask || p.tie) && <div style={{ position: "absolute", inset: 0 }}><VOrca {...p} style={undefined} bodyless /></div>}
    </div>
  );
};

export const Seal: React.FC<Common & React.ComponentProps<typeof VSeal>> = (p) => {
  const { w = 160, speed = 1, phase = 0, style } = p;
  const g = GEO.seal;
  const life = useLife(w * 0.5, speed, phase, 1.4);
  return (
    <div style={{ position: "relative", width: w, height: (w * g.vbH) / g.vbW, transform: life, ...style }}>
      <Warp src={staticFile("gen/seal.png")} g={g} w={w} speed={speed} phase={phase} amp={0.04} />
    </div>
  );
};
