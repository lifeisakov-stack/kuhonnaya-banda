import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "./theme";

type AnimalProps = {
  w?: number; // rendered width in px
  speed?: number; // tail beat speed
  phase?: number;
  style?: React.CSSProperties;
};

const sway = (f: number, speed = 1, phase = 0, amp = 7) => Math.sin((f / 30) * Math.PI * 2 * 0.9 * speed + phase) * amp;

/* ---------- ORCA (faces right). viewBox 0 -60 400 220 ---------- */
export const Orca: React.FC<AnimalProps & { fin?: "tall" | "port" | "starboard" | "female"; mask?: boolean; tie?: boolean; mouthOpen?: number }> = ({
  w = 400, speed = 1, phase = 0, fin = "tall", style, mask, tie, mouthOpen = 0,
}) => {
  const f = useCurrentFrame();
  const t = sway(f, speed, phase, 9);
  const pec = sway(f, speed * 0.6, phase + 1, 6);
  const finPath =
    fin === "tall"
      ? "M205 58 C212 20 220 -18 228 -50 C234 -54 238 -50 240 -44 C246 -6 256 30 268 56 Z"
      : fin === "female"
      ? "M212 58 C220 34 230 12 242 -6 C248 -10 252 -6 252 0 C252 22 258 42 268 58 Z"
      : fin === "port"
      ? "M205 58 C200 28 196 4 186 -14 C178 -26 168 -28 158 -22 C176 -12 190 10 212 30 C230 44 250 52 268 58 Z"
      : "M205 58 C214 30 230 6 252 -8 C266 -16 280 -14 288 -6 C272 -6 258 6 250 22 C246 36 254 48 268 58 Z";
  return (
    <svg viewBox="0 -60 400 220" width={w} height={(w * 220) / 400} style={{ overflow: "visible", ...style }}>
      {/* tail */}
      <g style={{ transformOrigin: "88px 92px", rotate: `${t}deg` }}>
        <path d="M92 82 C70 80 52 74 34 56 C26 48 16 52 18 62 C24 78 42 90 58 94 C42 100 26 112 18 126 C14 134 24 138 32 130 C48 114 66 104 92 102 Z" fill={C.orca} />
      </g>
      {/* body */}
      <path d="M86 80 C130 62 200 50 270 52 C322 55 364 68 388 88 C394 95 388 103 374 108 C330 120 262 126 192 121 C140 117 104 106 86 100 Z" fill={C.orca} />
      {/* saddle */}
      <path d="M186 58 C206 49 246 49 262 56 C244 64 204 66 186 58 Z" fill={C.orcaSaddle} />
      {/* dorsal fin */}
      <path d={finPath} fill={C.orca} />
      {/* white belly + flank */}
      <path d="M384 98 C360 110 322 116 282 114 C300 106 340 100 376 94 Z" fill={C.orcaWhite} />
      <path d="M232 121 C212 114 190 104 168 100 C192 98 230 104 268 119 Z" fill={C.orcaWhite} />
      {/* eye patch + eye */}
      <ellipse cx={330} cy={75} rx={19} ry={7} fill={C.orcaWhite} transform="rotate(-9 330 75)" />
      <circle cx={350} cy={84} r={2.6} fill="#2a3036" />
      {/* mouth */}
      <path d={`M352 ${96 + mouthOpen * 0.2} C366 ${100 + mouthOpen} 380 ${99 + mouthOpen * 0.6} 389 92`} stroke="#2b3238" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* pectoral */}
      <g style={{ transformOrigin: "300px 108px", rotate: `${pec + 8}deg` }}>
        <path d="M300 106 C288 124 282 142 290 150 C302 154 314 132 318 110 Z" fill={C.orca} />
      </g>
      {mask && (
        <g>
          <path d="M338 84 L392 84 L396 104 C380 114 352 116 336 108 Z" fill="#7cc4d9" />
          <path d="M338 86 L300 74 M338 106 L300 100" stroke="#7cc4d9" strokeWidth={2.5} />
        </g>
      )}
      {tie && (
        <g>
          <path d="M318 106 L330 106 L326 112 Z" fill={C.red} />
          <path d="M324 111 L318 140 L324 148 L332 140 L328 111 Z" fill={C.red} />
        </g>
      )}
    </svg>
  );
};

/* ---------- GREAT WHITE (faces right). viewBox 0 -40 400 200 ---------- */
export const Shark: React.FC<AnimalProps & { tint?: string; belly?: string; crown?: boolean; upside?: boolean; scared?: boolean; xray?: boolean; liver?: number; cut?: boolean; teeth?: boolean }> = ({
  w = 400, speed = 1, phase = 0, style, tint = C.sharkTop, belly = C.sharkBelly, crown, scared, xray, liver = 0, cut, teeth,
}) => {
  const f = useCurrentFrame();
  const t = sway(f, speed, phase, 8);
  return (
    <svg viewBox="0 -40 400 200" width={w} height={(w * 200) / 400} style={{ overflow: "visible", ...style }}>
      <g style={{ transformOrigin: "80px 86px", rotate: `${t}deg` }}>
        <path d="M84 80 L30 16 C24 8 14 12 18 22 L46 84 L22 138 C18 146 26 150 32 142 L84 94 Z" fill={tint} />
      </g>
      <path d="M78 80 C126 60 204 46 282 50 C330 53 368 64 392 80 C396 85 392 90 384 93 C366 100 346 104 330 105 C290 113 220 117 160 111 C122 107 94 96 78 90 Z" fill={tint} />
      <path d="M384 93 C362 100 334 105 304 108 C244 116 182 114 132 105 C184 99 262 92 330 89 C352 88 372 88 384 93 Z" fill={belly} />
      {/* dorsal */}
      <path d="M206 52 L230 -2 C234 -10 242 -8 244 0 L262 52 Z" fill={tint} />
      <path d="M118 74 L124 60 L134 72 Z M146 108 L150 120 L160 110 Z" fill={tint} />
      {/* gills */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${300 + i * 7} ${70 + i} C${304 + i * 7} ${80 + i} ${304 + i * 7} ${88} ${300 + i * 7} ${96}`} stroke={C.sharkDark} strokeWidth={2} fill="none" />
      ))}
      {/* eye */}
      <circle cx={352} cy={72} r={scared ? 5 : 3.5} fill={scared ? "#fff" : "#111"} />
      {scared && <circle cx={353} cy={72} r={2} fill="#111" />}
      {/* mouth */}
      <path d="M346 94 C362 99 377 97 387 91" stroke="#2d363c" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {teeth && <path d="M350 95 l4 6 l3 -5 l4 6 l3 -5 l4 6 l3 -5 l4 5 l3 -6" stroke="#fff" strokeWidth={1.6} fill="none" />}
      {/* pectoral */}
      <path d="M292 98 L262 150 C259 158 268 160 273 153 L318 102 Z" fill={tint} />
      {xray && (
        <g>
          <path d="M78 80 C126 60 204 46 282 50 C330 53 368 64 392 80 C396 85 392 90 384 93 C366 100 346 104 330 105 C290 113 220 117 160 111 C122 107 94 96 78 90 Z" fill="rgba(10,40,60,0.75)" stroke="#7fd3ea" strokeWidth={2} />
          <path d="M150 86 L360 80" stroke="#7fd3ea" strokeWidth={2} strokeDasharray="6 5" />
          <path d="M240 88 C258 78 300 76 320 84 C312 98 268 104 240 98 Z" fill={C.yellow} opacity={1 - liver} stroke={C.yellow} strokeWidth={2} />
        </g>
      )}
      {cut && <path d="M292 104 L322 101" stroke={C.red} strokeWidth={4} strokeLinecap="round" />}
      {crown && (
        <g transform="translate(206 -44)">
          <path d="M0 40 L6 6 L20 26 L32 0 L44 26 L58 6 L64 40 Z" fill={C.yellow} stroke="#b88a1b" strokeWidth={2} />
        </g>
      )}
    </svg>
  );
};

/* ---------- SEAL (faces right) viewBox 0 0 200 90 ---------- */
export const Seal: React.FC<AnimalProps & { tint?: string }> = ({ w = 160, speed = 1, phase = 0, style, tint = C.seal }) => {
  const f = useCurrentFrame();
  const t = sway(f, speed * 1.4, phase, 10);
  return (
    <svg viewBox="0 0 200 90" width={w} height={(w * 90) / 200} style={{ overflow: "visible", ...style }}>
      <g style={{ transformOrigin: "40px 50px", rotate: `${t}deg` }}>
        <path d="M44 46 C30 40 16 32 6 34 C2 40 8 46 14 48 C8 52 2 58 6 64 C18 64 30 56 44 54 Z" fill={tint} />
      </g>
      <path d="M40 44 C70 30 120 26 156 32 C178 36 194 44 194 52 C194 60 180 64 160 64 C120 70 70 66 40 56 Z" fill={tint} />
      <path d="M60 60 C100 66 140 66 170 62 C150 70 90 72 60 60 Z" fill="#a39684" />
      <circle cx={178} cy={44} r={2.6} fill="#151515" />
      <circle cx={192} cy={50} r={2} fill="#151515" />
      <path d="M120 60 L106 80 C104 84 110 86 112 82 L132 62 Z" fill={tint} />
    </svg>
  );
};

/* ---------- PENGUIN viewBox 0 0 60 100 ---------- */
export const Penguin: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 60, style }) => (
  <svg viewBox="0 0 60 100" width={w} height={(w * 100) / 60} style={style}>
    <ellipse cx={30} cy={58} rx={22} ry={36} fill="#111" />
    <ellipse cx={30} cy={64} rx={15} ry={28} fill="#f5f5f5" />
    <circle cx={30} cy={22} r={14} fill="#111" />
    <path d="M22 22 C26 14 34 14 38 22" stroke="#fff" strokeWidth={3} fill="none" />
    <path d="M40 24 L52 28 L40 30 Z" fill="#e8a33a" />
    <path d="M20 94 L28 92 L26 98 Z M34 92 L42 94 L36 98 Z" fill="#e8a33a" />
  </svg>
);

/* ---------- STICK FIGURE (the viewer, "YOU") viewBox 0 0 60 140 ---------- */
export const Stick: React.FC<{ h?: number; color?: string; wave?: boolean; style?: React.CSSProperties }> = ({ h = 140, color = C.white, wave, style }) => {
  const f = useCurrentFrame();
  const a = wave ? Math.sin(f / 4) * 20 : 0;
  return (
    <svg viewBox="0 0 60 140" width={(h * 60) / 140} height={h} style={{ overflow: "visible", ...style }}>
      <circle cx={30} cy={16} r={12} fill="none" stroke={color} strokeWidth={4} />
      <path d="M30 28 L30 88 M30 88 L14 134 M30 88 L46 134 M30 46 L10 74" stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" />
      <g style={{ transformOrigin: "30px 46px", rotate: `${-a}deg` }}>
        <path d={wave ? "M30 46 L52 20" : "M30 46 L50 74"} stroke={color} strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* ---------- FISH SCHOOL dot ---------- */
export const Fish: React.FC<{ w?: number; color?: string }> = ({ w = 26, color = "#9fc7d3" }) => (
  <svg viewBox="0 0 26 12" width={w} height={(w * 12) / 26}>
    <path d="M2 6 C8 0 18 0 24 6 C18 12 8 12 2 6 Z M2 6 L-4 1 L-4 11 Z" fill={color} />
  </svg>
);

/* ---------- BOAT viewBox 0 0 300 120 ---------- */
export const Boat: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 300, style }) => (
  <svg viewBox="0 0 300 120" width={w} height={(w * 120) / 300} style={style}>
    <path d="M10 70 L290 70 L262 110 L40 110 Z" fill="#e8ecee" />
    <path d="M24 90 L276 90" stroke={C.red} strokeWidth={6} />
    <rect x={90} y={34} width={120} height={36} rx={4} fill="#cfd8dc" />
    <rect x={104} y={42} width={22} height={16} fill="#20404f" />
    <rect x={138} y={42} width={22} height={16} fill="#20404f" />
    <rect x={172} y={42} width={22} height={16} fill="#20404f" />
    <path d="M150 34 L150 4" stroke="#cfd8dc" strokeWidth={4} />
  </svg>
);

/* ---------- HELICOPTER viewBox 0 0 300 140 ---------- */
export const Heli: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 300, style }) => {
  const f = useCurrentFrame();
  const r = Math.abs(Math.sin(f * 1.3));
  return (
    <svg viewBox="0 0 300 140" width={w} height={(w * 140) / 300} style={{ overflow: "visible", ...style }}>
      <ellipse cx={150} cy={18} rx={140 * r + 10} ry={4} fill="#cfd8dc" opacity={0.8} />
      <path d="M150 18 L150 40" stroke="#9aa5ab" strokeWidth={5} />
      <path d="M96 60 C100 40 180 36 200 48 C214 56 214 86 196 92 L110 92 C96 92 92 76 96 60 Z" fill={C.red} />
      <path d="M180 50 C196 52 204 62 204 74 L176 74 Z" fill="#9fd6ea" />
      <path d="M100 66 L20 58 L14 46 L6 48 L12 72 L100 78 Z" fill={C.red} />
      <path d="M110 104 L200 104 M126 92 L120 104 M184 92 L190 104" stroke="#9aa5ab" strokeWidth={4} />
    </svg>
  );
};

/* ---------- CAR silhouette viewBox 0 0 200 80 ---------- */
export const Car: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 200, style }) => (
  <svg viewBox="0 0 200 80" width={w} height={(w * 80) / 200} style={style}>
    <path d="M10 56 L14 38 C20 34 40 32 54 30 L78 12 C90 6 130 6 146 14 L170 32 C186 34 194 40 194 56 Z" fill="rgba(240,245,245,0.25)" stroke={C.white} strokeWidth={3} />
    <circle cx={50} cy={60} r={14} fill={C.deep} stroke={C.white} strokeWidth={3} />
    <circle cx={152} cy={60} r={14} fill={C.deep} stroke={C.white} strokeWidth={3} />
  </svg>
);
