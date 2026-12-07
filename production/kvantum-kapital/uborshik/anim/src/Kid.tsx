import React from "react";
import { useCurrentFrame } from "remotion";
import { C, blink, osc, prog, lerp } from "./lib";

export type Mood = "neutral" | "happy" | "shock" | "smug" | "worried" | "sly" | "sad";
export type Gesture = "none" | "raise" | "wave" | "point" | "chin" | "hold" | "shrug";
export type Prop = "none" | "calc" | "note" | "cup" | "pizza" | "apple" | "mop" | "money";

type Props = {
  kind: "Z" | "F" | "G"; x: number; y: number; s?: number;
  mood?: Mood; gesture?: Gesture; prop?: Prop;
  mouth?: number; // 0..1 talking openness
  look?: number; // -1..1 pupils
  seed?: number;
};

const SW = 6; // outline width
const ink = C.ink;

/** angle (deg) of the screen-right arm for each gesture; negative = raise outward */
const ARM: Record<Gesture, number> = { none: -6, raise: -158, wave: -140, point: -95, chin: 155, hold: -22, shrug: -30 };

const Arm: React.FC<{ side: 1 | -1; angle: number; color: string; shade: string; prop?: Prop; f: number }> = ({ side, angle, color, shade, prop = "none", f }) => (
  <g transform={`translate(${side * 128} -548) rotate(${angle})`}>
    <rect x={-32} y={-6} width={64} height={238} rx={32} fill={color} stroke={ink} strokeWidth={SW} />
    <path d="M-26 196 L26 196" stroke={shade} strokeWidth={10} strokeLinecap="round" />
    <circle cx={0} cy={250} r={31} fill={C.skin} stroke={ink} strokeWidth={SW} />
    {prop !== "none" && (
      <g transform={`translate(0 250) rotate(${-angle})`}>
        {prop === "calc" && (<g transform="translate(-60 -150)">
          <rect x={0} y={0} width={120} height={160} rx={16} fill="#5b6275" stroke={ink} strokeWidth={SW} />
          <rect x={14} y={14} width={92} height={36} rx={6} fill="#cfe9d5" stroke={ink} strokeWidth={4} />
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={16 + c * 31} y={62 + r * 30} width={24} height={22} rx={5} fill="#e8eaf0" stroke={ink} strokeWidth={3} />))}
        </g>)}
        {prop === "cup" && (<g transform="translate(-45 -110)">
          <path d="M0 20 L90 20 L80 110 L10 110 Z" fill="#fff" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
          <rect x={-6} y={6} width={102} height={18} rx={8} fill="#7b4a2b" stroke={ink} strokeWidth={5} />
          <path d={`M30 0 Q${22 + osc(f, 30, 6)} -25 34 -50 M58 0 Q${50 + osc(f, 30, 6, 10)} -25 62 -50`} stroke="#b9a89a" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>)}
        {prop === "pizza" && (<g transform="translate(-50 -60) rotate(-20) scale(1.7)">
          <path d="M0 0 L120 -40 Q130 -10 118 20 Z" fill="#f6c453" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M120 -40 Q132 -10 118 20" fill="none" stroke="#c98a3a" strokeWidth={14} strokeLinecap="round" />
          <circle cx={60} cy={-8} r={10} fill="#e5483b" /><circle cx={88} cy={-18} r={9} fill="#e5483b" /><circle cx={92} cy={6} r={8} fill="#e5483b" />
        </g>)}
        {prop === "apple" && (<g transform="translate(-30 -95)">
          <path d="M40 18 C10 0 -8 30 4 62 C14 90 34 96 46 86 C58 96 78 90 88 62 C100 30 82 0 52 18 Z" fill="#e5483b" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M46 18 Q44 4 50 -6" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M52 2 Q70 -12 80 2 Q66 12 52 2 Z" fill="#5fb36b" stroke={ink} strokeWidth={4} />
          <ellipse cx={24} cy={34} rx={8} ry={14} fill="#fff" opacity={0.45} />
        </g>)}
        {prop === "mop" && (<g transform={`rotate(${-12 + osc(f, 22, 6)})`}>
          <rect x={-9} y={-330} width={18} height={420} rx={9} fill="#c98d4e" stroke={ink} strokeWidth={5} />
          <rect x={-46} y={-356} width={92} height={34} rx={10} fill="#4aa3df" stroke={ink} strokeWidth={5} />
          {[-38, -22, -6, 10, 26].map((dx, k) => <path key={k} d={`M${dx + 6} -330 Q${dx + osc(f, 18, 6, k * 5)} -280 ${dx + 4} -250`} stroke="#f2f2f2" strokeWidth={14} strokeLinecap="round" fill="none" />)}
        </g>)}
        {prop === "money" && (<g transform="translate(-60 -120) rotate(-10)">
          {[0, 1, 2].map((k) => <g key={k} transform={`translate(${k * 8} ${-k * 22})`}>
            <rect x={0} y={0} width={130} height={62} rx={8} fill="#8fd18a" stroke={ink} strokeWidth={5} />
            <circle cx={65} cy={31} r={16} fill="none" stroke="#2f7a3a" strokeWidth={4} />
            <text x={65} y={41} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill="#2f7a3a">$</text>
          </g>)}
        </g>)}
        {prop === "note" && (<g transform="translate(-20 -150) rotate(-8)">
          <rect x={0} y={0} width={240} height={110} rx={10} fill="#cfe3c8" stroke={ink} strokeWidth={SW} />
          <rect x={12} y={12} width={216} height={86} rx={6} fill="none" stroke="#6d9a63" strokeWidth={4} />
          <text x={120} y={66} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill="#2f5a2a">100 трлн Z$</text>
        </g>)}
      </g>
    )}
  </g>
);

export const Kid: React.FC<Props> = ({ kind, x, y, s = 1, mood = "neutral", gesture = "none", prop = "none", mouth = 0, look = 0, seed = 0 }) => {
  const f = useCurrentFrame();
  const isZ = kind === "Z", isG = kind === "G";
  const hood = isZ ? C.green : isG ? "#ff6b6b" : C.purple, hoodSh = isZ ? C.greenSh : isG ? "#e04f55" : C.purpleSh;
  const legs = isZ ? C.jeans : isG ? "#4a5c8f" : C.black;
  const shoe = isZ || isG ? "#fff" : C.black;
  const br = osc(f, 70, 4, seed * 13);
  const sway = osc(f, 120, 0.8, seed * 29);
  const eo = blink(f, 96 + seed * 17, seed);

  // gesture arm angle eases in at the start of the line (sequence-local frame)
  const t = prog(f, 0, 9);
  let ang = lerp(ARM.none, ARM[gesture], t);
  if (gesture === "wave") ang += osc(f, 16, 14);
  if (gesture === "raise") ang += osc(f, 40, 4);
  const armProp = prop !== "none" ? prop : "none";
  const leftAng = gesture === "shrug" ? 24 * t + 6 : 6;

  // eyes
  const pupil = look * 12;
  const eyeR = mood === "shock" ? 44 : 39;
  const lid = mood === "sly" || mood === "smug" ? 0.82 : 1; // хитрый — чуть уже, без века
  const ey = -738;
  const eye = (ex: number) => (
    <g key={ex}>
      <ellipse cx={ex} cy={ey} rx={eyeR} ry={eyeR * Math.max(eo * lid, 0.1)} fill="#fff" stroke={ink} strokeWidth={SW} />
      {eo * lid > 0.25 && <circle cx={ex + pupil} cy={ey + 2} r={mood === "shock" ? 13 : 17} fill={ink} />}
      {eo * lid > 0.25 && <circle cx={ex + pupil + 6} cy={ey - 6} r={5} fill="#fff" />}
      {isG && eo * lid > 0.3 && <path d={ex < 0 ? `M${ex - eyeR + 4} ${ey - eyeR * lid * 0.7} l-16 -12 M${ex - eyeR + 16} ${ey - eyeR * lid * 0.92} l-10 -16` : `M${ex + eyeR - 4} ${ey - eyeR * lid * 0.7} l16 -12 M${ex + eyeR - 16} ${ey - eyeR * lid * 0.92} l10 -16`} stroke={ink} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
  const brows = mood === "shock" ? "M-90 -808 Q-55 -832 -22 -812 M22 -812 Q55 -832 90 -808"
    : mood === "worried" || mood === "sad" ? "M-88 -790 Q-55 -808 -24 -800 M24 -800 Q55 -808 88 -790"
    : mood === "smug" ? "M-88 -792 Q-55 -800 -24 -792 M24 -806 Q55 -826 90 -812"
    : mood === "sly" ? "M-88 -786 Q-55 -796 -24 -790 M24 -790 Q55 -796 88 -786"
    : "M-86 -796 Q-55 -810 -26 -800 M26 -800 Q55 -810 86 -796";
  const m = Math.min(1, mouth);
  let mouthN: React.ReactNode;
  if (m > 0.06) {
    const w = 30 + m * 10, h = 8 + m * 34;
    mouthN = (<g>
      <ellipse cx={0} cy={-648} rx={w} ry={h} fill="#7a2230" stroke={ink} strokeWidth={SW} />
      {h > 18 && <ellipse cx={0} cy={-648 + h * 0.5} rx={w * 0.55} ry={h * 0.32} fill="#e8707a" />}
    </g>);
  } else if (mood === "shock") {
    mouthN = <ellipse cx={0} cy={-645} rx={20} ry={26} fill="#7a2230" stroke={ink} strokeWidth={SW} />;
  } else if (mood === "happy") {
    mouthN = <path d="M-42 -664 Q0 -664 42 -664 Q38 -620 0 -618 Q-38 -620 -42 -664Z" fill="#7a2230" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />;
  } else if (mood === "smug" || mood === "sly") {
    mouthN = <path d="M-36 -652 Q5 -640 40 -668" fill="none" stroke={ink} strokeWidth={SW} strokeLinecap="round" />;
  } else if (mood === "worried") {
    mouthN = <path d="M-34 -646 Q-17 -660 0 -648 Q17 -636 34 -650" fill="none" stroke={ink} strokeWidth={SW} strokeLinecap="round" />;
  } else if (mood === "sad") {
    mouthN = <path d="M-32 -638 Q0 -666 32 -638" fill="none" stroke={ink} strokeWidth={SW} strokeLinecap="round" />;
  } else {
    mouthN = <path d="M-38 -662 Q0 -630 38 -662" fill="none" stroke={ink} strokeWidth={SW} strokeLinecap="round" />;
  }
  const sweat = (mood === "worried" || mood === "sad") && (
    <path transform={`translate(150 ${-800 + (f % 40) * 0.8})`} d="M0 0 C-14 22 -14 36 0 38 C14 36 14 22 0 0Z" fill="#7cc4f2" stroke={ink} strokeWidth={4} />
  );

  const hairZ = (<g>
    <path d="M-150 -760 L-166 -846 L-122 -840 L-118 -916 L-72 -874 L-40 -938 L-2 -886 L40 -940 L64 -878 L116 -916 L118 -842 L168 -848 L150 -760 Q140 -815 100 -818 Q0 -846 -100 -818 Q-140 -815 -150 -760Z" fill={C.hairZ} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
  </g>);
  const hairF = (<g>
    <path d="M-152 -742 Q-160 -900 0 -904 Q160 -900 152 -742 Q140 -792 108 -806 Q0 -826 -108 -806 Q-140 -792 -152 -742Z" fill={C.hairF} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-60 -880 Q0 -892 60 -880" stroke="#5a5870" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>);

  const C_HG = "#3a2a3f";
  const hairGBack = (<g>
    <path d={`M-160 -740 Q-170 -560 -120 -470 L120 -470 Q170 -560 160 -740 Z`} fill={C_HG} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d={`M150 -820 Q${250 + osc(f, 60, 10)} -800 ${235 + osc(f, 60, 14)} -620 Q${215 + osc(f, 60, 8)} -560 190 -600 Q205 -700 140 -770 Z`} fill={C_HG} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
  </g>);
  const hairG = (<g>
    <path d="M-158 -720 Q-170 -905 0 -910 Q170 -905 158 -720 Q150 -780 120 -800 Q60 -770 10 -812 Q-40 -770 -100 -800 Q-140 -780 -158 -720Z" fill={C_HG} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-50 -884 Q10 -896 70 -880" stroke="#6b5470" strokeWidth={9} fill="none" strokeLinecap="round" />
    <circle cx={150} cy={-812} r={18} fill="#ffd23f" stroke={ink} strokeWidth={5} />
  </g>);

  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      <ellipse cx={0} cy={6} rx={170} ry={22} fill="#000" opacity={0.08} />
      {isG && <g transform={`translate(0 ${br})`}>{hairGBack}</g>}
      {/* legs + shoes */}
      <rect x={-78} y={-262} width={74} height={232} fill={legs} stroke={ink} strokeWidth={SW} />
      <rect x={4} y={-262} width={74} height={232} fill={legs} stroke={ink} strokeWidth={SW} />
      <path d="M-104 0 Q-110 -44 -60 -46 L-6 -46 Q4 -46 4 -20 L4 0Z" fill={shoe} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M104 0 Q110 -44 60 -46 L6 -46 Q-4 -46 -4 -20 L-4 0Z" fill={shoe} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <g transform={`translate(0 ${br * 0.5})`}>
        {/* torso */}
        <path d="M-150 -500 Q-150 -585 -60 -588 L60 -588 Q150 -585 150 -500 L146 -268 Q146 -250 128 -250 L-128 -250 Q-146 -250 -146 -268Z" fill={hood} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-144 -290 L144 -290" stroke={hoodSh} strokeWidth={8} />
        <path d="M-88 -418 L88 -418 L100 -300 L-100 -300Z" fill={hoodSh} stroke={ink} strokeWidth={4} strokeLinejoin="round" opacity={0.9} />
        <path d="M-62 -588 Q0 -548 62 -588" fill="#fff" stroke={ink} strokeWidth={SW} />
        <path d="M-24 -566 L-24 -496 M24 -566 L24 -496" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        <Arm side={-1} angle={leftAng} color={hood} shade={hoodSh} f={f} />
        <Arm side={1} angle={ang} color={hood} shade={hoodSh} prop={armProp} f={f} />
      </g>
      {/* head */}
      <g transform={`translate(0 ${br})`}>
        <circle cx={-150} cy={-716} r={26} fill={C.skin} stroke={ink} strokeWidth={SW} />
        <circle cx={150} cy={-716} r={26} fill={C.skin} stroke={ink} strokeWidth={SW} />
        <ellipse cx={0} cy={-722} rx={150} ry={142} fill={C.skin} stroke={ink} strokeWidth={SW} />
        {isZ ? hairZ : isG ? hairG : hairF}
        <ellipse cx={-96} cy={-676} rx={26} ry={15} fill={C.blush} opacity={0.75} />
        <ellipse cx={96} cy={-676} rx={26} ry={15} fill={C.blush} opacity={0.75} />
        {eye(-56)}{eye(56)}
        <path d={brows} fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" />
        <path d="M-4 -706 Q6 -700 2 -690" fill="none" stroke={C.skinSh} strokeWidth={5} strokeLinecap="round" />
        {mouthN}
        {sweat}
      </g>
    </g>
  );
};
