import React from "react";
import { useCurrentFrame } from "remotion";
import { P, blink, osc, talk } from "./lib";

export type Mood = "happy" | "sad" | "scared" | "angry" | "sleep" | "smug" | "shock";
export type Acc = "none" | "crown" | "hat" | "helmet" | "mitre" | "doctor" | "headband" | "bonnet";

export type BeanProps = {
  x: number;
  y: number; // feet position
  s?: number;
  age?: "baby" | "kid" | "adult" | "old";
  mood?: Mood;
  hood?: string;
  acc?: Acc;
  talking?: boolean;
  facing?: 1 | -1;
  walk?: boolean; // bounce while walking
  seed?: number;
  prop?: "none" | "sickle" | "stick" | "pitchfork" | "scroll" | "torch" | "spear" | "coinbag";
  hourglass?: boolean;
  opacity?: number;
  lookX?: number; // pupils offset -1..1
};

/** Animated bean character (the channel mascot style). Feet at (x,y). Height ≈ 300*s px for adults. */
export const Bean: React.FC<BeanProps> = ({
  x, y, s = 1, age = "adult", mood = "happy", hood = P.hood, acc = "none", talking = false,
  facing = 1, walk = false, seed = 0, prop = "none", hourglass = false, opacity = 1, lookX = 0,
}) => {
  const f = useCurrentFrame();
  const sc = age === "baby" ? 0.55 : age === "kid" ? 0.75 : 1;
  const k = s * sc * 1.55;
  const breathe = osc(f, 60, 0.015, seed * 11);
  const bounce = walk ? Math.abs(osc(f, 14, 1, seed)) * 14 : 0;
  const tilt = walk ? osc(f, 28, 4, seed) : osc(f, 90, 1.2, seed * 5);
  const eo = mood === "sleep" ? 0 : blink(f, 90 + (seed % 5) * 9, seed);
  const mo = talk(f, talking, seed * 13);
  const ink = P.ink;
  const px = lookX * 3;

  let eyes: React.ReactNode;
  if (mood === "sleep") {
    eyes = <path d="M66 93 Q72 98 78 93 M92 93 Q98 98 104 93" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />;
  } else if (mood === "scared" || mood === "shock") {
    eyes = (<>
      <ellipse cx={72} cy={92} rx={9} ry={9 * Math.max(eo, 0.15)} fill="#fff" stroke={ink} strokeWidth={4} />
      <ellipse cx={98} cy={92} rx={9} ry={9 * Math.max(eo, 0.15)} fill="#fff" stroke={ink} strokeWidth={4} />
      <circle cx={72 + px} cy={93} r={3.5 * eo} fill={ink} /><circle cx={98 + px} cy={93} r={3.5 * eo} fill={ink} />
    </>);
  } else {
    eyes = (<>
      <ellipse cx={72 + px} cy={93} rx={5} ry={7 * Math.max(eo, 0.12)} fill={ink} />
      <ellipse cx={98 + px} cy={93} rx={5} ry={7 * Math.max(eo, 0.12)} fill={ink} />
      {eo > 0.6 && (<><circle cx={70 + px} cy={90} r={1.8} fill="#fff" /><circle cx={96 + px} cy={90} r={1.8} fill="#fff" /></>)}
    </>);
  }
  const brows =
    mood === "angry" ? <path d="M60 80 L80 88 M110 80 L90 88" stroke={ink} strokeWidth={5} strokeLinecap="round" />
    : mood === "sad" ? <path d="M62 86 L80 81 M108 86 L90 81" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    : mood === "smug" ? <path d="M60 82 Q70 78 80 84 M90 80 Q100 76 110 80" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    : mood === "shock" ? <path d="M62 74 Q72 68 80 74 M90 74 Q98 68 108 74" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    : null;
  const mouthBase =
    mood === "sad" ? <path d="M77 116 Q85 109 93 116" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    : mood === "angry" ? <path d="M77 114 L93 114" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    : mood === "scared" || mood === "shock" ? <ellipse cx={85} cy={114} rx={6} ry={7} fill={ink} />
    : mood === "smug" ? <path d="M77 110 Q88 114 95 106" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    : <path d="M77 108 Q85 114 93 108" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />;
  const mouth = talking ? <ellipse cx={85} cy={112} rx={7 + mo * 2} ry={1.5 + mo * 8} fill="#5a1e14" stroke={ink} strokeWidth={3} /> : mouthBase;
  const old = age === "old" && (<path d="M58 80 Q72 70 82 80 M88 80 Q98 70 112 80" stroke="#eee" strokeWidth={7} fill="none" strokeLinecap="round" />);

  const accN =
    acc === "crown" ? <path d="M48 30 L56 -10 L72 14 L85 -18 L98 14 L114 -10 L122 30Z" fill="#e2b33c" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
    : acc === "hat" ? <g><ellipse cx={85} cy={30} rx={70} ry={14} fill="#3a2a3a" stroke={ink} strokeWidth={5} /><path d="M50 30 Q50 -20 85 -22 Q120 -20 120 30Z" fill="#3a2a3a" stroke={ink} strokeWidth={5} /><path d="M108 0 Q140 -30 150 -10" stroke={P.red} strokeWidth={8} fill="none" /></g>
    : acc === "helmet" ? <path d="M40 50 Q40 -6 85 -8 Q130 -6 130 50 Z" fill="#9aa0a6" stroke={ink} strokeWidth={5} />
    : acc === "mitre" ? <path d="M58 34 L66 -30 L85 -48 L104 -30 L112 34Z" fill="#f3e6c6" stroke={ink} strokeWidth={5} />
    : acc === "headband" ? <path d="M36 62 Q85 46 134 62" stroke={P.red} strokeWidth={10} fill="none" />
    : acc === "bonnet" ? <path d="M40 70 Q40 0 85 0 Q130 0 130 70" fill="#efe6d3" stroke={ink} strokeWidth={5} />
    : null;
  const doctorMask = acc === "doctor" && (<g>
    <path d="M30 70 Q30 0 85 0 Q140 0 140 70 Z" fill="#111" stroke={ink} strokeWidth={4} />
    <path d="M100 95 L190 130 L100 125 Z" fill="#1a1a1a" stroke="#000" strokeWidth={4} />
    <circle cx={92} cy={92} r={11} fill={P.red} stroke="#000" strokeWidth={3} />
    <ellipse cx={85} cy={-2} rx={68} ry={12} fill="#111" /><path d="M55 -2 Q55 -60 85 -60 Q115 -60 115 -2Z" fill="#111" />
  </g>);

  const propN =
    prop === "sickle" ? <g transform={`translate(122 128) rotate(${20 + osc(f, 20, 6, seed)})`}><rect x={0} y={0} width={7} height={60} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d="M3 0 C40 -10 50 30 30 45 C40 20 25 5 3 10Z" fill="#c9c9c9" stroke={ink} strokeWidth={3} /></g>
    : prop === "stick" ? <g transform={`translate(122 110) rotate(${25 + osc(f, 24, 8, seed)})`}><rect x={0} y={0} width={6} height={90} rx={3} fill="#6b4a2a" stroke={ink} strokeWidth={3} /></g>
    : prop === "pitchfork" ? <g transform={`translate(128 40) rotate(${8 + osc(f, 16, 5, seed)})`}><rect x={0} y={0} width={7} height={170} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d="M-18 0 V-40 M3 0 V-46 M24 0 V-40 M-18 0 H24" stroke="#888" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
    : prop === "scroll" ? <g transform="translate(110 120)"><rect x={0} y={0} width={46} height={64} fill="#f3e6c6" stroke={ink} strokeWidth={4} /><rect x={-5} y={-6} width={56} height={12} rx={6} fill="#d9c08c" stroke={ink} strokeWidth={3} /></g>
    : prop === "torch" ? <g transform="translate(128 60)"><rect x={0} y={0} width={8} height={110} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d={`M4 0 C-14 -20 -4 -40 ${4 + osc(f, 6, 4)} -62 C14 -40 24 -20 4 0Z`} fill={P.warm} stroke={ink} strokeWidth={3} /></g>
    : prop === "spear" ? <g transform="translate(132 -40)"><rect x={0} y={0} width={7} height={240} fill="#6b4a2a" stroke={ink} strokeWidth={3} /><path d="M-8 0 L3.5 -40 L15 0Z" fill="#aaa" stroke={ink} strokeWidth={3} /></g>
    : prop === "coinbag" ? <g transform="translate(112 140)"><path d="M0 50 C-8 10 8 -6 22 -6 C36 -6 52 10 44 50Z" fill="#8a5a33" stroke={ink} strokeWidth={4} /></g>
    : null;
  const hg = hourglass && (<g transform="translate(95 128) rotate(12)"><rect x={0} y={0} width={44} height={7} rx={2} fill={ink} /><rect x={0} y={55} width={44} height={7} rx={2} fill={ink} /><path d="M5 7 L39 7 L24 31 L39 55 L5 55 L20 31Z" fill="#fff8e6" stroke={ink} strokeWidth={4} /><path d="M11 12 L33 12 L22 27Z" fill={P.red} /><path d="M10 52 L34 52 L22 41Z" fill={P.red} /></g>);

  const body = age === "baby"
    ? <path d="M85 40 C45 40 35 80 38 115 C42 160 60 185 85 185 C110 185 128 160 132 115 C135 80 125 40 85 40Z" fill="#efe4cf" stroke={ink} strokeWidth={5} />
    : (<>
      <path d="M85 18 C40 18 28 70 30 105 C32 150 46 190 85 190 C124 190 138 150 140 105 C142 70 130 18 85 18Z" fill={hood} stroke={ink} strokeWidth={5} />
      {acc === "none" || acc === "headband" ? <path d="M85 18 C70 4 58 2 52 6 C62 10 70 16 74 24Z" fill={hood} stroke={ink} strokeWidth={5} strokeLinejoin="round" /> : null}
    </>);
  const feet = age !== "baby" && (<g>
    <ellipse cx={65} cy={190 - (walk ? Math.max(0, osc(f, 14, 6, seed)) : 0)} rx={16} ry={8} fill={P.ink} />
    <ellipse cx={105} cy={190 - (walk ? Math.max(0, -osc(f, 14, 6, seed)) : 0)} rx={16} ry={8} fill={P.ink} />
  </g>);
  const handY = 160 + (talking ? osc(f, 10, 6, seed) : osc(f, 60, 2, seed));

  return (
    <g opacity={opacity} transform={`translate(${x} ${y - bounce}) scale(${facing * k} ${k * (1 + breathe)}) rotate(${tilt}) translate(-85 -190)`}>
      {feet}
      {body}
      <ellipse cx={85} cy={age === "baby" ? 100 : 92} rx={38} ry={34} fill={P.skin} stroke={ink} strokeWidth={5} />
      <g transform={age === "baby" ? "translate(0 8)" : ""}>
        {eyes}{brows}{mouth}{old}
        <ellipse cx={62} cy={104} rx={6} ry={3.5} fill="#e8a08a" opacity={0.7} />
        <ellipse cx={108} cy={104} rx={6} ry={3.5} fill="#e8a08a" opacity={0.7} />
      </g>
      {accN}{doctorMask}
      {age !== "baby" && <ellipse cx={58} cy={handY} rx={12} ry={9} fill={P.skin} stroke={ink} strokeWidth={4} />}
      {hg}{propN}
    </g>
  );
};
