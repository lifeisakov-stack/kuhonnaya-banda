import React from "react";
import { useCurrentFrame } from "remotion";
import { P, W, H, osc, rnd, lin } from "./lib";
import { Bean } from "./Bean";

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gNight" cx="55%" cy="60%" r="75%"><stop offset="0" stopColor="#4a3420" /><stop offset=".6" stopColor={P.night2} /><stop offset="1" stopColor={P.night} /></radialGradient>
    <radialGradient id="gWarm" cx="50%" cy="60%" r="75%"><stop offset="0" stopColor="#6b4320" /><stop offset=".55" stopColor="#3a2416" /><stop offset="1" stopColor="#140d08" /></radialGradient>
    <radialGradient id="gParch" cx="45%" cy="40%" r="80%"><stop offset="0" stopColor="#f6ead0" /><stop offset=".6" stopColor={P.parch} /><stop offset="1" stopColor={P.parch2} /></radialGradient>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9c2c6" /><stop offset="1" stopColor="#efe0bd" /></linearGradient>
    <linearGradient id="gSkyGrey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d5355" /><stop offset="1" stopColor="#a59a83" /></linearGradient>
    <linearGradient id="gDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2b4a" /><stop offset=".6" stopColor="#c46a3a" /><stop offset="1" stopColor="#f2b05a" /></linearGradient>
    <radialGradient id="gFire" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffd27a" stopOpacity=".95" /><stop offset="1" stopColor="#f2a541" stopOpacity="0" /></radialGradient>
    <radialGradient id="gVig" cx="50%" cy="50%" r="70%"><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={2} stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .08 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <clipPath id="gbclip"><path d={GB} /></clipPath>
  </defs>
);

export const Bg: React.FC<{ v: "sky" | "grey" | "night" | "warm" | "parch" | "dusk" | "black" }> = ({ v }) => {
  const fill = { sky: "url(#gSky)", grey: "url(#gSkyGrey)", night: "url(#gNight)", warm: "url(#gWarm)", parch: "url(#gParch)", dusk: "url(#gDusk)", black: "#0b0907" }[v];
  return <rect width={W} height={H} fill={fill} />;
};

export const Clouds: React.FC<{ n?: number; dark?: boolean; speed?: number }> = ({ n = 5, dark = false, speed = 1 }) => {
  const f = useCurrentFrame();
  return (<g opacity={dark ? 0.55 : 0.85}>{Array.from({ length: n }, (_, i) => {
    const x = ((rnd(i) * W + f * speed * (0.4 + rnd(i + 3) * 0.6)) % (W + 400)) - 200;
    const y = 80 + rnd(i + 9) * 260; const s = 0.7 + rnd(i + 5) * 0.8;
    return <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill={dark ? "#6b6f70" : "#fbf4e2"} stroke={P.ink} strokeWidth={3}>
      <path d="M-90 30 Q-100 -10 -55 -12 Q-40 -50 0 -40 Q35 -60 55 -20 Q100 -20 95 30Z" /></g>;
  })}</g>);
};

export const Ground: React.FC<{ col?: string; y?: number }> = ({ col = P.grass, y = 700 }) => (
  <path d={`M0 ${y} Q480 ${y - 40} 960 ${y - 5} T1920 ${y - 15} V1080 H0Z`} fill={col} stroke={P.ink} strokeWidth={6} />
);
export const Hills: React.FC<{ col?: string }> = ({ col = "#98a065" }) => (
  <path d="M0 640 Q300 520 620 610 Q900 500 1240 600 Q1560 520 1920 590 V760 H0Z" fill={col} stroke={P.ink} strokeWidth={5} opacity={0.9} />
);

export const Smoke: React.FC<{ x: number; y: number; dark?: boolean }> = ({ x, y, dark }) => {
  const f = useCurrentFrame();
  return (<g>{[0, 1, 2, 3].map((i) => {
    const t = ((f + i * 18) % 72) / 72;
    return <circle key={i} cx={x + osc(f + i * 18, 40, 14) + t * 30} cy={y - t * 160} r={12 + t * 28} fill={dark ? "#3a3a3a" : "#e9e2d2"} opacity={(1 - t) * 0.7} />;
  })}</g>);
};

export const Hut: React.FC<{ x: number; y: number; s?: number; cross?: number; smoke?: boolean }> = ({ x, y, s = 1, cross = 0, smoke = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {smoke && <Smoke x={40} y={-170} />}
    <rect x={30} y={-200} width={22} height={50} fill="#7a6a5a" stroke={P.ink} strokeWidth={5} />
    <rect x={-90} y={-105} width={180} height={105} fill="#b08a5a" stroke={P.ink} strokeWidth={6} />
    <path d="M-120 -98 L0 -195 L120 -98Z" fill="#c9a85a" stroke={P.ink} strokeWidth={6} />
    <rect x={-26} y={-68} width={52} height={68} fill="#5a3a22" stroke={P.ink} strokeWidth={5} />
    {cross > 0 && <path d="M-18 -60 L18 -10 M18 -60 L-18 -10" stroke={P.red} strokeWidth={9} strokeLinecap="round" strokeDasharray="70" strokeDashoffset={70 * (1 - cross)} />}
  </g>
);
export const Church: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-150} width={140} height={150} fill="#bdb3a0" stroke={P.ink} strokeWidth={6} />
    <rect x={-35} y={-280} width={70} height={130} fill="#bdb3a0" stroke={P.ink} strokeWidth={6} />
    <path d="M-45 -280 L0 -350 L45 -280Z" fill="#8a7a66" stroke={P.ink} strokeWidth={6} />
    <path d="M0 -380 V-345 M-12 -366 H12" stroke={P.ink} strokeWidth={6} />
    <path d="M-20 0 V-50 Q0 -70 20 -50 V0" fill="#4a3020" stroke={P.ink} strokeWidth={5} />
  </g>
);
export const Manor: React.FC<{ x: number; y: number; s?: number; hl?: boolean }> = ({ x, y, s = 1, hl }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-220} width={380} height={220} fill={hl ? "#e8b0a0" : "#c9b8a0"} stroke={hl ? P.red : P.ink} strokeWidth={hl ? 10 : 6} />
    <path d="M-215 -214 L0 -330 L215 -214Z" fill="#7a5a40" stroke={P.ink} strokeWidth={6} />
    <rect x={-36} y={-100} width={72} height={100} fill="#4a3020" stroke={P.ink} strokeWidth={5} />
    {[-130, -75, 75, 130].map((a) => <rect key={a} x={a - 20} y={-180} width={40} height={50} fill="#2b3a4a" stroke={P.ink} strokeWidth={4} />)}
    <path d="M-60 -330 V-380 H-30 V-310" fill="#7a5a40" stroke={P.ink} strokeWidth={5} />
  </g>
);
export const Windmill: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-50 0 L-36 -180 L36 -180 L50 0Z" fill="#bdb3a0" stroke={P.ink} strokeWidth={6} />
    <g transform={`translate(0 -180) rotate(${f * 1.5})`}>{[0, 90, 180, 270].map((a) => <rect key={a} x={-13} y={-140} width={26} height={130} fill="#e3cfa0" stroke={P.ink} strokeWidth={5} transform={`rotate(${a})`} />)}<circle r={14} fill={P.ink} /></g>
  </g>);
};
export const Wheat: React.FC<{ y?: number; col?: string; n?: number; dead?: boolean }> = ({ y = 760, col = "#d6b45e", n = 46, dead }) => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: n }, (_, i) => {
    const x = (i / n) * W + rnd(i) * 30; const yy = y + rnd(i + 2) * 280; const sw = osc(f, 50, 6, i * 7);
    return <g key={i} transform={`translate(${x} ${yy}) rotate(${sw})`}><path d="M0 0 V-90" stroke={dead ? "#5a6a3a" : "#9a7a3a"} strokeWidth={5} /><ellipse cx={0} cy={-100} rx={9} ry={24} fill={dead ? "#6a7a4a" : col} stroke={P.ink} strokeWidth={3} /></g>;
  })}</g>);
};
export const Rain: React.FC<{ n?: number; op?: number }> = ({ n = 120, op = 0.5 }) => {
  const f = useCurrentFrame();
  return (<g stroke="#cfd8dc" strokeWidth={3} opacity={op}>{Array.from({ length: n }, (_, i) => {
    const x = (rnd(i) * W + f * 4) % W; const y = (rnd(i + 50) * H + f * 38) % H;
    return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} />;
  })}</g>);
};
export const Embers: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: 14 }, (_, i) => {
    const t = ((f + i * 11) % 80) / 80;
    return <circle key={i} cx={x + (rnd(i) - 0.5) * 120 + osc(f + i * 9, 30, 20)} cy={y - t * 320} r={4 * (1 - t) + 1} fill="#ffcf6a" opacity={1 - t} />;
  })}</g>);
};
export const Fire: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 1 }) => {
  const f = useCurrentFrame();
  const fl = 1 + osc(f, 7, 0.06) + osc(f, 3.3, 0.04);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={380 * fl} fill="url(#gFire)" opacity={0.75 * glow} />
    <path d="M-110 60 L110 60 L95 82 L-95 82Z" fill="#3a2a1c" />
    <path d="M-80 70 L80 50 M-80 50 L80 70" stroke="#5a3a22" strokeWidth={16} strokeLinecap="round" />
    <g transform={`scale(1 ${fl})`}>
      <path d={`M-62 60 C-92 0 -32 -46 -16 ${-120 + osc(f, 5, 10)} C14 -60 46 -76 38 ${-142 + osc(f, 4, 12)} C92 -76 106 0 70 60Z`} fill={P.warm} stroke={P.ink} strokeWidth={6} />
      <path d={`M-24 60 C-38 16 0 -16 8 ${-62 + osc(f, 3, 8)} C30 -16 46 0 24 60Z`} fill="#ffd27a" />
    </g>
    <Embers x={0} y={-40} />
  </g>);
};
export const Cradle: React.FC<{ x: number; y: number; s?: number; baby?: boolean; mood?: "sleep" | "scared" | "happy" }> = ({ x, y, s = 1, baby = true, mood = "sleep" }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${osc(f, 70, 3)})`}>
    {baby && <Bean x={0} y={-30} s={1.05} age="baby" mood={mood} />}
    <path d="M-180 -90 Q0 60 180 -90" fill="#8a5a33" stroke={P.ink} strokeWidth={9} />
    <path d="M-195 -90 H195" stroke={P.ink} strokeWidth={11} strokeLinecap="round" />
  </g>);
};
export const HutInterior: React.FC<{ doctor?: number; fire?: number; win?: "night" | "day" | "dawn"; children?: React.ReactNode; fireX?: number }> = ({ doctor = 0, fire = 1, win = "night", children, fireX = 760 }) => {
  const f = useCurrentFrame();
  return (<g>
    <rect width={W} height={H} fill={win === "day" ? "#5a4030" : "#24180f"} />
    <path d="M0 160 L960 40 L1920 160" fill="none" stroke="#120c07" strokeWidth={26} />
    <rect x={0} y={840} width={W} height={240} fill="#1a110a" />
    <rect x={200} y={360} width={210} height={480} fill="#3e2818" stroke={P.ink} strokeWidth={8} />
    <rect x={1240} y={240} width={290} height={230} fill={win === "day" ? "#c7d3cf" : win === "dawn" ? "#e9a86a" : "#16202d"} stroke={P.ink} strokeWidth={14} />
    {win === "night" && <circle cx={1450} cy={300} r={26} fill="#f6efd4" opacity={0.85} />}
    <path d="M1385 240 V470 M1240 355 H1530" stroke={P.ink} strokeWidth={11} />
    {doctor > 0 && <g opacity={doctor} transform={`translate(${1385 - (1 - doctor) * 80} 470)`}><Bean x={0} y={0} s={0.8} acc="doctor" hood="#111" mood="angry" /></g>}
    <Fire x={fireX} y={800} s={1.05} glow={fire} />
    <rect width={W} height={H} fill="#000" opacity={0.12 + osc(f, 9, 0.03)} />
    {children}
  </g>);
};

export const GB = "M900 105 L945 112 L975 150 L960 195 L1005 225 L982 262 L937 277 L960 322 L997 337 L1035 390 L1050 450 L1072 495 L1102 547 L1140 592 L1162 645 L1200 675 L1245 705 L1260 750 L1230 787 L1185 810 L1140 822 L1095 832 L1050 840 L990 852 L930 862 L885 877 L832 897 L780 918 L735 930 L705 918 L750 892 L795 870 L832 847 L847 817 L817 802 L780 795 L757 772 L780 750 L817 742 L840 720 L817 697 L795 675 L817 645 L855 630 L877 600 L862 570 L840 540 L862 510 L885 480 L862 450 L840 420 L817 382 L840 352 L862 322 L840 292 L817 262 L840 225 L862 187 L870 142Z";
export const GBMap: React.FC<{ stain?: number; second?: boolean; march?: number }> = ({ stain = 0, second, march = 0 }) => {
  const f = useCurrentFrame();
  return (<g>
    <path d="M0 0 H1920 V1080 H0Z" fill="#9fb6bd" opacity={0.35} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${(i * 230 + f * 0.6) % 2100 - 100} ${150 + i * 90} q30 -12 60 0 t60 0`} stroke="#6f8f99" strokeWidth={4} fill="none" opacity={0.6} />)}
    <path d={GB} fill="#e3cfa0" stroke={P.ink} strokeWidth={8} strokeLinejoin="round" />
    {stain > 0 && <g clipPath="url(#gbclip)"><ellipse cx={second ? 1000 : 900} cy={960} rx={180 + stain * 420} ry={90 + stain * 520} fill={P.red} opacity={0.72} />
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={760 + rnd(i) * 520} cy={940 - rnd(i + 4) * stain * 520} r={8 + rnd(i + 8) * 10} fill="#7a1410" opacity={stain * 0.8} />)}</g>}
    <circle cx={1155} cy={780} r={13} fill={P.ink} />
    <text x={1180} y={772} fontSize={30} fill={P.ink} style={{ fontFamily: "system-ui", fontWeight: 900, letterSpacing: 3 }}>LONDON</text>
    {march > 0 && Array.from({ length: 9 }, (_, i) => {
      const t = Math.min(1, march * 1.2 - i * 0.05);
      const x = 1300 - t * 140 + (i % 3) * 18; const y = 650 + t * 120 + Math.floor(i / 3) * 18;
      return <g key={i} transform={`translate(${x} ${y}) scale(2)`}><circle r={9} fill={P.parch} stroke={P.ink} strokeWidth={3} /><path d="M10 -4 L10 -34" stroke={P.ink} strokeWidth={3} /></g>;
    })}
  </g>);
};

export const Scroll: React.FC<{ x: number; y: number; w: number; h: number; title: string; sub?: string; open?: number; seal?: boolean; cross?: number; burn?: number }> = ({ x, y, w, h, title, sub, open = 1, seal = true, cross = 0, burn = 0 }) => {
  const hh = h * open;
  return (<g transform={`translate(${x} ${y})`}>
    <clipPath id={`sc${title.length}${w}`}><rect x={-w / 2} y={-hh / 2} width={w} height={hh} /></clipPath>
    <g clipPath={`url(#sc${title.length}${w})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f3e6c6" stroke={P.ink} strokeWidth={8} />
      <text x={0} y={-h / 2 + 130} fontSize={70} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, Georgia, serif", fontWeight: 900 }}>{title}</text>
      {sub && <text x={0} y={-h / 2 + 200} fontSize={38} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Fraunces, Georgia, serif", fontStyle: "italic", fontWeight: 700 }}>{sub}</text>}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-w / 2 + 80} ${-h / 2 + 270 + i * 46} H${w / 2 - 80 - (i % 2) * 110}`} stroke={P.ink} strokeWidth={4} opacity={0.3} />)}
      {seal && <g><circle cx={w / 2 - 100} cy={h / 2 - 100} r={54} fill={P.red} stroke="#7a1410" strokeWidth={6} /><circle cx={w / 2 - 100} cy={h / 2 - 100} r={30} fill="none" stroke="#7a1410" strokeWidth={5} /></g>}
      {cross > 0 && <path d={`M${-w / 2 + 60} ${-h / 2 + 60} L${w / 2 - 60} ${h / 2 - 60} M${w / 2 - 60} ${-h / 2 + 60} L${-w / 2 + 60} ${h / 2 - 60}`} stroke={P.red} strokeWidth={26} strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - cross)} />}
      {burn > 0 && <g><rect x={-w / 2} y={h / 2 - burn * h} width={w} height={burn * h} fill="#140d08" /><path d={`M${-w / 2} ${h / 2 - burn * h} Q0 ${h / 2 - burn * h - 40} ${w / 2} ${h / 2 - burn * h}`} stroke={P.warm} strokeWidth={18} fill="none" /></g>}
    </g>
    <rect x={-w / 2 - 30} y={-hh / 2 - 22} width={w + 60} height={44} rx={22} fill="#d9c08c" stroke={P.ink} strokeWidth={8} />
    <rect x={-w / 2 - 30} y={hh / 2 - 22} width={w + 60} height={44} rx={22} fill="#d9c08c" stroke={P.ink} strokeWidth={8} />
  </g>);
};

export const Coin: React.FC<{ x: number; y: number; r?: number; spin?: number }> = ({ x, y, r = 34, spin = 0 }) => {
  const f = useCurrentFrame();
  const sx = Math.abs(Math.cos((f + spin) / 6));
  return (<g transform={`translate(${x} ${y}) scale(${0.25 + sx * 0.75} 1)`}><circle r={r} fill="#e2b33c" stroke={P.ink} strokeWidth={5} /><circle r={r * 0.6} fill="none" stroke="#a87a1a" strokeWidth={4} /></g>);
};
export const CoinArc: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; n?: number }> = ({ from, to, start, dur = 24, n = 5 }) => {
  const f = useCurrentFrame();
  return (<g>{Array.from({ length: n }, (_, i) => {
    const t = lin(f, start + i * 5, start + i * 5 + dur);
    if (t <= 0 || t >= 1) return null;
    const x = from[0] + (to[0] - from[0]) * t; const y = from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * 220;
    return <Coin key={i} x={x} y={y} r={26} spin={i * 9} />;
  })}</g>);
};

export const Ship: React.FC<{ x: number; rats?: number }> = ({ x, rats = 0 }) => {
  const f = useCurrentFrame();
  const bob = osc(f, 40, 10); const roll = osc(f, 55, 2.5);
  return (<g>
    <g transform={`translate(${x} ${640 + bob}) rotate(${roll})`}>
      <path d="M-380 0 L380 0 L300 130 L-300 130Z" fill="#6b4a2a" stroke={P.ink} strokeWidth={8} />
      <rect x={-12} y={-440} width={24} height={440} fill="#5a3a22" stroke={P.ink} strokeWidth={4} />
      <path d={`M14 -410 Q${200 + osc(f, 30, 20)} -300 14 -120Z`} fill="#e3cfa0" stroke={P.ink} strokeWidth={6} />
      <path d={`M-14 -380 Q${-170 + osc(f, 30, 16)} -280 -14 -150Z`} fill="#e3cfa0" stroke={P.ink} strokeWidth={6} />
    </g>
    <path d={`M${x + 330} ${660 + bob} L${x + 820} 860`} stroke={P.ink} strokeWidth={8} />
    {Array.from({ length: 4 }, (_, i) => {
      const t = ((rats * 1.4 - i * 0.18) % 1 + 1) % 1; if (rats <= 0) return null;
      const rx = x + 330 + (490 * t); const ry = 660 + bob + (200 - bob) * t;
      return <g key={i} transform={`translate(${rx} ${ry - 18}) rotate(22)`}><ellipse rx={34} ry={15} fill="#2e2e2e" /><circle cx={30} cy={-6} r={11} fill="#2e2e2e" /><circle cx={36} cy={-9} r={3} fill={P.red} /><path d={`M-34 0 Q-60 ${osc(f, 6, 12)} -78 -6`} stroke="#2e2e2e" strokeWidth={5} fill="none" /></g>;
    })}
    <g>{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${(i * 160 + f * 3) % 2200 - 140} ${760 + (i % 3) * 70} q40 -18 80 0 t80 0`} stroke="#e6f0f0" strokeWidth={5} fill="none" opacity={0.7} />)}</g>
  </g>);
};

export const Pig: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const hop = Math.abs(osc(f, 18, 18));
  return (<g transform={`translate(${x} ${y - hop}) scale(${s})`}>
    <ellipse rx={200} ry={125} fill="#f2a5a5" stroke={P.ink} strokeWidth={8} />
    <circle cx={180} cy={-40} r={80} fill="#f2a5a5" stroke={P.ink} strokeWidth={8} />
    <ellipse cx={240} cy={-26} rx={32} ry={24} fill="#e88a8a" stroke={P.ink} strokeWidth={6} />
    <circle cx={232} cy={-28} r={5} fill={P.ink} /><circle cx={250} cy={-24} r={5} fill={P.ink} />
    <circle cx={170} cy={-66} r={8} fill={P.ink} />
    <path d={`M-200 -20 q-40 ${osc(f, 8, 20)} -30 -50`} stroke={P.ink} strokeWidth={6} fill="none" />
    {[-120, -40, 60, 140].map((xx, i) => <rect key={xx} x={xx} y={95} width={30} height={60 + (i % 2 ? hop * 0.3 : 0)} fill="#f2a5a5" stroke={P.ink} strokeWidth={6} />)}
  </g>);
};
export const Cow: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x} ${y + Math.abs(osc(f, 16, 6))}) scale(${s})`}>
    <ellipse rx={180} ry={105} fill="#fff" stroke={P.ink} strokeWidth={8} />
    <ellipse cx={-60} cy={-20} rx={46} ry={34} fill="#3a2a1c" /><ellipse cx={60} cy={30} rx={36} ry={26} fill="#3a2a1c" />
    <circle cx={190} cy={-45} r={68} fill="#fff" stroke={P.ink} strokeWidth={8} /><ellipse cx={226} cy={-22} rx={32} ry={24} fill="#f2b5a5" stroke={P.ink} strokeWidth={6} />
    <circle cx={180} cy={-66} r={8} fill={P.ink} />
    {[-110, -40, 40, 110].map((xx, i) => <rect key={xx} x={xx} y={80} width={26} height={70} fill="#fff" stroke={P.ink} strokeWidth={7} transform={`rotate(${osc(f, 16, 10, i * 8)} ${xx + 13} 80)`} />)}
  </g>);
};
export const Pot: React.FC<{ x: number; y: number; drop?: number }> = ({ x, y, drop = 1 }) => {
  const f = useCurrentFrame();
  const items = [["#7d8a4a", -100], ["#e8cf8a", -30], ["#9a7a3a", 40], ["#6a9a4a", 110]] as const;
  return (<g transform={`translate(${x} ${y})`}>
    <Fire x={0} y={150} s={0.8} />
    <path d="M-250 -170 C-250 60 250 60 250 -170Z" fill="#3a3a3a" stroke={P.ink} strokeWidth={10} />
    <ellipse cx={0} cy={-170} rx={250} ry={44} fill="#8a7a40" stroke={P.ink} strokeWidth={10} />
    {Array.from({ length: 6 }, (_, i) => { const t = ((f + i * 13) % 40) / 40; return <circle key={i} cx={-160 + i * 64} cy={-175 - t * 20} r={6 + t * 12} fill="none" stroke="#d6c88a" strokeWidth={4} opacity={1 - t} />; })}
    {items.map(([c, xx], i) => { const t = Math.min(1, Math.max(0, drop * 4 - i)); return <circle key={i} cx={xx} cy={-520 + t * 330} r={26} fill={c} stroke={P.ink} strokeWidth={5} opacity={t < 1 ? 1 : 0} />; })}
  </g>);
};
