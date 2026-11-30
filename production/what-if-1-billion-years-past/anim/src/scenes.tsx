import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, W, H, lerp, lin, osc, pop, prog, ease, rnd, shake } from "./lib";
import { Hero, Robot, Pod, Ancient, Flame, Mammoth, TRex, Lystro, Trilobite, Anomalo, TinyFish } from "./chars";
import { Sky, Clouds, Sun, Stars, Hills, Mountains, Tree, Pine, Fern, Palm, Earth, Room, Cockpit } from "./env";
import { Stage, Pill, Headline, NoIcons, AgeBars, Lang } from "./ui";
import { Par, GodRays, Particles, Fog, Flare, Vortex, Shockwave, Sparks, Caustics, Bolt, Birds, ShootingStar, Nebula, Grade, GrassFront, Flash } from "./fx";

export type SP = { d: number; lab?: string; lang: Lang; sp: number };
type Sc = React.FC<SP>;
const T = (lang: Lang, en: string, ru: string) => (lang === "en" ? en : ru);
const labs = (lab?: string) => (lab || "").split("|");

/* ---------------- sets ---------------- */
const House: React.FC<{ x: number; y: number; s?: number; f: number; smoke?: boolean; lit?: boolean }> = ({ x, y, s = 1, f, smoke, lit }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {smoke && [0, 1, 2, 3].map((k) => { const t = ((f + k * 25) % 100) / 100; return <circle key={k} cx={50 + Math.sin(t * 5 + k) * 14 + t * 30} cy={-210 - t * 160} r={12 + t * 26} fill="#d9d9d9" opacity={0.5 * (1 - t)} />; })}
    <rect x={40} y={-215} width={22} height={50} fill="#6b4a32" />
    <rect x={-110} y={-130} width={220} height={130} fill="#9a6b45" />
    {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={-110} y1={-110 + k * 26} x2={110} y2={-110 + k * 26} stroke="#7a5233" strokeWidth={4} />)}
    <path d="M-140 -120 L0 -230 L140 -120 Z" fill="#c9a35a" /><path d="M-140 -120 L0 -230 L140 -120" stroke="#a8823e" strokeWidth={8} fill="none" />
    <rect x={-24} y={-80} width={48} height={80} fill="#5a3a24" />
    <rect x={50} y={-96} width={36} height={32} fill={lit ? "#ffcf6a" : "#3b2a1e"} />
  </g>
);
const VillageSet: React.FC<{ f: number; night?: boolean; pod?: boolean; children?: React.ReactNode }> = ({ f, night, pod = true, children }) => (
  <g>
    <Sky id={night ? "night" : "sky"} />
    {night ? <><Stars f={f} n={420} h={700} seed={2} bright={1.3} />
      <path d="M-100 520 Q500 120 960 260 Q1400 380 2100 60" stroke="#cfd9ff" strokeWidth={130} opacity={0.13} fill="none" filter="url(#blur14)" />
      <path d="M-100 520 Q500 120 960 260 Q1400 380 2100 60" stroke="#fff" strokeWidth={40} opacity={0.12} fill="none" filter="url(#blur6)" />
      {[...Array(160)].map((_, k) => { const t = rnd(k * 5); const px = -100 + t * 2200; const py = 520 - Math.sin(t * Math.PI) * 300 * (t < 0.5 ? 1.2 : 0.9) + (rnd(k * 9) - 0.5) * 120 - t * 120; return <circle key={k} cx={px} cy={py} r={1 + rnd(k) * 1.6} fill="#fff" opacity={0.8} />; })}
      <ShootingStar f={f} period={110} />
    </> : <><GodRays x={1600} y={170} f={f} opacity={0.18} spread={1.6} dir={Math.PI * 0.75} /><Sun x={1600} y={170} r={55} /><Par depth={0.6}><Clouds f={f} /></Par><Birds f={f} y0={230} /></>}
    <Par depth={0.7}><Hills y={720} color={night ? "#1f2b33" : "#8fb26a"} amp={90} seed={2} /></Par>
    <Hills y={790} color={night ? "#18232a" : "#7aa358"} amp={50} seed={5} />
    {[[-40, 700, 0.9], [1820, 720, 1.1], [1700, 760, 0.8]].map(([x, y, s], k) => <Tree key={k} x={x} y={y} s={s} f={f} c={night ? "#1f3a2a" : "#5f9e45"} />)}
    <House x={330} y={830} s={0.9} f={f} smoke lit={night} /><House x={1480} y={820} s={0.75} f={f + 30} smoke lit={night} />
    <rect x={0} y={830} width={W} height={250} fill={night ? "#2a241e" : "#7d6248"} />
    <path d="M760 1080 Q900 900 960 830 L1020 830 Q1060 900 1260 1080 Z" fill={night ? "#3a3027" : "#9b7a58"} />
    {[...Array(10)].map((_, k) => <ellipse key={k} cx={830 + rnd(k) * 320} cy={900 + rnd(k + 3) * 160} rx={30} ry={8} fill={night ? "#2a241e" : "#6c5238"} opacity={0.7} />)}
    {[...Array(12)].map((_, k) => <rect key={k} x={40 + k * 60} y={800} width={10} height={60} fill={night ? "#3a2c20" : "#8a6a48"} />)}
    <rect x={40} y={812} width={700} height={8} fill={night ? "#3a2c20" : "#8a6a48"} />
    {pod && <Pod x={560} y={900} s={0.8} f={f} />}
    {children}
    {night ? <Particles kind="fireflies" f={f} n={26} area={[0, 600, W, 400]} /> : <><Particles kind="pollen" f={f} n={40} wind={0.4} /><Fog y={800} f={f} opacity={0.22} h={120} /></>}
    <Par depth={1.5}><GrassFront f={f} color={night ? "#1c2a1c" : "#5f8a3e"} color2={night ? "#243424" : "#78a24c"} n={60} h={90} /></Par>
    {night && <rect width={W} height={H} fill="#0a1030" opacity={0.15} />}
  </g>
);
const SnowSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Sky id="snowsky" />
    <GodRays x={1500} y={-40} f={f} opacity={0.12} spread={0.9} />
    <Par depth={0.4}><Mountains y={720} color="#8ea2b8" snow seed={3} h={300} /></Par>
    <Fog y={700} f={f} opacity={0.5} h={180} speed={1.2} />
    <Par depth={0.7}><Hills y={780} color="#e3eaf0" amp={70} seed={8} /></Par>
    {[[120, 830, 1.1], [260, 800, 0.8], [1700, 820, 1.2], [1820, 800, 0.9]].map(([x, y, s], k) => <Pine key={k} x={x} y={y} s={s} snow c="#46705a" />)}
    <rect x={0} y={840} width={W} height={240} fill="#f1f5f8" />
    <Particles kind="snow" f={f} n={70} depth={0.6} wind={1.5} seed={3} />
    {children}
    <Fog y={900} f={f} opacity={0.45} h={160} speed={2.5} seed={4} />
    <Particles kind="blizzard" f={f} n={70} depth={1.2} wind={2} seed={7} />
    <Particles kind="snow" f={f} n={20} depth={2.4} wind={3} seed={9} />
    <Grade top="#9fc6ff" bottom="#dfefff" opacity={0.35} id="gSnow" />
  </g>
);
const ForestSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Sky id="snowsky" /><Par depth={0.5}><Clouds f={f} n={4} y={110} /></Par>
    <Par depth={0.5}><Hills y={700} color="#9fb3a6" amp={80} seed={11} />{[...Array(10)].map((_, k) => <Pine key={k} x={k * 210 + 100 + rnd(k + 5) * 60} y={720} s={0.6} c="#7f9f8c" />)}</Par>
    <Fog y={700} f={f} opacity={0.45} h={150} speed={0.6} />
    <Par depth={0.8}>{[...Array(9)].map((_, k) => <Pine key={k} x={k * 240 + rnd(k) * 80} y={760} s={0.9 + rnd(k + 2) * 0.4} c="#55806a" />)}</Par>
    <GodRays x={1300} y={-80} f={f} opacity={0.14} spread={0.8} />
    <rect x={0} y={840} width={W} height={240} fill="#8e9a74" /><rect x={0} y={840} width={W} height={10} fill="#76825e" />
    {children}
    <Particles kind="leaves" f={f} n={16} wind={0.6} />
    <Fog y={880} f={f} opacity={0.3} h={120} speed={0.8} seed={6} />
    <Par depth={1.5}><GrassFront f={f} color="#6f7d55" color2="#83905f" n={55} h={80} /></Par>
  </g>
);
const Acacia: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 L-6 -150 L-40 -200 M-6 -150 L40 -210" stroke="#5a3e2a" strokeWidth={14} fill="none" strokeLinecap="round" /><ellipse cx={0} cy={-220} rx={140} ry={30} fill="#7a9a3a" /><ellipse cx={-30} cy={-236} rx={80} ry={20} fill="#8bab45" /></g>
);
const SavannaSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect width={W} height={H} fill="#f6d39a" /><rect width={W} height={500} fill="#f2c27a" opacity={0.6} />
    <GodRays x={1500} y={200} f={f} opacity={0.2} spread={2.2} dir={Math.PI * 0.7} color="#fff0c0" />
    <Sun x={1500} y={200} r={70} color="#fff1c8" />
    <Birds f={f} y0={300} color="#6a4a2a" speed={1.6} />
    <Par depth={0.6}><Hills y={760} color="#d9b067" amp={50} seed={14} /></Par>
    <Acacia x={260} y={820} s={1.1} /><Acacia x={1650} y={800} s={0.8} />
    <rect x={0} y={820} width={W} height={260} fill="#c9a24e" />
    {[...Array(70)].map((_, k) => { const gx = rnd(k) * W, gy = 830 + rnd(k + 1) * 240; return <path key={k} d={`M${gx} ${gy} q${4 + osc(f, 50, 3, k * 5)} -40 ${10 + osc(f, 50, 6, k * 5)} -70 M${gx + 8} ${gy} q4 -30 0 -50`} stroke="#a8862f" strokeWidth={4} fill="none" />; })}
    {children}
    <g opacity={0.07}>{[...Array(5)].map((_, k) => <path key={k} d={`M0 ${780 + k * 14 + osc(f, 40, 3, k * 10)} Q480 ${770 + k * 14 - osc(f, 30, 4, k * 7)} 960 ${780 + k * 14} T1920 ${780 + k * 14}`} stroke="#fff6d8" strokeWidth={3} fill="none" />)}</g>
    <Particles kind="dust" f={f} n={40} wind={0.6} />
    <Par depth={1.5}><GrassFront f={f} color="#b8913e" color2="#d0aa52" n={70} h={120} /></Par>
    <Flare x={1500} y={200} f={f} opacity={0.35} />
    <Grade top="#ffb36a" bottom="#ffe2a8" opacity={0.3} id="gSav" />
  </g>
);
const JungleSet: React.FC<{ f: number; children?: React.ReactNode; dark?: number }> = ({ f, children, dark = 0 }) => (
  <g>
    <Sky id="jungle" />
    <GodRays x={900} y={-100} f={f} opacity={0.22} spread={1.2} color="#f4ffd8" />
    <Par depth={0.5}><Hills y={760} color="#9cbf86" amp={120} seed={25} /></Par>
    <Fog y={760} f={f} opacity={0.55} h={200} speed={0.5} />
    <Palm x={200} y={860} s={1.1} f={f} /><Palm x={1700} y={860} s={1.3} f={f + 20} /><Palm x={1450} y={860} s={0.8} f={f + 40} />
    <Hills y={800} color="#7fa86a" amp={60} seed={21} />
    <rect x={0} y={860} width={W} height={220} fill="#5f7f45" />
    <Fern x={120} y={900} s={1.1} f={f} /><Fern x={1820} y={920} s={1.2} f={f + 30} /><Fern x={1320} y={930} s={0.8} f={f + 10} />
    <rect width={W} height={H} fill="#fff" opacity={0.08} />
    {children}
    <Particles kind="pollen" f={f} n={40} />
    <Particles kind="fireflies" f={f} n={10} area={[0, 500, W, 400]} />
    <Fog y={940} f={f} opacity={0.4} h={140} speed={0.7} seed={8} />
    <Par depth={1.5}><Fern x={-40} y={1120} s={1.6} f={f} c="#2f6a2c" /><Fern x={1960} y={1120} s={1.8} f={f + 40} c="#2f6a2c" /></Par>
    <Grade top="#3fa060" bottom="#d8f0a0" opacity={0.25} id="gJun" />
    <rect width={W} height={H} fill="#000" opacity={dark} />
  </g>
);
const DesertSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Sky id="desert" /><GodRays x={960} y={200} f={f} opacity={0.2} spread={2.6} color="#fff0d0" /><Sun x={960} y={200} r={80} color="#fff6dd" />
    <Par depth={0.5}><Hills y={740} color="#e5a070" amp={90} seed={33} /></Par>
    <Par depth={0.7}><Hills y={760} color="#d98a5a" amp={70} seed={31} /></Par>
    <rect x={0} y={840} width={W} height={240} fill="#c8754a" /><rect x={0} y={840} width={W} height={10} fill="#b0623c" />
    {[...Array(10)].map((_, k) => <path key={k} d={`M${rnd(k) * W} ${880 + rnd(k + 1) * 160} l30 6 l20 -8 l26 10`} stroke="#a85a36" strokeWidth={3} fill="none" />)}
    {children}
    <Particles kind="sand" f={f} n={50} wind={8} area={[0, 600, W, 480]} />
    <Fog y={700} f={f} opacity={0.18} h={120} speed={3} color="#f2c9a0" />
    <g opacity={0.08}>{[...Array(5)].map((_, k) => <path key={k} d={`M0 ${760 + k * 12 + osc(f, 30, 3, k * 10)} Q480 ${750 + k * 12 - osc(f, 25, 4, k * 7)} 960 ${760 + k * 12} T1920 ${760 + k * 12}`} stroke="#fff" strokeWidth={3} fill="none" />)}</g>
    <Flare x={960} y={200} f={f} opacity={0.4} />
    <Grade top="#ff8a4a" bottom="#ffd8a0" opacity={0.3} id="gDes" />
  </g>
);
const Rock: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#7d7468" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-80 0 L-60 -60 L-10 -90 L50 -70 L80 0 Z" fill={c} /><path d="M-10 -90 L50 -70 L80 0 L20 0 Z" fill="#000" opacity={0.15} /></g>
);
const BareSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect width={W} height={H} fill="#c9d3d8" /><rect width={W} height={400} fill="#b1bfc8" opacity={0.6} />
    <GodRays x={1500} y={180} f={f} opacity={0.12} spread={1.8} dir={Math.PI * 0.7} /><Sun x={1500} y={180} r={50} />
    <Par depth={0.4}><Mountains y={760} color="#8a8178" seed={41} h={240} /></Par>
    <Fog y={760} f={f} opacity={0.4} h={160} speed={3} />
    <rect x={0} y={800} width={W} height={280} fill="#9a8f82" />
    {[[200, 900, 1.2], [700, 860, 0.7], [1300, 950, 1.5], [1700, 880, 0.9]].map(([x, y, s], k) => <Rock key={k} x={x} y={y} s={s} />)}
    {[...Array(14)].map((_, k) => <line key={k} x1={((rnd(k) * W + f * 22) % (W + 300)) - 300} y1={600 + rnd(k + 2) * 400} x2={((rnd(k) * W + f * 22) % (W + 300)) - 120} y2={600 + rnd(k + 2) * 400} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />)}
    {children}
    <Particles kind="sand" f={f} n={40} wind={10} area={[0, 650, W, 430]} />
    <Fog y={920} f={f} opacity={0.35} h={120} speed={4} seed={5} />
    <Grade top="#9fb2c8" bottom="#d8d0c0" opacity={0.3} id="gBare" />
  </g>
);
const SeaSet: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Sky id="sea" />
    {[...Array(6)].map((_, k) => <path key={k} d={`M${200 + k * 300 + osc(f, 120, 40, k * 20)} 0 L${300 + k * 300} 0 L${100 + k * 300} ${H} L${20 + k * 300} ${H} Z`} fill="#fff" opacity={0.05} />)}
    <rect x={0} y={900} width={W} height={180} fill="#3d4b46" />
    {[[150, 930, 1.3, "#4d5a52"], [800, 960, 0.8, "#4d5a52"], [1600, 940, 1.6, "#4d5a52"]].map(([x, y, s, c], k) => <Rock key={k} x={x as number} y={y as number} s={s as number} c={c as string} />)}
    {[...Array(14)].map((_, k) => <path key={k} d={`M${100 + k * 130} 920 q${osc(f, 70, 14, k * 8)} -60 0 -120`} stroke="#4f8a5a" strokeWidth={8} fill="none" opacity={0.7} />)}
    <GodRays x={900} y={-200} f={f} opacity={0.2} spread={0.9} color="#d8ffff" len={1500} />
    <Caustics f={f} y={850} h={230} opacity={0.22} />
    <Particles kind="bubbles" f={f} n={30} />
    <Particles kind="motes" f={f} n={60} />
    {children}
    <Particles kind="bubbles" f={f} n={8} depth={2} seed={5} />
  </g>
);
const Stromatolite: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-90 0 Q-100 -90 0 -100 Q100 -90 90 0 Z" fill="#6d7a4a" />{[0, 1, 2].map((k) => <path key={k} d={`M${-80 + k * 6} ${-20 - k * 24} Q0 ${-50 - k * 24} ${80 - k * 6} ${-20 - k * 24}`} stroke="#4f5a34" strokeWidth={4} fill="none" />)}<path d="M-90 0 Q-100 -90 0 -100 Q100 -90 90 0 Z" fill="#9cff9c" opacity={0.08} /></g>
);
const AncientSet: React.FC<{ f: number; moon?: number; children?: React.ReactNode; fastSun?: boolean }> = ({ f, moon = 1, children, fastSun }) => {
  const a = fastSun ? f * 0.03 : 0.9;
  return (<g>
    <Sky id="ancient" />
    <circle cx={1450} cy={230} r={150 * moon} fill="#e9e4d4" opacity={0.75} /><circle cx={1410} cy={200} r={34 * moon} fill="#cfc8b4" opacity={0.6} /><circle cx={1500} cy={280} r={22 * moon} fill="#cfc8b4" opacity={0.6} />
    <Sun x={400 + Math.cos(a) * 200} y={520 - Math.sin(a) * 360} r={58} color="#fbe9c0" glow={0.5} />
    <GodRays x={400 + Math.cos(a) * 200} y={520 - Math.sin(a) * 360} f={f} opacity={0.12} spread={2} color="#ffe8c0" />
    <Par depth={0.4}><Mountains y={760} color="#7a5e48" seed={51} h={220} /></Par>
    <Fog y={760} f={f} opacity={0.4} h={130} speed={0.6} color="#f2dcc0" />
    <rect x={0} y={760} width={W} height={130} fill="#6f8f9a" opacity={0.85} />
    {[...Array(6)].map((_, k) => <line key={k} x1={((k * 340 + f * 1.5) % W)} y1={790 + k * 14} x2={((k * 340 + f * 1.5) % W) + 120} y2={790 + k * 14} stroke="#fff" strokeOpacity={0.3} strokeWidth={3} />)}
    <rect x={0} y={880} width={W} height={200} fill="#8a6f58" />
    {[...Array(30)].map((_, k) => <circle key={k} cx={rnd(k) * W} cy={772 + rnd(k + 3) * 100} r={2 + rnd(k) * 2} fill="#fff" opacity={Math.max(0, Math.sin(f * 0.15 + k * 2)) * 0.8} />)}
    <Stromatolite x={300} y={860} s={0.9} /><Stromatolite x={1320} y={850} s={1.2} /><Stromatolite x={1620} y={880} s={0.7} />
    {children}
    <Particles kind="dust" f={f} n={30} wind={0.5} />
    <Fog y={900} f={f} opacity={0.3} h={120} speed={1} seed={3} color="#f2dcc0" />
    <Grade top="#c86a3a" bottom="#f2d0a0" opacity={0.3} id="gAnc" />
  </g>);
};

/* ---------------- maps ---------------- */
const CONT: Record<string, string> = {
  NA: "M160 170 L420 120 L560 160 L540 230 L470 260 L430 320 L380 390 L330 360 L260 290 L200 250 Z",
  SA: "M430 420 L530 430 L590 510 L530 620 L470 730 L440 640 L410 520 Z",
  EU: "M830 170 L960 130 L1010 190 L960 240 L900 260 L850 240 Z",
  AF: "M850 300 L990 290 L1070 380 L1030 520 L970 650 L910 570 L870 450 L810 380 Z",
  AS: "M1010 130 L1400 110 L1530 200 L1450 300 L1320 360 L1240 400 L1200 330 L1090 310 L1010 230 Z",
  AU: "M1340 530 L1470 520 L1500 610 L1400 640 L1330 600 Z",
  AN: "M520 790 L1300 790 L1250 830 L580 830 Z",
};
const PANG: Record<string, [number, number, number]> = { NA: [360, 140, 20], SA: [300, -60, 30], EU: [20, 60, 0], AF: [-20, -10, 0], AS: [-90, 90, -10], AU: [-260, -160, 40], AN: [-180, -260, 0] };
const WorldMap: React.FC<{ t: number; hi?: boolean }> = ({ t, hi }) => (
  <g>
    <rect width={W} height={H} fill="#2a5f93" />
    {[...Array(12)].map((_, k) => <line key={k} x1={0} y1={k * 90} x2={W} y2={k * 90} stroke="#fff" strokeOpacity={0.04} />)}
    <g transform="translate(150 90)">
      {Object.entries(CONT).map(([k, d]) => { const [dx, dy, r] = PANG[k]; return <path key={k} d={d} fill={hi ? "#8cc063" : C.land} stroke="#5d8f3f" strokeWidth={4} transform={`translate(${dx * t} ${dy * t}) rotate(${r * t} 800 450)`} />; })}
    </g>
  </g>
);

/* ---------------- helpers ---------------- */
const Photo: React.FC<{ x: number; y: number; w?: number; at: number; f: number; label: string; children: React.ReactNode; rot?: number; bg?: string }> = ({ x, y, w = 300, at, f, label, children, rot = 0, bg = "#9fcbe6" }) => {
  if (f < at) return null;
  const a = pop(f, at, 14), h = w * 0.62;
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + a * 0.6})`} opacity={Math.min(1, a * 2)}>
    <rect x={-w / 2 - 12} y={-h / 2 - 12} width={w + 24} height={h + 64} rx={6} fill="#fbf8ef" />
    <clipPath id={`ph${x}${y}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
    <g clipPath={`url(#ph${x}${y})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} />{children}</g>
    <text x={0} y={h / 2 + 36} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={22} fill="#333" letterSpacing={2}>{label}</text>
  </g>);
};
const Streaks: React.FC<{ f: number; speed?: number }> = ({ f, speed = 1 }) => (
  <g><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} />
    <Vortex cx={960} cy={540} r={1100} f={f} speed={speed * 2} opacity={0.35} />
    {[...Array(140)].map((_, k) => { const ang = rnd(k) * Math.PI * 2, d0 = ((rnd(k + 3) * 900 + f * 22 * speed * (0.6 + rnd(k + 5))) % 1100); const x1 = 960 + Math.cos(ang) * d0, y1 = 540 + Math.sin(ang) * d0; const l = 20 + d0 * 0.12; return <line key={k} x1={x1} y1={y1} x2={x1 + Math.cos(ang) * l} y2={y1 + Math.sin(ang) * l} stroke="#dfe8ff" strokeOpacity={Math.min(1, d0 / 300)} strokeWidth={2} />; })}
  </g>
);
const DimText: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/* ---------------- scenes ---------------- */
export const SC: Record<string, Sc> = {
  intro: ({ d, lang }) => { const f = useCurrentFrame(); return (<>
    <Stage d={d} cam={[960, 600, 1.15, 960, 560, 1.0]}><Room f={f} /><path d="M1330 180 L1750 180 L1300 900 L700 900 Z" fill="#cfd6ff" opacity={0.06} /><Particles kind="motes" f={f} n={70} /><Pod x={1260} y={900} s={1.25} f={f} /><Hero x={820} y={905} f={f} s={1.05} look={[1, 0]} emo="awe" /><Robot x={1000} y={600} f={f} /></Stage>
    <Headline l1={T(lang, "WHAT IF YOU TRAVELED", "ЧТО ЕСЛИ ОТПРАВИТЬСЯ")} l2={T(lang, "ONE BILLION YEARS INTO THE PAST?", "НА МИЛЛИАРД ЛЕТ В ПРОШЛОЕ?")} at={8} /></>); },
  timeline: ({ d, lang }) => { const f = useCurrentFrame(); const t = prog(f, 4, d * 0.8); return (<Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <line x1={1700} y1={540} x2={1700 - 1480 * t} y2={540} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
    <circle cx={1700} cy={540} r={14} fill="#fff" /><text x={1700} y={600} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={30} fill="#fff">{T(lang, "NOW", "СЕЙЧАС")}</text>
    <g transform={`translate(${1700 - 1480 * t} 540)`}><path d="M10 -22 L-26 0 L10 22 Z" fill={C.gold} /></g>
    <g transform={`translate(${1700 - 1480 * t} 470) scale(0.35)`}><Pod x={0} y={0} f={f} steam={false} /></g></Stage>); },
  timeline_stops: ({ d, lab }) => { const f = useCurrentFrame(); const stops = ["1K", "10K", "50K", "1M", "66M", "250M", "500M", "1B"]; return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <line x1={1700} y1={540} x2={220} y2={540} stroke={C.gold} strokeWidth={6} />
    {stops.map((s, k) => { const x = 1700 - (k + 1) * 185, a = pop(f, 6 + k * 6, 12); return <g key={k} transform={`translate(${x} 540) scale(${a})`}><circle r={16} fill="#1c2033" stroke={C.gold} strokeWidth={4} /><text y={-34} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={28} fill="#f6e7bf">{s}</text></g>; })}
    <circle cx={1700} cy={540} r={14} fill="#fff" />
    <g transform={`translate(${1700 - 1480 * ease(f, 10, d)} 470) scale(0.35)`}><Pod x={0} y={0} f={f} steam={false} /></g></Stage>
    <Pill text={labs(lab)[0]} x={960} y={300} at={4} size={34} /></>); },
  earth_spin: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 540, 1, 960, 540, 1.12]}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} /><Earth x={960} y={560} r={300} f={f} /></Stage>); },
  earth_bare: ({ d }) => { const f = useCurrentFrame(); const t = lin(f, 0, d * 0.7); return (<Stage d={d} cam={[960, 540, 1.12, 960, 540, 1.25]}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <Earth x={960} y={560} r={300} f={f} /><g opacity={t}><Earth x={960} y={560} r={300} f={f} variant="bare" /></g><Sun x={1650} y={200} r={40} color="#ffe9b0" glow={0.6} /></Stage>); },
  room_robot: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1100, 640, 1.35, 1100, 620, 1.45]}><Room f={f} /><Particles kind="motes" f={f} n={60} /><Pod x={1500} y={900} s={1.2} f={f} /><Hero x={960} y={905} f={f} look={[1, -0.5]} emo="happy" /><Robot x={1180} y={640} f={f} s={1.3} /></Stage>); },
  room_beep: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1100, 640, 1.45, 1100, 620, 1.5]}><Room f={f} /><Pod x={1500} y={900} s={1.2} f={f} /><Hero x={960} y={905} f={f} look={[1, -0.5]} /><Robot x={1180} y={640} f={f} s={1.3} beep={Math.round(d * 0.45)} /></Stage>); },
  cockpit_lever: ({ d }) => { const f = useCurrentFrame(); const lv = ease(f, d * 0.55, d * 0.75); return (<Stage d={d} cam={[1300, 700, 1.2, 1300, 700, 1.3]} shake={shake(f, Math.round(d * 0.75), 16, 10)}><Cockpit f={f} mode="day" lever={lv} /><Sparks x={1535 + Math.sin(0.5) * 222} y={800 - 222 * Math.cos(0.5)} f={f} at={Math.round(d * 0.75)} n={26} /><Flash f={f} at={Math.round(d * 0.75)} dur={8} color="#ffe7a8" /><Hero x={1740} y={1130} s={1.0} f={f} face={-1} look={[1, -0.5]} /><Robot x={1200} y={640} f={f} /></Stage>); },
  cockpit_fast: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 420, 1.2, 960, 430, 1.35]}><Cockpit f={f} mode="fast" lever={1} /><Hero x={1640} y={1180} s={0.9} f={f} face={-1} emo="awe" look={[1, -1]} /></Stage>); },
  cockpit_blur: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 420, 1.35, 960, 420, 1.6]} shake={{ x: Math.sin(f * 1.3) * 3, y: Math.cos(f * 1.7) * 3 }}><Cockpit f={f} mode="blur" lever={1}><Vortex cx={960} cy={330} r={260} f={f} speed={1.5} /></Cockpit><circle cx={960} cy={330} r={420} fill="url(#glowC)" opacity={0.25 + 0.1 * Math.sin(f * 0.3)} /></Stage>); },
  chapter: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 540, 1.25, 960, 540, 1.0]}><Streaks f={f} speed={1 - lin(f, 0, d * 0.6) * 0.85} /><circle cx={960} cy={540} r={500} fill="url(#glowW)" opacity={0.25 + 0.5 * (1 - lin(f, 0, 20))} /><Flash f={f} at={0} dur={12} /></Stage>); },
  village: ({ d }) => { const f = useCurrentFrame(); const op = ease(f, 0, 20); return (<Stage d={d} cam={[700, 640, 1.25, 760, 620, 1.3]}><VillageSet f={f}><Hero x={lerp(600, 760, ease(f, 10, 60))} y={930} f={f} walk={f > 10 && f < 60 ? 1 : 0} look={[1, -0.3]} emo="awe" /><Robot x={880} y={640} f={f} /></VillageSet><rect width={W} height={H} fill="#fff" opacity={1 - op} /></Stage>); },
  village_road: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 640, 1.0, 960, 620, 1.08]}><VillageSet f={f}><Hero x={900} y={940} f={f} look={[-1, 0]} emo="worried" /><Robot x={1040} y={660} f={f} /></VillageSet></Stage><Pill text={labs(lab)[0]} x={960} y={250} at={10} /></>); },
  population: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} /><Earth x={960} y={560} r={260} f={f} />
    {[...Array(30)].map((_, k) => { const a = (k / 30) * Math.PI * 2 + f * 0.004, r = 330, s = pop(f, 6 + k * 1.5, 10); return <g key={k} transform={`translate(${960 + Math.cos(a) * r} ${560 + Math.sin(a) * r}) scale(${s})`}><circle cy={-14} r={8} fill="#f6e7bf" /><path d="M-9 0 Q0 -8 9 0 L9 14 L-9 14 Z" fill="#f6e7bf" /></g>; })}</Stage>
    <Pill text={labs(lab)[0]} x={960} y={140} at={14} size={34} /></>); },
  village_night: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[900, 700, 1.3, 900, 700, 1.3]}><VillageSet f={f} night><Hero x={900} y={930} f={f} look={[0, -1]} emo={f > d * 0.6 ? "awe" : "neutral"} /><Robot x={1040} y={650} f={f} /></VillageSet></Stage>); },
  village_stars: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 700, 1.25, 960, 380, 1.0]}><VillageSet f={f} night><Hero x={900} y={930} f={f} look={[0, -1]} emo="awe" /><Robot x={1040} y={650} f={f} /></VillageSet></Stage><Pill text={labs(lab)[0]} x={960} y={150} at={Math.round(d * 0.4)} /></>); },
  viking_map: ({ d, lang }) => { const f = useCurrentFrame(); const t = ease(f, 10, d * 0.9); return (<Stage d={d}><rect width={W} height={H} fill="#2a5f93" />
    <path d="M0 120 L420 80 L560 220 L520 420 L380 600 L260 760 L0 820 Z" fill={C.land} stroke="#5d8f3f" strokeWidth={4} />
    <path d="M700 60 L960 40 L1000 160 L900 300 L780 280 L720 180 Z" fill="#e9f0f2" stroke="#b9c6cc" strokeWidth={4} />
    <path d="M1140 260 L1240 230 L1290 300 L1200 330 Z" fill={C.land} stroke="#5d8f3f" strokeWidth={4} />
    <path d="M1500 120 L1700 60 L1920 80 L1920 700 L1680 760 L1560 600 L1600 420 L1520 300 Z" fill={C.land} stroke="#5d8f3f" strokeWidth={4} />
    <path d="M1560 300 Q1300 250 1200 290 Q1000 300 900 320 Q700 360 520 420" stroke="#f6e7bf" strokeWidth={6} strokeDasharray="18 14" fill="none" pathLength={1} strokeDashoffset={0} opacity={0.9} clipPath="url(#vk)" />
    <clipPath id="vk"><rect x={1560 - 1100 * t} y={0} width={1100 * t + 20} height={H} /></clipPath>
    <g transform={`translate(${1560 - 1040 * t} ${300 + 120 * t})`}><path d="M-40 0 Q0 26 40 0 Z" fill="#7a4e2d" /><line x1={0} y1={0} x2={0} y2={-50} stroke="#5a3a24" strokeWidth={4} /><path d="M0 -48 L28 -30 L0 -12 Z" fill="#e8d9b0" /></g>
    <circle cx={520} cy={420} r={12 + osc(f, 20, 4)} fill={C.red} opacity={t > 0.95 ? 1 : 0} />
    <text x={240} y={300} fontFamily="Oswald" fontWeight={600} fontSize={34} fill="#fff" opacity={0.9}>{T(lang, "N. AMERICA", "СЕВ. АМЕРИКА")}</text>
    <text x={1620} y={420} fontFamily="Oswald" fontWeight={600} fontSize={34} fill="#fff" opacity={0.9}>{T(lang, "EUROPE", "ЕВРОПА")}</text></Stage>); },
  viking_map2: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[520, 420, 1.6, 520, 420, 1.8]}><g>
    <rect width={W} height={H} fill="#2a5f93" /><path d="M0 120 L420 80 L560 220 L520 420 L380 600 L260 760 L0 820 Z" fill={C.land} stroke="#5d8f3f" strokeWidth={4} />
    <circle cx={520} cy={420} r={12 + osc(f, 20, 4)} fill={C.red} />
    {[0, 1, 2].map((k) => <g key={k} transform={`translate(${430 + k * 34} ${360 + (k % 2) * 20})`}><rect x={-10} y={-18} width={24} height={18} fill="#9a6b45" /><path d="M-14 -18 L2 -32 L18 -18 Z" fill="#6b8f3a" /></g>)}
  </g></Stage><Pill text={labs(lab)[0]} x={960} y={250} at={8} size={30} /></>); },
  village_photo: ({ d }) => { const f = useCurrentFrame(); const fl = Math.round(d * 0.35); return (<Stage d={d} cam={[900, 640, 1.3, 900, 640, 1.35]}><VillageSet f={f}><Hero x={820} y={930} f={f} look={[1, -0.5]} emo="happy" /><Robot x={1000} y={640} f={f} s={1.2} flash={fl} beep={fl} /></VillageSet>{f >= fl && <rect width={W} height={H} fill="#fff" opacity={Math.max(0, 0.7 - (f - fl) * 0.1)} />}</Stage>); },
  scale: ({ d, lab }) => { const f = useCurrentFrame(); const t = prog(f, 6, 30); return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <rect x={260} y={520} width={1400} height={40} rx={20} fill="#2b3150" /><rect x={260} y={520} width={1400 * t} height={40} rx={20} fill="url(#barG)" />
    <defs><linearGradient id="barG"><stop offset="0%" stopColor="#7b5cff" /><stop offset="100%" stopColor="#3fd1a0" /></linearGradient></defs>
    <text x={960} y={480} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={34} fill="#f6e7bf" letterSpacing={3}>1,000,000,000</text>
    <rect x={1652} y={505} width={8} height={70} fill={C.sub} opacity={lin(f, 30, 36)} /></Stage>
    <Pill text={labs(lab)[0]} x={1500} y={660} at={34} color={C.sub} /></>); },
  snow: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[800, 640, 1.2, 860, 620, 1.25]}><SnowSet f={f}><Pod x={560} y={900} s={0.8} f={f} /><Hero x={820} y={930} f={f} emo="cold" look={[1, -0.2]} /><Robot x={960} y={650} f={f} /></SnowSet></Stage>); },
  snow_mammoth: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 600, 1.0, 960, 600, 1.05]}><SnowSet f={f}><Pod x={360} y={920} s={0.7} f={f} /><Mammoth x={lerp(2300, 1250, ease(f, 0, d * 0.8))} y={900} s={0.9} f={f} face={-1} /><Hero x={600} y={950} s={0.85} f={f} emo="shock" look={[1, -0.5]} /><Robot x={720} y={700} f={f} /></SnowSet></Stage>); },
  wrangel: ({ d, lab, lang }) => { const f = useCurrentFrame(); return (<><Stage d={d}><rect width={W} height={H} fill="#5b8fb8" />
    <path d="M0 640 Q400 560 800 620 Q1200 540 1920 600 L1920 1080 L0 1080 Z" fill="#c7d1c0" stroke="#9aa894" strokeWidth={4} />
    <path d="M1040 380 Q1110 340 1180 370 Q1200 410 1120 430 Q1050 430 1040 380 Z" fill="#e9eee8" stroke="#9aa894" strokeWidth={4} />
    <circle cx={1110} cy={395} r={16 + osc(f, 20, 5)} fill={C.red} opacity={0.85} />
    <g transform="translate(1110 330) scale(0.22)"><Mammoth x={0} y={0} f={f} walk={0} /></g>
    <g transform="translate(400 900)" opacity={lin(f, d * 0.5, d * 0.6)}><path d="M-120 0 L0 -120 L120 0 Z" fill="#e3c27a" /><path d="M0 -120 L120 0 L40 0 Z" fill="#c9a35a" />
      <text x={0} y={50} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={30} fill="#333">{T(lang, "PYRAMIDS ~4,500 YRS", "ПИРАМИДЫ ~4 500 ЛЕТ")}</text></g>
    <text x={1500} y={880} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={30} fill="#333" opacity={lin(f, d * 0.4, d * 0.5)}>{T(lang, "LAST MAMMOTHS ~4,000 YRS", "ПОСЛЕДНИЕ МАМОНТЫ ~4 000 ЛЕТ")}</text></Stage>
    <Pill text={labs(lab)[0]} x={1110} y={260} at={8} /></>); },
  doggerland: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><rect width={W} height={H} fill="#3d78a8" />
    <path d="M1080 80 L1920 40 L1920 1080 L1100 1080 L1150 820 L1080 600 L1180 380 Z" fill={C.land} stroke="#5d8f3f" strokeWidth={4} />
    <path d="M560 160 L720 120 L800 300 L760 520 L860 760 L640 860 L520 700 L600 500 L500 320 Z" fill={C.land} stroke="#5d8f3f" strokeWidth={4} />
    <path d="M760 300 Q950 260 1180 380 L1080 600 Q950 640 820 600 Z" fill="#a9cf7a" opacity={lin(f, 8, 30)} stroke="#e6f5c8" strokeWidth={4} strokeDasharray="14 10" />
    <g transform={`translate(${lerp(760, 1120, ease(f, 30, d))} ${470}) scale(0.32)`}><Hero x={0} y={0} f={f} walk={1} /></g></Stage>
    <Pill text={labs(lab)[0]} x={960} y={250} at={20} /></>); },
  no_icons: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><SnowSet f={f} /><rect width={W} height={H} fill="#0c1424" opacity={0.55} /></Stage><NoIcons labels={labs(lab)} y={330} gap={Math.round(d / 4)} /></>); },
  campfire: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 700, 1.15, 960, 700, 1.25]}><SnowSet f={f}><Flame x={960} y={900} f={f} /><Ancient x={700} y={930} s={0.8} f={f} kind="neander" seed={1} /><Ancient x={1220} y={930} s={0.75} f={f} face={-1} kind="neander" seed={2} /><Ancient x={1400} y={940} s={0.6} f={f} face={-1} kind="neander" seed={3} /></SnowSet></Stage>); },
  gobekli: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 640, 1.0, 960, 620, 1.1]}><Sky /><Sun x={1500} y={200} r={60} /><Hills y={760} color="#c9b07a" amp={60} seed={61} /><rect x={0} y={820} width={W} height={260} fill="#b89a62" />
    <ellipse cx={960} cy={900} rx={620} ry={120} fill="#a48650" />
    {[[560, 0.9], [760, 1.0], [960, 1.25], [1160, 1.0], [1360, 0.9]].map(([x, s], k) => <g key={k} transform={`translate(${x} 900) scale(${s})`}><rect x={-26} y={-260} width={52} height={260} fill="#e2d2a8" /><rect x={-70} y={-300} width={140} height={50} fill="#e2d2a8" /><rect x={-26} y={-260} width={52} height={260} fill="#000" opacity={0.08} />
      <path d="M-14 -200 q14 -20 28 0 M-10 -150 l20 0 M-14 -110 q14 20 28 0" stroke="#a8946a" strokeWidth={4} fill="none" /></g>)}
    <Ancient x={420} y={940} s={0.7} f={f} kind="neander" seed={5} /><Ancient x={1560} y={940} s={0.7} f={f} face={-1} kind="neander" seed={6} /></Stage><Pill text={labs(lab)[0]} x={960} y={220} at={10} /></>); },
  compare: ({ d, lab }) => { const f = useCurrentFrame(); const L = labs(lab); return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} /></Stage><AgeBars items={[[L[0], 11600], [L[3], 5200], [L[1], 5000], [L[2], 4500]]} at={6} /></>); },
  snow_cold: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[760, 680, 1.4, 700, 680, 1.45]}><SnowSet f={f}><Pod x={540} y={900} s={0.8} f={f} open={ease(f, d * 0.5, d * 0.8)} /><Hero x={lerp(820, 640, ease(f, d * 0.5, d))} y={930} f={f} emo="cold" walk={f > d * 0.5 ? 1 : 0} face={f > d * 0.5 ? -1 : 1} /><Robot x={950} y={660} f={f} beep={8} /></SnowSet></Stage>); },
  forest: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[800, 640, 1.2, 860, 640, 1.25]}><ForestSet f={f}><Pod x={500} y={900} s={0.8} f={f} /><Hero x={lerp(640, 820, ease(f, 0, 50))} y={930} f={f} walk={f < 50 ? 1 : 0} look={[1, 0]} /><Robot x={980} y={650} f={f} /></ForestSet></Stage>); },
  forest_peek: ({ d }) => { const f = useCurrentFrame(); const p = ease(f, 6, 36); return (<Stage d={d} cam={[1350, 640, 1.5, 1350, 640, 1.6]}><ForestSet f={f}><g transform={`translate(${lerp(1600, 1490, p)} 0)`}><Ancient x={0} y={930} f={f} face={-1} kind="neander" /></g><Pine x={1440} y={940} s={1.5} c="#4c7a62" /><Hero x={900} y={930} f={f} look={[1, 0]} emo="worried" /></ForestSet></Stage>); },
  forest_meet: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[1100, 640, 1.3, 1100, 640, 1.35]}><ForestSet f={f}><Ancient x={1350} y={930} f={f} face={-1} kind="neander" /><Hero x={850} y={930} f={f} look={[1, 0]} emo="shock" /><Robot x={1000} y={640} f={f} beep={10} /></ForestSet></Stage><Pill text={labs(lab)[0]} x={1240} y={220} at={6} size={32} /></>); },
  species: ({ d, lab }) => { const f = useCurrentFrame(); const L = labs(lab); return (<><Stage d={d} cam={[960, 640, 1.0, 960, 640, 1.04]}><ForestSet f={f}>
    <g opacity={pop(f, 4)}><Hero x={560} y={930} f={f} s={0.9} /></g><g opacity={pop(f, 14)}><Ancient x={960} y={930} f={f} s={0.9} kind="neander" seed={2} /></g><g opacity={pop(f, 24)}><Ancient x={1360} y={930} f={f} s={0.9} kind="erectus" seed={4} face={-1} /></g></ForestSet></Stage>
    {L.map((l, k) => <Pill key={k} text={l} x={[560, 960, 1360][k]} y={360} at={6 + k * 10} />)}</>); },
  dna: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    {[...Array(40)].map((_, k) => { const x = 260 + k * 36, ph = k * 0.45 + f * 0.06, y1 = 540 + Math.sin(ph) * 120, y2 = 540 - Math.sin(ph) * 120; const hi = k >= 19 && k <= 20; return (<g key={k} opacity={lin(f, k * 0.6, k * 0.6 + 6)}>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={hi ? C.sub : "#7f8da3"} strokeWidth={hi ? 8 : 4} /><circle cx={x} cy={y1} r={10} fill={hi ? C.sub : "#4ea8de"} /><circle cx={x} cy={y2} r={10} fill={hi ? C.sub : "#c77dff"} /></g>); })}</Stage>
    <Pill text={labs(lab)[0]} x={960} y={790} at={Math.round(d * 0.4)} color={C.sub} size={34} /></>); },
  forest_wave: ({ d }) => { const f = useCurrentFrame(); const go = d * 0.6; return (<Stage d={d} cam={[1100, 640, 1.3, 1100, 640, 1.3]}><ForestSet f={f}>
    <g opacity={1 - lin(f, go, go + 20)}><Ancient x={lerp(1350, 1600, ease(f, go, go + 30))} y={930} f={f} face={f > go ? 1 : -1} walk={f > go ? 1 : 0} kind="neander" /></g><Hero x={850} y={930} f={f} wave={f < go ? 1 : 0} emo={f > go ? "worried" : "happy"} look={[1, 0]} /></ForestSet></Stage>); },
  forest_empty: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1100, 640, 1.3, 1200, 600, 1.15]}><ForestSet f={f}><Hero x={850} y={930} f={f} emo="worried" look={[1, 0]} /><Robot x={1000} y={640} f={f} /></ForestSet><rect width={W} height={H} fill="#1a2030" opacity={lin(f, 0, d) * 0.35} /></Stage>); },
  savanna: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 600, 1.0, 960, 600, 1.06]}><SavannaSet f={f}><Pod x={700} y={900} s={0.75} f={f} /><Hero x={940} y={930} f={f} look={[1, -0.3]} /><Robot x={1080} y={650} f={f} /></SavannaSet></Stage>); },
  savanna_group: ({ d }) => { const f = useCurrentFrame(); const x0 = lerp(2100, 1150, ease(f, 0, d * 0.85)); return (<Stage d={d} cam={[1100, 640, 1.1, 1100, 640, 1.15]}><SavannaSet f={f}><Hero x={700} y={940} f={f} look={[1, 0]} emo="shock" />
    {[0, 1, 2].map((k) => <Ancient key={k} x={x0 + k * 190} y={930 + k * 6} s={0.95 - k * 0.07} f={f} face={-1} walk={1} kind="erectus" seed={k} />)}</SavannaSet></Stage>); },
  savanna_erectus: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[1200, 640, 1.3, 1200, 640, 1.35]}><SavannaSet f={f}><Hero x={800} y={940} f={f} look={[1, 0]} />
    {[0, 1, 2].map((k) => <Ancient key={k} x={1150 + k * 190} y={930 + k * 6} s={0.95 - k * 0.07} f={f} face={-1} kind="erectus" seed={k} />)}</SavannaSet></Stage><Pill text={labs(lab)[0]} x={1300} y={230} at={8} size={32} /></>); },
  fire: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1250, 600, 1.6, 1250, 560, 1.8]}><SavannaSet f={f}><Ancient x={1150} y={930} f={f} face={-1} kind="erectus" torch /><Hero x={850} y={940} f={f} look={[1, -0.4]} emo="awe" /></SavannaSet></Stage>); },
  cave: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 640, 1.0, 960, 680, 1.12]}><rect width={W} height={H} fill="#2a1d16" />
    <path d="M0 0 L1920 0 L1920 1080 L1600 1080 Q1700 600 1400 400 Q960 200 520 400 Q220 600 320 1080 L0 1080 Z" fill="#4a3528" />
    <path d="M0 0 L1920 0 L1920 200 Q960 60 0 220 Z" fill="#3a281e" />
    <rect x={0} y={860} width={W} height={220} fill="#5a4234" />
    <Flame x={960} y={880} f={f} s={1.3} />
    {[[760, 900], [1180, 910], [860, 940], [1080, 950]].map(([x, y], k) => <g key={k}><ellipse cx={x} cy={y} rx={40} ry={9} fill="#e8dcc4" transform={`rotate(${k * 30 - 30} ${x} ${y})`} /><ellipse cx={x} cy={y} rx={40} ry={9} fill="#222" opacity={0.35} transform={`rotate(${k * 30 - 30} ${x} ${y})`} /></g>)}
    {[...Array(20)].map((_, k) => <circle key={k} cx={700 + rnd(k) * 520} cy={950 + rnd(k + 1) * 60} r={4 + rnd(k) * 6} fill="#888" opacity={0.6} />)}</Stage><Pill text={labs(lab)[0]} x={960} y={220} at={8} /></>); },
  fire_why: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 740, 1.3, 960, 740, 1.35]}><SavannaSet f={f}><rect width={W} height={H} fill="#1a1030" opacity={0.55} /><Flame x={960} y={920} f={f} s={1.2} />
    <Ancient x={720} y={930} s={0.8} f={f} kind="erectus" seed={1} /><Ancient x={1200} y={930} s={0.8} f={f} face={-1} kind="erectus" seed={2} /><Hero x={1420} y={940} s={0.8} f={f} face={-1} emo="happy" /></SavannaSet></Stage>); },
  savanna_selfie: ({ d }) => { const f = useCurrentFrame(); const fl = Math.round(d * 0.35); return (<Stage d={d} cam={[1100, 640, 1.3, 1100, 640, 1.35]}><SavannaSet f={f}><Hero x={850} y={940} f={f} emo="happy" armsUp={0.3} />
    {[0, 1].map((k) => <Ancient key={k} x={1120 + k * 170} y={930} s={0.9} f={f} face={-1} kind="erectus" seed={k} />)}<Robot x={980} y={600} f={f} s={1.2} flash={fl} beep={fl} /></SavannaSet>{f >= fl && <rect width={W} height={H} fill="#fff" opacity={Math.max(0, 0.7 - (f - fl) * 0.1)} />}</Stage>); },
  jungle: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[900, 640, 1.15, 900, 640, 1.22]}><JungleSet f={f}><Pod x={620} y={920} s={0.75} f={f} /><Hero x={900} y={950} f={f} look={[1, 0]} emo="worried" /><Robot x={1040} y={660} f={f} /></JungleSet></Stage>); },
  trex: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[1200, 560, 1.0, 1260, 480, 1.1]} shake={shake(f, 8, 14, 12)}><JungleSet f={f}><TRex x={1380} y={940} s={1.1} f={f} roar={f > 8 && f < 50 ? 1 : 0} />{[0, 1, 2].map((k) => { const t = ((f - 8 - k * 8) / 30); return t > 0 && t < 1 ? <circle key={k} cx={1720} cy={600} r={60 + t * 500} fill="none" stroke="#fff" strokeWidth={10 * (1 - t)} opacity={(1 - t) * 0.6} /> : null; })}<Particles kind="leaves" f={f} n={30} wind={-4} seed={11} /><Hero x={620} y={950} f={f} s={0.8} emo="shock" look={[1, -1]} /></JungleSet></Stage><Pill text={labs(lab)[0]} x={1300} y={160} at={10} size={32} /></>); },
  trex_teeth: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1700, 600, 2.4, 1720, 600, 2.6]}><JungleSet f={f}><TRex x={1380} y={940} s={1.1} f={f} roar={1} /></JungleSet>
    <g transform="translate(1700 760) rotate(-20)" opacity={lin(f, d * 0.5, d * 0.6)}><path d="M-40 0 Q0 -24 40 0 Q0 10 -40 0 Z" fill="#ffd84a" /></g></Stage>); },
  day_length: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} /><Earth x={960} y={560} r={280} f={f * 2.2} />
    <circle cx={960} cy={560} r={330} fill="none" stroke={C.sub} strokeWidth={6} strokeDasharray={`${2073 * lin(f, 0, d)} 3000`} transform="rotate(-90 960 560)" /></Stage><Pill text={labs(lab)[0]} x={960} y={140} at={10} color={C.sub} size={34} /></>); },
  sky_star: ({ d }) => { const f = useCurrentFrame(); const b = lin(f, 0, d); return (<Stage d={d} cam={[960, 640, 1.2, 960, 400, 1.0]}><JungleSet f={f} dark={0.25}><Hero x={900} y={950} f={f} look={[0.6, -1]} emo="worried" /></JungleSet>
    <circle cx={1300} cy={220} r={8 + b * 26} fill="#fff" /><circle cx={1300} cy={220} r={30 + b * 80} fill="#fff6c8" opacity={0.25} /><Flare x={1300} y={220} f={f} opacity={0.3 + b * 0.5} /></Stage>); },
  asteroid: ({ d, lab }) => { const f = useCurrentFrame(); const t = lin(f, 0, d); return (<><Stage d={d} cam={[960, 540, 1.0, 960, 540, 1.1]}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <Earth x={1500} y={900} r={520} f={f * 0.3} />
    <g transform={`translate(${lerp(300, 700, t)} ${lerp(220, 360, t)}) rotate(${f})`}><path d="M-60 -10 L-30 -50 L30 -46 L64 0 L40 50 L-20 56 L-62 30 Z" fill="#6d625a" /><circle cx={-10} cy={-10} r={12} fill="#4f4640" /><circle cx={24} cy={20} r={8} fill="#4f4640" /></g>
    {[...Array(16)].map((_, k) => <circle key={k} cx={lerp(300, 700, t) - 40 - k * 22} cy={lerp(220, 360, t) - 14 - k * 8.5} r={34 - k * 1.8} fill="#ffcf8a" opacity={0.28 * (1 - k / 16)} />)}</Stage><Pill text={labs(lab)[0]} x={720} y={170} at={10} /></>); },
  impact: ({ d, lab }) => { const f = useCurrentFrame(); const hit = Math.round(d * 0.3); const t = lin(f, hit, hit + 40); return (<><Stage d={d} shake={shake(f, hit, 30, 22)}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <Earth x={960} y={560} r={300} f={f * 0.3} />
    {f < hit && <circle cx={lerp(400, 820, lin(f, 0, hit))} cy={lerp(200, 520, lin(f, 0, hit))} r={12} fill="#ffcf8a" />}
    {f >= hit && <><circle cx={820} cy={520} r={20 + t * 220} fill="#ffb347" opacity={0.9 - t * 0.6} /><circle cx={820} cy={520} r={10 + t * 120} fill="#fff3c0" opacity={1 - t} /></>}
    {f >= hit && <circle cx={960} cy={560} r={300} fill="#3a2a22" opacity={lin(f, hit + 10, d) * 0.6} />}
    <Shockwave cx={820} cy={520} t={lin(f, hit, hit + 45)} r={1200} />
    {f >= hit && [...Array(24)].map((_, k) => { const a = rnd(k) * Math.PI * 2, v = 200 + rnd(k + 3) * 500, t = lin(f, hit, hit + 60); return <circle key={k} cx={820 + Math.cos(a) * v * t} cy={520 + Math.sin(a) * v * t} r={4 + rnd(k) * 6} fill="#ffcf8a" opacity={1 - t} />; })}
    <Flash f={f} at={hit} dur={14} color="#fff6d8" /></Stage><Pill text={labs(lab)[0]} x={960} y={140} at={hit + 14} color={C.red} size={34} /></>); },
  run: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[900, 640, 1.2, 760, 640, 1.25]}><JungleSet f={f} dark={0.25}><Pod x={560} y={920} s={0.75} f={f} open={ease(f, d * 0.4, d * 0.7)} /><Hero x={lerp(1150, 600, ease(f, 0, d * 0.8))} y={950} f={f} run walk={1} face={-1} emo="shock" /><Robot x={lerp(1300, 640, ease(f, 0, d * 0.7)) - 160} y={560} f={f} beep={0} /></JungleSet>
    <circle cx={1300} cy={220} r={60} fill="#fff" /><circle cx={1300} cy={220} r={160} fill="#fff6c8" opacity={0.3} /><Flare x={1300} y={220} f={f} opacity={0.8} /><rect width={W} height={H} fill="#ff8a3c" opacity={0.08 + 0.05 * Math.sin(f * 0.5)} /></Stage>); },
  map_today: ({ d }) => { return (<Stage d={d}><WorldMap t={0} /></Stage>); },
  pangaea: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 540, 1.0, 900, 500, 1.15]}><WorldMap t={ease(f, 0, d * 0.7)} hi /></Stage>); },
  desert: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[900, 640, 1.15, 900, 640, 1.2]}><DesertSet f={f}><Pod x={620} y={900} s={0.75} f={f} /><Hero x={900} y={930} f={f} emo="worried" look={[1, -0.2]} /><Robot x={1040} y={650} f={f} /></DesertSet></Stage>); },
  volcano: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 600, 1.0, 960, 560, 1.08]}><rect width={W} height={H} fill="#7a3a24" /><rect width={W} height={600} fill="#4a2018" opacity={0.6} />
    {[[500, 1.0], [1000, 1.3], [1500, 0.9]].map(([x, s], k) => <g key={k} transform={`translate(${x} 900) scale(${s})`}>
      {[0, 1, 2, 3].map((j) => { const t = ((f + j * 20 + k * 13) % 80) / 80; return <circle key={j} cx={Math.sin(t * 4 + j) * 40} cy={-260 - t * 400} r={40 + t * 120} fill="#4a3a36" opacity={0.7 * (1 - t)} />; })}
      <path d="M-300 0 Q-150 -120 -60 -260 L60 -260 Q150 -120 300 0 Z" fill="#3a2620" /><path d="M0 -260 L60 -260 Q150 -120 300 0 L120 0 Z" fill="#000" opacity={0.2} /><path d="M-50 -260 L50 -260 L20 -200 L40 -100 L0 0 L-30 -120 Z" fill="#ff6a2a" opacity={0.8 + 0.2 * Math.sin(f * 0.3 + k)} /><ellipse cx={0} cy={-262} rx={52} ry={12} fill="#ffb347" /></g>)}
    <rect x={0} y={900} width={W} height={180} fill="#1a0d0a" /><path d="M0 960 Q480 930 960 970 Q1440 1000 1920 950 L1920 1000 Q1440 1040 960 1010 Q480 980 0 1000 Z" fill="#ff6a2a" opacity={0.7 + 0.2 * Math.sin(f * 0.2)} />
    <ellipse cx={960} cy={980} rx={1100} ry={200} fill="url(#glowO)" opacity={0.35 + 0.1 * Math.sin(f * 0.15)} />
    <Bolt x={700} y={250} f={f} at={18} seed={1} /><Bolt x={1250} y={200} f={f} at={52} seed={4} /><Bolt x={980} y={180} f={f} at={95} seed={7} />
    <Particles kind="embers" f={f} n={60} wind={0.6} />
    <Particles kind="ash" f={f} n={70} wind={1} /></Stage>); },
  volcano2: ({ d, lab }) => { const f = useCurrentFrame(); return (<><VolcanoScene d={d} lang="en" sp={1} /><AbsoluteFill><svg width={W} height={H}>{[...Array(10)].map((_, k) => { const gone = k < 9 && f > d * 0.5 + k * 3; return <g key={k} transform={`translate(${510 + k * 100} 560)`} opacity={gone ? 0.15 : 1}><path d="M-34 0 Q0 -26 34 0 Q0 26 -34 0 Z" fill={k === 9 ? C.sub : "#8ecae6"} /><path d="M-34 0 l-18 -14 l0 28 Z" fill={k === 9 ? C.sub : "#8ecae6"} /></g>; })}</svg></AbsoluteFill>
    <Pill text={labs(lab)[0]} x={960} y={160} at={Math.round(d * 0.55)} color={C.red} size={34} /></>); },
  lystro: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[1000, 680, 1.3, 1000, 680, 1.35]}><DesertSet f={f}><Hero x={760} y={930} f={f} emo="happy" look={[1, 0.3]} /><Lystro x={lerp(1800, 1150, ease(f, 0, d * 0.8))} y={930} f={f} walk={f < d * 0.8 ? 1 : 0} /></DesertSet></Stage>
    <Pill text={labs(lab)[0]} x={1150} y={300} at={Math.round(d * 0.5)} /></>); },
  lystro2: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[1000, 680, 1.35, 1000, 680, 1.4]}><DesertSet f={f}><Hero x={760} y={930} f={f} emo="happy" look={[1, 0.3]} /><Lystro x={1150} y={930} f={f} walk={0} /></DesertSet></Stage><Pill text={labs(lab)[0]} x={1000} y={300} at={Math.round(d * 0.5)} color={C.sub} /></>); },
  desert_pause: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 600, 1.0, 960, 600, 1.0]}><DesertSet f={f}><Pod x={620} y={900} s={0.75} f={f} /><Hero x={900} y={930} f={f} look={[0, -0.5]} /><Lystro x={1350} y={930} f={f} walk={0} s={0.8} /></DesertSet></Stage>); },
  bare: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[900, 640, 1.2, 900, 640, 1.25]}><BareSet f={f}><Pod x={620} y={900} s={0.75} f={f} /><Hero x={900} y={930} f={f} emo="worried" look={[1, 0]} /><Robot x={1040} y={650} f={f} /></BareSet></Stage>); },
  bare_icons: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><BareSet f={f} /><rect width={W} height={H} fill="#0c1424" opacity={0.5} /></Stage><NoIcons labels={labs(lab)} y={330} gap={Math.round(d / 5)} /></>); },
  bare_wind: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 600, 1.0, 960, 560, 0.98]}><BareSet f={f}><Hero x={960} y={930} f={f} s={0.6} look={[-1, 0]} /></BareSet></Stage>); },
  sea: ({ d }) => { const f = useCurrentFrame(); const t = ease(f, 0, d * 0.7); return (<Stage d={d}><SeaSet f={f}><Robot x={lerp(900, 960, t)} y={lerp(-60, 500, t)} f={f} s={1.4} />{[...Array(16)].map((_, k) => { const tt = lin(f, k * 2, k * 2 + 40); return <circle key={k} cx={lerp(900, 960, t) + (rnd(k) - 0.5) * 80} cy={lerp(-60, 500, t) - 40 - tt * 200} r={4 + rnd(k) * 6} fill="none" stroke="#dff" strokeWidth={2} opacity={(1 - tt) * 0.7} />; })}</SeaSet></Stage>); },
  trilobites: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 800, 1.2, 960, 800, 1.3]}><SeaSet f={f}>{[...Array(9)].map((_, k) => <Trilobite key={k} x={200 + k * 190} y={930 + (k % 3) * 20} s={0.7 + rnd(k) * 0.4} f={f} seed={k} />)}<Robot x={960} y={600} f={f} s={1.2} /></SeaSet></Stage><Pill text={labs(lab)[0]} x={960} y={300} at={10} /></>); },
  anomalo: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 540, 1.0, 1000, 520, 1.1]}><SeaSet f={f}><Anomalo x={lerp(-300, 900, ease(f, 0, d * 0.7))} y={480} f={f} s={1.6} />{[...Array(5)].map((_, k) => <Trilobite key={k} x={300 + k * 330} y={950} s={0.6} f={f} seed={k} />)}<Robot x={1500} y={300} f={f} beep={20} /></SeaSet></Stage><Pill text={labs(lab)[0]} x={960} y={200} at={14} /></>); },
  tinyfish: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 700, 1.4, 960, 720, 2.0]}><SeaSet f={f}><TinyFish x={960} y={760} f={f} s={1.4} /><TinyFish x={1300} y={680} f={f + 30} s={0.9} /><TinyFish x={620} y={640} f={f + 60} s={0.8} /></SeaSet></Stage><Pill text={labs(lab)[0]} x={960} y={250} at={Math.round(d * 0.3)} color={C.sub} /></>); },
  cockpit_last: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[960, 420, 1.2, 960, 440, 1.3]}><Cockpit f={f} mode="blur" lever={1}><Vortex cx={960} cy={330} r={260} f={f} speed={1 - lin(f, 0, d)} /></Cockpit><Flash f={f} at={0} dur={10} /></Stage>
    <AbsoluteFill style={{ alignItems: "center" }}><div style={{ position: "absolute", top: 250, textAlign: "center", opacity: lin(f, 6, 14), background: "rgba(6,12,30,.6)", padding: "10px 50px", borderRadius: 24 }}>
      <div style={{ fontFamily: "Oswald", fontWeight: 600, fontSize: 46, color: "#fff", letterSpacing: 8 }}>{labs(lab)[0]}</div>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 110, color: C.sub, letterSpacing: 4, textShadow: "0 0 24px rgba(255,170,60,.8)" }}>1,000,000,000</div></div></AbsoluteFill></>); },
  ancient: ({ d }) => { const f = useCurrentFrame(); const op = ease(f, 0, 20); return (<Stage d={d} cam={[800, 640, 1.2, 860, 600, 1.15]}><AncientSet f={f}><Pod x={560} y={940} s={0.8} f={f} open={1} /><Hero x={820} y={960} f={f} look={[-1, -1]} emo="awe" /><Robot x={960} y={680} f={f} /></AncientSet><rect width={W} height={H} fill="#fff" opacity={1 - op} /></Stage>); },
  ancient_moon: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1200, 500, 1.0, 1400, 300, 1.5]}><AncientSet f={f} moon={1.2}><Hero x={820} y={960} f={f} look={[1, -1]} emo="awe" /></AncientSet></Stage>); },
  ancient_day: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d}><AncientSet f={f} fastSun><Hero x={820} y={960} f={f} look={[-1, -1]} /></AncientSet></Stage><Pill text={labs(lab)[0]} x={960} y={150} at={10} color={C.sub} size={34} /></>); },
  mats: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[1320, 760, 2.2, 1320, 760, 2.5]}><AncientSet f={f} />{[...Array(40)].map((_, k) => <circle key={k} cx={1220 + rnd(k) * 200} cy={740 + rnd(k + 4) * 100} r={3 + rnd(k + 2) * 4} fill="#a6d86a" opacity={0.5 + 0.3 * Math.sin(f * 0.1 + k)} />)}</Stage><Pill text={labs(lab)[0]} x={960} y={250} at={Math.round(d * 0.4)} /></>); },
  gasp: ({ d, lab }) => { const f = useCurrentFrame(); return (<><Stage d={d} cam={[880, 640, 1.6, 880, 640, 1.75]} shake={shake(f, Math.round(d * 0.3), 20, 6)}><AncientSet f={f}><Pod x={560} y={940} s={0.8} f={f} open={1} /><Hero x={880} y={960} f={f} emo={f > d * 0.3 ? "gasp" : "neutral"} armsUp={f > d * 0.3 ? 0.35 : 0} /></AncientSet><rect width={W} height={H} fill="url(#vig)" opacity={f > d * 0.3 ? 1.5 + Math.sin(f * 0.4) : 0} /><rect width={W} height={H} fill="#7a1010" opacity={f > d * 0.3 ? 0.12 + 0.08 * Math.sin(f * 0.4) : 0} /></Stage><Pill text={labs(lab)[0]} x={960} y={200} at={Math.round(d * 0.45)} color={C.red} size={34} /></>); },
  inside_quiet: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[1300, 700, 1.25, 1300, 700, 1.3]}><Cockpit f={f} mode="dark" lever={0} /><Hero x={1760} y={1130} s={1.0} f={f} face={-1} emo="worried" look={[1, 0]} /><Robot x={1200} y={640} f={f} /></Stage>); },
  gallery: ({ d, lang }) => { const f = useCurrentFrame(); return (<Stage d={d}><GalleryWall f={f} n={Math.min(8, Math.floor(f / 8))} lang={lang} /></Stage>); },
  gallery_full: ({ d, lang }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 540, 1.0, 960, 500, 1.08]}><GalleryWall f={f + 200} n={8} lang={lang} hiIdx={Math.floor(lin(f, 0, d * 0.95) * 5)} /></Stage>); },
  clock: ({ d, lab }) => { const f = useCurrentFrame(); const t = ease(f, 6, d * 0.7); const ang = t * 360 - 90; return (<><Stage d={d} cam={[960, 560, 1.0, 960, 300, 1.0 + lin(f, d * 0.7, d) * 1.2]}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <circle cx={960} cy={560} r={360} fill="#141a33" stroke={C.gold} strokeWidth={8} />
    {[...Array(24)].map((_, k) => <line key={k} x1={960 + Math.cos((k / 24) * 6.283 - 1.5708) * 320} y1={560 + Math.sin((k / 24) * 6.283 - 1.5708) * 320} x2={960 + Math.cos((k / 24) * 6.283 - 1.5708) * 345} y2={560 + Math.sin((k / 24) * 6.283 - 1.5708) * 345} stroke="#cfd6de" strokeWidth={k % 6 ? 3 : 7} />)}
    <path d={`M960 560 L960 200 A360 360 0 ${t > 0.5 ? 1 : 0} 1 ${960 + Math.cos((ang * Math.PI) / 180) * 360} ${560 + Math.sin((ang * Math.PI) / 180) * 360} Z`} fill="#3fd1a0" opacity={0.18} />
    <line x1={960} y1={560} x2={960 + Math.cos((ang * Math.PI) / 180) * 330} y2={560 + Math.sin((ang * Math.PI) / 180) * 330} stroke={C.sub} strokeWidth={8} strokeLinecap="round" />
    <circle cx={960} cy={560} r={14} fill={C.sub} />
    <path d="M955 200 A360 360 0 0 1 960 200" stroke={C.red} strokeWidth={16} /></Stage><Pill text={labs(lab)[0]} x={960} y={140} at={Math.round(d * 0.6)} color={C.red} size={40} /></>); },
  clock2: ({ d }) => { const f = useCurrentFrame(); const icons = ["🏛️", "🎵", "⚔️", "🏙️", "📜", "🚀"]; return (<><Stage d={d}><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} /></Stage>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><div style={{ width: 900, height: 260, borderRadius: 30, border: `5px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "space-around", background: "rgba(200,40,30,.12)" }}>
      {icons.map((ic, k) => <span key={k} style={{ fontSize: 90, scale: String(pop(f, 4 + k * 8, 12)) }}>{ic}</span>)}</div>
      <div style={{ marginTop: 26, fontFamily: "Oswald", fontWeight: 700, fontSize: 60, color: C.red, letterSpacing: 6 }}>6 s</div></AbsoluteFill></>); },
  chain: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[300, 640, 1.4, 1600, 640, 1.4]}><ChainRow f={f} /></Stage>); },
  chain2: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 640, 1.0, 960, 640, 1.0]}><ChainRow f={f + 300} glow={lin(f, 0, d * 0.6)} /></Stage>); },
  final: ({ d }) => { const f = useCurrentFrame(); return (<Stage d={d} cam={[960, 620, 1.0, 960, 640, 1.4]}><GalleryWall f={f + 300} n={8} lang="en" noText /><rect width={W} height={H} fill="#000" opacity={0.35} /><GodRays x={960} y={-100} f={f} opacity={0.15 + 0.25 * lin(f, d * 0.5, d)} spread={1.0} color="#ffe2a0" /><Particles kind="gold" f={f} n={60} /><Hero x={960} y={960} f={f} s={1.1} emo="happy" armsUp={ease(f, d * 0.6, d * 0.75)} /><Robot x={1160} y={640} f={f} beep={Math.round(d * 0.7)} /></Stage>); },
  outro: ({ d, lab, lang }) => { const f = useCurrentFrame(); const st = ["1,000", "10,000", "50,000", "1M", "66M", "250M", "500M", "1B"]; return (<><Stage d={d}><rect width={W} height={H} fill="#1a1230" /><Stars f={f} /></Stage>
    <div style={{ position: "absolute", top: 150, left: 120, width: 900, textAlign: "center", fontFamily: "Oswald", fontWeight: 700, fontSize: 50, color: "#fff", letterSpacing: 3 }}>{labs(lab)[0]}</div>
    <div style={{ position: "absolute", top: 280, left: 120, width: 900, display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "center" }}>
      {st.map((s, k) => <div key={k} style={{ width: 170, height: 170, borderRadius: 999, border: `4px solid ${C.gold}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", scale: String(pop(f, 4 + k * 5, 12)), background: "rgba(0,0,0,.25)" }}>
        <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 40, color: C.sub }}>{s}</div><div style={{ fontFamily: "Oswald", fontWeight: 600, fontSize: 20, color: "#f6e7bf", letterSpacing: 3 }}>{T(lang, "YEARS", "ЛЕТ")}</div></div>)}</div>
    <div style={{ position: "absolute", top: 330, left: 1250, width: 520, textAlign: "center", opacity: lin(f, 20, 30) }}>
      <div style={{ width: 200, height: 200, margin: "0 auto", borderRadius: 40, background: "#ffe28a", boxShadow: "0 0 60px rgba(255,220,120,.6)", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 110, height: 110, borderRadius: 26, background: "#2a2a2a", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 46, height: 46, borderRadius: 99, border: "12px solid #ffe28a" }} /></div></div>
      <div style={{ marginTop: 34, fontFamily: "Oswald", fontWeight: 700, fontSize: 46, color: "#fff", letterSpacing: 2 }}>{T(lang, "TELL ME IN THE COMMENTS", "НАПИШИ В КОММЕНТАРИЯХ")}</div>
      <div style={{ marginTop: 8, fontFamily: "Oswald", fontWeight: 600, fontSize: 26, color: C.gold, letterSpacing: 4 }}>{T(lang, "SEE YOU IN THE NEXT WHAT IF", "ДО ВСТРЕЧИ В СЛЕДУЮЩЕМ «ЧТО ЕСЛИ»")}</div></div></>); },
};

const VolcanoScene: Sc = (p) => SC.volcano(p) as React.ReactElement;
const GalleryWall: React.FC<{ f: number; n: number; lang: Lang; hiIdx?: number; noText?: boolean }> = ({ f, n, lang, hiIdx, noText }) => {
  const items: [string, string, React.ReactNode, string][] = [
    ["VIKING VILLAGE", "ДЕРЕВНЯ ВИКИНГОВ", <g key="a"><rect x={-150} y={20} width={300} height={80} fill="#7d6248" /><House x={0} y={60} s={0.45} f={f} smoke /></g>, "#9fcbe6"],
    ["MAMMOTH", "МАМОНТ", <g key="b"><rect x={-150} y={40} width={300} height={60} fill="#f1f5f8" /><Mammoth x={0} y={70} s={0.25} f={f} walk={0} face={-1} /></g>, "#c9d6e2"],
    ["NEANDERTHAL", "НЕАНДЕРТАЛЕЦ", <g key="c"><rect x={-150} y={40} width={300} height={60} fill="#8e9a74" /><Ancient x={0} y={120} s={0.45} f={f} kind="neander" /></g>, "#c9d6e2"],
    ["FIRE", "ОГОНЬ", <g key="d"><rect x={-150} y={-100} width={300} height={200} fill="#2a1d16" /><Flame x={0} y={50} s={0.7} f={f} /></g>, "#2a1d16"],
    ["T. REX", "ТИРАННОЗАВР", <g key="e"><rect x={-150} y={50} width={300} height={60} fill="#5f7f45" /><TRex x={-20} y={110} s={0.28} f={f} /></g>, "#b9d8b0"],
    ["THE ASTEROID", "АСТЕРОИД", <g key="f"><rect x={-150} y={-100} width={300} height={200} fill="#0b1026" /><circle cx={40} cy={10} r={14} fill="#ffcf8a" /><line x1={40} y1={10} x2={-80} y2={-50} stroke="#ffcf8a" strokeWidth={10} opacity={0.4} /></g>, "#0b1026"],
    ["PANGAEA", "ПАНГЕЯ", <g key="g"><rect x={-150} y={-100} width={300} height={200} fill="#2a5f93" /><g transform="translate(-130 -95) scale(0.16)"><WorldMapInner /></g></g>, "#2a5f93"],
    ["EMPTY ROCKS", "ПУСТЫЕ КАМНИ", <g key="h"><rect x={-150} y={30} width={300} height={70} fill="#9a8f82" /><Rock x={-40} y={60} s={0.6} /><Rock x={60} y={70} s={0.4} /></g>, "#c9d3d8"],
  ];
  return (<g><rect width={W} height={H} fill={C.teal2} />{[...Array(12)].map((_, k) => <rect key={k} x={k * 170} y={0} width={4} height={H} fill="#174a50" />)}
    {items.slice(0, n).map(([en, ru, node, bg], k) => { const col = k % 4, row = Math.floor(k / 4); const hi = hiIdx !== undefined && [0, 1, 2, 5, 7][hiIdx] === k;
      return <g key={k} transform={hi ? `translate(${330 + col * 420} ${300 + row * 380}) scale(1.08) translate(${-(330 + col * 420)} ${-(300 + row * 380)})` : undefined}><Photo x={330 + col * 420} y={300 + row * 380} at={k * 8} f={f} label={noText ? "" : T(lang, en, ru)} rot={(rnd(k) - 0.5) * 6} bg={bg}>{node}</Photo></g>; })}</g>);
};
const WorldMapInner: React.FC = () => (<g>{Object.entries(CONT).map(([k, dd]) => { const [dx, dy, r] = PANG[k]; return <path key={k} d={dd} fill={C.land} transform={`translate(${dx} ${dy}) rotate(${r} 800 450)`} />; })}</g>);

const ChainRow: React.FC<{ f: number; glow?: number }> = ({ f, glow = 0 }) => {
  const xs = [200, 520, 840, 1160, 1480, 1780];
  return (<g><rect width={W} height={H} fill="url(#space)" /><Nebula f={f} /><Stars f={f} />
    <line x1={150} y1={760} x2={1850} y2={760} stroke={C.sub} strokeWidth={6 + glow * 6} opacity={0.4 + glow * 0.6} />
    {glow > 0 && <line x1={150} y1={760} x2={1850} y2={760} stroke={C.sub} strokeWidth={30} opacity={glow * 0.25} filter="url(#blur6)" />}
    <g transform={`translate(${xs[0]} 740)`}><Stromatolite x={0} y={20} s={0.6} /></g>
    <TinyFish x={xs[1]} y={700} f={f} s={1.6} />
    <Lystro x={xs[2]} y={760} s={0.6} f={f} walk={0} />
    <Ancient x={xs[3]} y={760} s={0.6} f={f} kind="erectus" />
    <Ancient x={xs[4]} y={760} s={0.6} f={f} kind="neander" seed={3} />
    <Hero x={xs[5]} y={760} s={0.65} f={f} emo="happy" face={-1} />
    {glow > 0 && <g opacity={glow}><Particles kind="gold" f={f} n={50} area={[100, 500, 1750, 300]} /></g>}
  </g>);
};
void DimText; void Sun;
