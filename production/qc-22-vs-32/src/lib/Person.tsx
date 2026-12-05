import React from 'react';

// v3 character rig: same API as v2, rebuilt drawing.
// Feet at (x, y). Local units: feet y=0, hips -78, shoulders -150, head centre -205 (×K×scale on screen).
export type Hair = 'spiky' | 'bun' | 'pony' | 'long' | 'bob' | 'curly' | 'none' | 'grey' | 'afro' | 'quiff' | 'wavy';
export type Arms = 'down' | 'up' | 'wave' | 'hold' | 'cheer' | 'point' | 'forward' | 'bat' | 'hips' | 'run';
export type Mouth = 'smile' | 'o' | 'flat' | 'sad' | 'grin' | 'none';
export type Eyes = 'normal' | 'wide' | 'closed' | 'angry' | 'hearts' | 'sleep';

export type PersonProps = {
  x: number;
  y: number; // ground (feet) y
  frame: number;
  scale?: number;
  shirt?: string;
  pants?: string;
  hair?: Hair;
  dress?: boolean;
  walk?: number; // walk cycle speed (0 = standing)
  run?: boolean;
  facing?: 1 | -1;
  arms?: Arms;
  mouth?: Mouth;
  eyes?: Eyes;
  crown?: boolean;
  coat?: boolean; // lab coat
  cap?: string; // cap color
  phase?: number;
  look?: number; // pupil offset -1..1
  holding?: 'cup' | 'phone' | 'clipboard' | 'coffee' | 'sign' | 'tablet' | 'cash' | 'none';
  opacity?: number;
  bob?: boolean;
  old?: boolean;
  scarf?: string;
  helmet?: string;
  skin?: string;
  hoodie?: boolean;
  hairTint?: string;
  sweat?: boolean;
  blush?: boolean;
  talk?: number; // 0..1 mouth opening (lip-sync amplitude); >0.04 replaces the static mouth
  blazer?: string; // suit jacket colour over the shirt (shirt shows as a V)
  glasses?: boolean;
  earrings?: string;
  watch?: boolean;
};

const SKIN0 = '#15131c';
const K = 1.25; // global character size

// colour helpers -------------------------------------------------------------
const hex = (c: string) => {
  const h = c.replace('#', '');
  const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h.slice(0, 6);
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
};
const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const dark = (c: string, k = 0.25) => mix(c, '#000000', k);
const light = (c: string, k = 0.25) => mix(c, '#ffffff', k);
const smooth = (k: number) => k * k * (3 - 2 * k);

const IRIS = ['#6b4128', '#3d6e8f', '#4f7a43', '#7a5230', '#5a4a7a'];

export const Person: React.FC<PersonProps> = ({
  x,
  y,
  frame,
  scale = 1,
  shirt = '#d9452b',
  pants,
  hair = 'none',
  dress = false,
  walk = 0,
  run = false,
  facing = 1,
  arms = 'down',
  mouth = 'smile',
  eyes = 'normal',
  crown = false,
  coat = false,
  cap,
  phase = 0,
  look,
  holding = 'none',
  opacity = 1,
  bob = true,
  old = false,
  scarf,
  helmet,
  skin,
  hoodie = false,
  hairTint,
  sweat = false,
  blush,
  talk = 0,
  blazer,
  glasses = false,
  earrings,
  watch = false,
}) => {
  const SKIN = skin ?? SKIN0;
  const statue = skin !== undefined;
  const skinHi = statue ? light(SKIN, 0.35) : '#3a3550';
  const pantsC = dress ? SKIN : pants ?? '#22202c';
  const t = frame + phase * 37;
  const speed = run ? 0.42 : 0.26;
  const ph = t * speed * (walk || 0);
  const moving = walk > 0;
  const cyc = moving ? Math.sin(ph) : 0;
  const bobY = moving ? -Math.abs(Math.sin(ph)) * (run ? 12 : 5) : bob ? Math.sin(t / 22) * 1.6 : 0;
  const breathe = moving ? 0 : Math.sin(t / 22) * 0.012;

  // smooth eased blink every ~3.7s (lid closes over 3 frames, opens over 3)
  const bc = (t + phase * 91) % 110;
  const blinkAmt = bc < 6 ? Math.sin((bc / 6) * Math.PI) : 0;
  const pupil = look ?? facing * 0.4;
  const lean = run ? 9 * facing : moving ? 2 * facing : 0;
  const turn = facing * 3; // features shift slightly to the facing side (3/4 feel)

  const hipY = -78;
  const shoulderY = -150;
  const headY = -205;
  const R = 50; // head radius
  const thigh = 39.6;
  const shin = 39.6;

  const iris = IRIS[Math.floor(((phase * 7.13) % 1 + 1) % 1 * IRIS.length)] ?? IRIS[0];
  const hairColor = old || hair === 'grey' ? '#dcd8d0' : hairTint ?? (statue ? dark(SKIN, 0.15) : '#2a2535');

  // ---------------------------------------------------------------- legs (2-bone IK, knees bend forward)
  const leg = (k: number) => {
    const off = k < 0 ? 0 : Math.PI;
    const p = ph + off;
    const stride = run ? 34 : 20;
    const lift = run ? 26 : 12;
    const fx0 = moving ? Math.sin(p) * stride * facing : k * 3;
    const fy = moving ? -Math.max(0, Math.cos(p)) * lift : 0;
    const hx = k * 10;
    const fx = hx + fx0;
    const dx = fx - hx;
    const dy = fy - hipY;
    let dist = Math.hypot(dx, dy);
    const maxL = thigh + shin - 0.5;
    const s = dist > maxL ? maxL / dist : 1;
    const tx = hx + dx * s;
    const ty = hipY + dy * s;
    dist = Math.min(dist, maxL);
    const a = Math.sqrt(Math.max(0, thigh * thigh - (dist / 2) ** 2));
    const mx = (hx + tx) / 2;
    const my = (hipY + ty) / 2;
    // knee: perpendicular to hip→foot, pointing toward facing
    const nx = (facing * (ty - hipY)) / dist;
    const ny = (-facing * (tx - hx)) / dist;
    const kx = mx + nx * a;
    const ky = my + ny * a;
    const shoeC = dress ? '#3a2430' : '#121018';
    const lw = dress ? 9 : 15;
    // shoe: rounded toe in facing direction
    const toe = facing;
    const sx = tx;
    const sy = ty;
    return (
      <g key={k}>
        <path d={`M ${hx} ${hipY} L ${kx} ${ky} L ${tx} ${ty - 2}`} fill="none" stroke={pantsC} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" />
        {!dress && <path d={`M ${hx} ${hipY} L ${kx} ${ky}`} fill="none" stroke="#fff" strokeOpacity={0.06} strokeWidth={5} strokeLinecap="round" />}
        <path
          d={`M ${sx - toe * 9} ${sy + 4} Q ${sx - toe * 11} ${sy - 8} ${sx - toe * 2} ${sy - 9} Q ${sx + toe * 14} ${sy - 9} ${sx + toe * 19} ${sy - 1} Q ${sx + toe * 21} ${sy + 4} ${sx + toe * 15} ${sy + 5} Z`}
          fill={shoeC}
        />
        <path d={`M ${sx - toe * 9} ${sy + 4} L ${sx + toe * 16} ${sy + 4}`} stroke={dress ? '#e9c9b8' : '#4a4658'} strokeWidth={2.5} strokeLinecap="round" />
        {dress && <circle cx={sx + toe * 6} cy={sy - 6} r={2} fill="#e9c9b8" opacity={0.7} />}
      </g>
    );
  };

  // ---------------------------------------------------------------- arms
  const armPath = (side: number): [number, number, number, number] => {
    const swing = moving ? -cyc * (run ? 40 : 22) * side * facing : 0;
    const s = side;
    switch (arms) {
      case 'up':
        return [s * 22, -30, s * 30, -68];
      case 'cheer':
        return [s * 30, -24, s * 44, -62 + Math.sin(t / 4) * 6];
      case 'wave':
        return s === facing ? [s * 32, -26, s * 40 + Math.sin(t / 3) * 10, -64] : [s * 6, 36, s * 8, 70];
      case 'hold':
        return s === facing ? [s * 20, 34, s * 46, 30] : [s * 6, 36, s * 8, 70];
      case 'point':
        return s === facing ? [s * 40, 6, s * 78, -4] : [s * 6, 36, s * 8, 70];
      case 'forward':
        return [facing * 36 + s * 4, 4, facing * 74 + s * 6, -2 + Math.sin(t / 3 + s) * 5];
      case 'bat':
        return s === facing ? [s * 28, 10, s * 40, -14] : [s * 18, 22, facing * 34, -6];
      case 'hips':
        return [s * 30, 30, s * 12, 58];
      case 'run': {
        const a = (swing * 1.6 * Math.PI) / 180;
        return [Math.sin(a) * 32, 30, Math.sin(a) * 34 + facing * 22, 40];
      }
      default: {
        const a = (swing * Math.PI) / 180;
        // relaxed: slight elbow bend that grows with the swing
        const ex = s * 7 + Math.sin(a) * 30;
        const hx2 = s * 9 + Math.sin(a) * 56 + Math.max(0, Math.sin(a) * facing) * 8 * facing;
        return [ex, 36, hx2, 70 - Math.abs(Math.sin(a)) * 10];
      }
    }
  };

  const sleeveC = coat ? '#f2efe8' : blazer ?? shirt;
  const fullSleeve = hoodie || coat || !dress;
  const drawArm = (side: number, kk: string, back: boolean) => {
    const [ex, ey, hx2, hy] = armPath(side);
    const sx = side * 24;
    const sy = shoulderY + 10;
    const E = [sx + ex, sy + ey];
    const Hn = [sx + hx2, sy + hy];
    const sc = back ? dark(sleeveC, 0.18) : sleeveC;
    const skinC = back ? dark(SKIN, 0.1) : SKIN;
    const w = hoodie || coat || blazer ? 15 : 12;
    // short sleeve: sleeve covers the first 45% of the upper arm
    const shortK = 0.55;
    const S2 = [sx + (E[0] - sx) * shortK, sy + (E[1] - sy) * shortK];
    // mitten hand oriented along forearm
    const ang = (Math.atan2(Hn[1] - E[1], Hn[0] - E[0]) * 180) / Math.PI;
    const cuff = [E[0] + (Hn[0] - E[0]) * 0.86, E[1] + (Hn[1] - E[1]) * 0.86];
    return (
      <g key={kk}>
        {fullSleeve ? (
          <>
            <path d={`M ${sx} ${sy} L ${E[0]} ${E[1]} L ${cuff[0]} ${cuff[1]}`} fill="none" stroke={sc} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
            {(hoodie || coat) && <circle cx={cuff[0]} cy={cuff[1]} r={w / 2 + 0.5} fill={dark(sc, 0.12)} />}
            {blazer && <circle cx={cuff[0]} cy={cuff[1]} r={w / 2 - 1} fill="#f4f1ea" />}
            {watch && !back && <circle cx={cuff[0] + (Hn[0] - cuff[0]) * 0.3} cy={cuff[1] + (Hn[1] - cuff[1]) * 0.3} r={5.5} fill="#e8c66a" stroke="#8a6a20" strokeWidth={1.5} />}
          </>
        ) : (
          <>
            <path d={`M ${sx} ${sy} L ${E[0]} ${E[1]} L ${Hn[0]} ${Hn[1]}`} fill="none" stroke={skinC} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${sx} ${sy} L ${S2[0]} ${S2[1]}`} fill="none" stroke={sc} strokeWidth={15} strokeLinecap="round" />
          </>
        )}
        <g transform={`translate(${Hn[0]} ${Hn[1]}) rotate(${ang})`}>
          <ellipse cx={2} cy={0} rx={9.5} ry={8.5} fill={skinC} />
          <ellipse cx={1} cy={-6.5 * side * facing} rx={4.2} ry={3.2} fill={skinC} transform={`rotate(${-30 * side * facing} 1 ${-6.5 * side * facing})`} />
          {!back && <ellipse cx={0} cy={-2} rx={4} ry={2.4} fill="#fff" opacity={statue ? 0.25 : 0.07} />}
        </g>
      </g>
    );
  };

  const handFront = (() => {
    const [, , hx2, hy] = armPath(facing);
    return [facing * 24 + hx2, shoulderY + 10 + hy];
  })();

  // ---------------------------------------------------------------- face
  const eyeEl = (dx: number) => {
    const cx = dx + turn;
    const cy = headY - 4;
    const shut = eyes === 'closed' || eyes === 'sleep';
    if (shut || blinkAmt > 0.85) {
      return (
        <g key={dx}>
          <path d={`M ${cx - 12} ${cy - 1} Q ${cx} ${cy + 9} ${cx + 12} ${cy - 1}`} stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          {eyes === 'sleep' || eyes === 'closed' ? (
            <>
              <path d={`M ${cx + (dx < 0 ? -12 : 12)} ${cy - 1} l ${dx < 0 ? -4 : 4} -3`} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
            </>
          ) : null}
        </g>
      );
    }
    if (eyes === 'hearts') {
      const pk = 1 + Math.abs(Math.sin(t / 5)) * 0.18;
      return (
        <g key={dx} transform={`translate(${cx} ${cy}) scale(${pk}) translate(${-cx} ${-cy})`}>
          <path
            d={`M ${cx} ${cy + 13} C ${cx - 22} ${cy - 1}, ${cx - 11} ${cy - 20}, ${cx} ${cy - 7} C ${cx + 11} ${cy - 20}, ${cx + 22} ${cy - 1}, ${cx} ${cy + 13} Z`}
            fill="url(#heartG)"
          />
          <ellipse cx={cx - 7} cy={cy - 7} rx={4} ry={2.6} fill="#fff" opacity={0.85} />
        </g>
      );
    }
    const wide = eyes === 'wide';
    const w = wide ? 15.5 : 13;
    const h = wide ? 18.5 : 15.5;
    const pr = wide ? 5 : 6.8;
    const px = cx + pupil * 4.5;
    const py = cy + 1.5 + (eyes === 'angry' ? 2 : 0);
    const lid = 1 - blinkAmt * 0.9;
    return (
      <g key={dx} transform={`translate(0 ${cy}) scale(1 ${lid}) translate(0 ${-cy})`}>
        <ellipse cx={cx} cy={cy + 1} rx={w + 1.5} ry={h + 1.5} fill="#000" opacity={0.35} />
        <ellipse cx={cx} cy={cy} rx={w} ry={h} fill="url(#eyeG)" />
        <circle cx={px} cy={py} r={pr + 3} fill={iris} />
        <circle cx={px} cy={py} r={pr} fill="#0b0a10" />
        <circle cx={px - pr * 0.5} cy={py - pr * 0.55} r={pr * 0.48} fill="#fff" />
        <circle cx={px + pr * 0.55} cy={py + pr * 0.5} r={pr * 0.2} fill="#fff" opacity={0.8} />
        {/* upper lid shadow */}
        <path d={`M ${cx - w} ${cy - 2} Q ${cx} ${cy - h - 6} ${cx + w} ${cy - 2} Q ${cx} ${cy - h + 2} ${cx - w} ${cy - 2} Z`} fill="#000" opacity={0.12} />
        {eyes === 'angry' && (
          <path d={dx < 0 ? `M ${cx - w - 3} ${cy - h - 4} L ${cx + w + 3} ${cy - h - 4} L ${cx + w + 3} ${cy - 3} Z` : `M ${cx - w - 3} ${cy - h - 4} L ${cx + w + 3} ${cy - h - 4} L ${cx - w - 3} ${cy - 3} Z`} fill={SKIN} />
        )}
      </g>
    );
  };

  const brows = () => {
    if (eyes === 'hearts' || eyes === 'sleep') return null;
    const worried = mouth === 'sad' || eyes === 'wide';
    const lift = eyes === 'wide' ? -8 : 0;
    return [-19, 19].map((dx) => {
      const c = dx + turn;
      const inner = dx < 0 ? c + 10 : c - 10;
      const outer = dx < 0 ? c - 11 : c + 11;
      const yIn = headY - 28 + lift + (eyes === 'angry' ? 10 : worried ? -5 : 0);
      const yOut = headY - 28 + lift + (eyes === 'angry' ? -3 : worried ? 3 : -1);
      const top = Math.min(yIn, yOut) - 5;
      return (
        <path
          key={dx}
          d={`M ${outer} ${yOut} Q ${(inner + outer) / 2} ${top} ${inner} ${yIn} Q ${(inner + outer) / 2} ${top + 5} ${outer} ${yOut} Z`}
          fill={statue ? dark(SKIN, 0.35) : '#4a4560'}
          stroke={statue ? dark(SKIN, 0.35) : '#4a4560'}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      );
    });
  };

  const nose = () => {
    const nx = turn * 1.6 + pupil * 2.5;
    const ny = headY + 9;
    return (
      <g>
        <path d={`M ${nx - facing * 2} ${ny - 6} Q ${nx + facing * 6} ${ny + 2} ${nx - facing * 1} ${ny + 5}`} stroke={statue ? dark(SKIN, 0.3) : '#3d3852'} strokeWidth={3} fill="none" strokeLinecap="round" />
        <ellipse cx={nx + facing * 1.5} cy={ny - 2} rx={2.2} ry={3} fill="#fff" opacity={statue ? 0.3 : 0.08} />
      </g>
    );
  };

  const mouthEl = () => {
    const my = headY + 26;
    const mx = turn * 1.4 + pupil * 3;
    const ink = '#fff';
    if (talk > 0.04) {
      // open talking mouth: height follows the voice, corners keep the mood
      const o = Math.min(1, talk);
      const hw = 10 + o * 4 + (mouth === 'grin' ? 4 : 0);
      const up = mouth === 'sad' ? 4 : mouth === 'flat' ? 0 : -3;
      const hgt = 4 + o * 15;
      const d = `M ${mx - hw} ${my + up} Q ${mx} ${my - 2} ${mx + hw} ${my + up} Q ${mx + hw * 0.8} ${my + hgt} ${mx} ${my + hgt + 2} Q ${mx - hw * 0.8} ${my + hgt} ${mx - hw} ${my + up} Z`;
      return (
        <g>
          <path d={d} fill="#4a1424" />
          {o > 0.3 && <path d={`M ${mx - hw * 0.75} ${my + up * 0.6} Q ${mx} ${my + 1} ${mx + hw * 0.75} ${my + up * 0.6} L ${mx + hw * 0.6} ${my + 3} Q ${mx} ${my + 5} ${mx - hw * 0.6} ${my + 3} Z`} fill="#fff" />}
          <ellipse cx={mx} cy={my + hgt - 2} rx={hw * 0.45} ry={Math.max(1, o * 4)} fill="#ff6f7e" />
          <path d={d} fill="none" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      );
    }
    switch (mouth) {
      case 'o':
        return (
          <g>
            <ellipse cx={mx} cy={my + 3} rx={8.5} ry={11} fill="#4a1424" stroke={ink} strokeWidth={2.5} />
            <ellipse cx={mx} cy={my + 8} rx={5.5} ry={4} fill="#ff6f7e" />
          </g>
        );
      case 'flat':
        return <path d={`M ${mx - 10} ${my} Q ${mx} ${my + 1.5} ${mx + 10} ${my}`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />;
      case 'sad':
        return <path d={`M ${mx - 11} ${my + 5} Q ${mx} ${my - 5} ${mx + 11} ${my + 5}`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />;
      case 'grin':
        return (
          <g>
            <path d={`M ${mx - 17} ${my - 4} Q ${mx} ${my - 1} ${mx + 17} ${my - 4} Q ${mx + 14} ${my + 19} ${mx} ${my + 19} Q ${mx - 14} ${my + 19} ${mx - 17} ${my - 4} Z`} fill="#4a1424" />
            <path d={`M ${mx - 15} ${my - 3} Q ${mx} ${my} ${mx + 15} ${my - 3} L ${mx + 13} ${my + 3} Q ${mx} ${my + 5} ${mx - 13} ${my + 3} Z`} fill="#fff" />
            <path d={`M ${mx - 8} ${my + 15} Q ${mx} ${my + 8} ${mx + 8} ${my + 15} Q ${mx} ${my + 19} ${mx - 8} ${my + 15} Z`} fill="#ff6f7e" />
            <path d={`M ${mx - 17} ${my - 4} Q ${mx} ${my - 1} ${mx + 17} ${my - 4} Q ${mx + 14} ${my + 19} ${mx} ${my + 19} Q ${mx - 14} ${my + 19} ${mx - 17} ${my - 4} Z`} fill="none" stroke={ink} strokeWidth={2} />
          </g>
        );
      case 'none':
        return null;
      default:
        return (
          <g>
            <path d={`M ${mx - 11} ${my - 3} Q ${mx} ${my + 9} ${mx + 11} ${my - 3}`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={`M ${mx - 13} ${my - 5} q 2 1 3 3 M ${mx + 13} ${my - 5} q -2 1 -3 3`} stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
          </g>
        );
    }
  };

  // ---------------------------------------------------------------- hair
  const hairHi = light(hairColor, 0.28);
  const capPath = (fringe: number) =>
    // hair cap hugging the top of the head, with a soft fringe line at headY - fringe
    `M ${-R - 3} ${headY + 6} Q ${-R - 6} ${headY - R - 10} 0 ${headY - R - 8} Q ${R + 6} ${headY - R - 10} ${R + 3} ${headY + 6} Q ${R - 6} ${headY - fringe + 6} ${R * 0.4} ${headY - fringe} Q ${facing * 6} ${headY - fringe - 10} ${-R * 0.4} ${headY - fringe + 2} Q ${-R + 6} ${headY - fringe + 6} ${-R - 3} ${headY + 6} Z`;
  const shine = (y0: number) => <path d={`M ${-24} ${y0} Q 0 ${y0 - 10} 24 ${y0 - 2}`} stroke={hairHi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />;

  const hairBack = () => {
    switch (hair) {
      case 'long':
        return (
          <g>
            <path d={`M ${-R - 4} ${headY - 4} Q ${-R - 14} ${headY + 70} ${-R + 2} ${headY + 96} Q -20 ${headY + 104} 0 ${headY + 96} Q 20 ${headY + 104} ${R - 2} ${headY + 96} Q ${R + 14} ${headY + 70} ${R + 4} ${headY - 4} Z`} fill={hairColor} />
            <path d={`M ${-R + 6} ${headY + 40} Q ${-R + 2} ${headY + 70} ${-R + 12} ${headY + 90}`} stroke={hairHi} strokeWidth={3} fill="none" opacity={0.5} />
          </g>
        );
      case 'pony': {
        const sw = Math.sin(t / 9) * 6 + (moving ? cyc * 8 : 0);
        const bx = -facing * 40;
        return (
          <g>
            <path d={`M ${bx} ${headY - 30} Q ${bx - facing * 34 + sw} ${headY + 10} ${bx - facing * 20 + sw * 1.4} ${headY + 70} Q ${bx - facing * 6 + sw} ${headY + 30} ${bx + facing * 6} ${headY - 18} Z`} fill={hairColor} />
            <path d={`M ${bx - facing * 14} ${headY - 10} Q ${bx - facing * 24 + sw} ${headY + 20} ${bx - facing * 18 + sw * 1.2} ${headY + 50}`} stroke={hairHi} strokeWidth={3} fill="none" opacity={0.5} />
          </g>
        );
      }
      case 'wavy': {
        const sw = Math.sin(t / 14) * 3 + (moving ? cyc * 4 : 0);
        const side = (k: number) =>
          `M ${k * (R + 2)} ${headY - 14} Q ${k * (R + 22)} ${headY + 30} ${k * (R + 8) + sw} ${headY + 70} Q ${k * (R + 22) + sw} ${headY + 100} ${k * (R - 4) + sw} ${headY + 128} Q ${k * (R - 22) + sw} ${headY + 112} ${k * 20} ${headY + 60} Z`;
        return (
          <g>
            <path d={`M ${-R - 6} ${headY - 10} Q 0 ${headY - R - 30} ${R + 6} ${headY - 10} L ${R - 10} ${headY + 70} L ${-R + 10} ${headY + 70} Z`} fill={dark(hairColor, 0.12)} />
            <path d={side(-1)} fill={hairColor} />
            <path d={side(1)} fill={hairColor} />
            <path d={`M ${-R - 2 + sw} ${headY + 40} Q ${-R - 14 + sw} ${headY + 74} ${-R + 2 + sw} ${headY + 104}`} stroke={hairHi} strokeWidth={3.5} fill="none" opacity={0.55} strokeLinecap="round" />
            <path d={`M ${R + 2 + sw} ${headY + 46} Q ${R + 16 + sw} ${headY + 80} ${R - 2 + sw} ${headY + 112}`} stroke={hairHi} strokeWidth={3} fill="none" opacity={0.4} strokeLinecap="round" />
          </g>
        );
      }
      case 'bob':
        return <path d={`M ${-R - 6} ${headY - 6} Q ${-R - 10} ${headY + 34} ${-R + 4} ${headY + 44} L ${R - 4} ${headY + 44} Q ${R + 10} ${headY + 34} ${R + 6} ${headY - 6} Z`} fill={hairColor} />;
      case 'afro':
        return (
          <g fill={hairColor}>
            <circle cx={0} cy={headY - 10} r={64} />
            {Array.from({ length: 14 }).map((_, i) => {
              const a = (i / 14) * Math.PI * 2;
              return <circle key={i} cx={Math.cos(a) * 60} cy={headY - 10 + Math.sin(a) * 58} r={14} />;
            })}
          </g>
        );
      case 'curly':
        return (
          <g fill={hairColor}>
            {Array.from({ length: 9 }).map((_, i) => {
              const a = Math.PI * 0.95 + (i / 8) * Math.PI * 1.1;
              return <circle key={i} cx={Math.cos(a) * 52} cy={headY + Math.sin(a) * 50 + 4} r={17} />;
            })}
          </g>
        );
      default:
        return null;
    }
  };

  const hairFront = () => {
    switch (hair) {
      case 'spiky': {
        // tufted crown: curved spikes of varying length around the top, two falling over the forehead
        const spikes = [
          [-0.95, 22], [-0.62, 40], [-0.25, 50], [0.12, 48], [0.48, 40], [0.85, 26],
        ];
        let d = `M ${-R - 2} ${headY + 4}`;
        spikes.forEach(([u, len], i) => {
          const a = -Math.PI / 2 + u * (Math.PI / 2) * 1.05;
          const baseR = R + 1;
          const a0 = a - 0.24;
          const a1 = a + 0.24;
          const tipA = a + 0.18 * facing;
          const tip = [Math.cos(tipA) * (baseR + len * 0.55), headY + Math.sin(tipA) * (baseR + len * 0.55) - 2];
          d += ` L ${Math.cos(a0) * baseR} ${headY + Math.sin(a0) * baseR}`;
          d += ` Q ${Math.cos(a) * (baseR + len * 0.3)} ${headY + Math.sin(a) * (baseR + len * 0.3)} ${tip[0]} ${tip[1]}`;
          d += ` Q ${Math.cos(a1) * (baseR + len * 0.15)} ${headY + Math.sin(a1) * (baseR + len * 0.15)} ${Math.cos(a1) * baseR} ${headY + Math.sin(a1) * baseR}`;
          if (i === spikes.length - 1) d += ` L ${R + 2} ${headY + 4}`;
        });
        // fringe over the forehead
        d += ` Q ${R - 4} ${headY - 22} ${R * 0.45} ${headY - 30} L ${R * 0.25 + facing * 4} ${headY - 16} L ${facing * 4} ${headY - 34} L ${-R * 0.25 + facing * 4} ${headY - 18} L ${-R * 0.45} ${headY - 32} Q ${-R + 4} ${headY - 24} ${-R - 2} ${headY + 4} Z`;
        return (
          <g>
            <path d={d} fill={hairColor} />
            <path d={`M ${-16} ${headY - R - 4} Q ${0} ${headY - R - 14} ${18} ${headY - R - 6}`} stroke={hairHi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.65} />
            <path d={`M ${-34} ${headY - 36} Q ${-30} ${headY - 46} ${-20} ${headY - 52}`} stroke={hairHi} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.45} />
          </g>
        );
      }
      case 'bun':
        return (
          <g>
            <circle cx={0} cy={headY - R - 14} r={21} fill={hairColor} />
            <path d={`M -14 ${headY - R - 22} Q -2 ${headY - R - 34} 12 ${headY - R - 26}`} stroke={hairHi} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.7} />
            <path d={capPath(38)} fill={hairColor} />
            <rect x={-12} y={headY - R - 2} width={24} height={7} rx={3.5} fill={dark(shirt, 0.1)} />
            {shine(headY - R + 4)}
          </g>
        );
      case 'pony':
        return (
          <g>
            <path d={capPath(37)} fill={hairColor} />
            <circle cx={-facing * 40} cy={headY - 24} r={6} fill={dark(shirt, 0.1)} />
            {shine(headY - R + 4)}
          </g>
        );
      case 'long':
        return (
          <g>
            <path d={capPath(36)} fill={hairColor} />
            <path d={`M ${-R - 3} ${headY + 4} Q ${-R - 6} ${headY + 40} ${-R + 6} ${headY + 64} L ${-R + 14} ${headY + 20} Z`} fill={hairColor} />
            <path d={`M ${R + 3} ${headY + 4} Q ${R + 6} ${headY + 40} ${R - 6} ${headY + 64} L ${R - 14} ${headY + 20} Z`} fill={hairColor} />
            {shine(headY - R + 4)}
          </g>
        );
      case 'bob':
        return (
          <g>
            <path d={`M ${-R - 4} ${headY + 30} Q ${-R - 8} ${headY - R - 8} 0 ${headY - R - 8} Q ${R + 8} ${headY - R - 8} ${R + 4} ${headY + 30} L ${R - 8} ${headY + 30} Q ${R - 6} ${headY - 30} ${R * 0.3} ${headY - 38} L ${-R * 0.6} ${headY - 36} Q ${-R + 6} ${headY - 26} ${-R + 8} ${headY + 30} Z`} fill={hairColor} />
            {shine(headY - R + 4)}
          </g>
        );
      case 'curly':
        return (
          <g fill={hairColor}>
            {[-36, -18, 0, 18, 36].map((dd, i) => (
              <circle key={i} cx={dd} cy={headY - 40 + Math.abs(dd) * 0.38} r={15} />
            ))}
            <circle cx={-6} cy={headY - 50} r={4} fill={hairHi} opacity={0.6} />
            <circle cx={22} cy={headY - 44} r={3} fill={hairHi} opacity={0.6} />
          </g>
        );
      case 'afro':
        return (
          <g>
            <path d={`M ${-R + 2} ${headY - 18} Q 0 ${headY - 40} ${R - 2} ${headY - 18} Q ${R} ${headY - R - 10} 0 ${headY - R - 12} Q ${-R} ${headY - R - 10} ${-R + 2} ${headY - 18} Z`} fill={hairColor} />
            <circle cx={-20} cy={headY - R - 20} r={6} fill={hairHi} opacity={0.4} />
          </g>
        );
      case 'quiff': {
        // modern side-parted quiff swept up and to the facing side, short faded sides (drawn for facing=1, mirrored)
        const f = 1;
        const d = `M ${-R - 1} ${headY + 2} Q ${-R - 4} ${headY - 34} ${-R * 0.55} ${headY - R - 6} Q ${-6 * f} ${headY - R - 30} ${f * R * 0.55} ${headY - R - 26} Q ${f * (R + 16)} ${headY - R - 18} ${f * (R + 4)} ${headY - 30} Q ${f * (R - 4)} ${headY - 40} ${f * R * 0.35} ${headY - 34} Q ${-f * 4} ${headY - 40} ${-f * R * 0.3} ${headY - 30} Q ${-R + 4} ${headY - 26} ${-R - 1} ${headY + 2} Z`;
        return (
          <g transform={`scale(${facing} 1)`}>
            <path d={`M ${-R - 1} ${headY + 4} Q ${-R - 3} ${headY - 24} ${-R + 10} ${headY - 30} L ${-R + 8} ${headY + 6} Z`} fill={dark(hairColor, 0.1)} />
            <path d={`M ${R + 1} ${headY + 4} Q ${R + 3} ${headY - 24} ${R - 10} ${headY - 30} L ${R - 8} ${headY + 6} Z`} fill={dark(hairColor, 0.1)} />
            <path d={d} fill={hairColor} />
            <path d={`M ${-f * 18} ${headY - R - 10} Q ${f * 6} ${headY - R - 24} ${f * 34} ${headY - R - 18}`} stroke={hairHi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
            <path d={`M ${-f * 30} ${headY - 40} Q ${-f * 10} ${headY - R - 6} ${f * 20} ${headY - R - 8}`} stroke={hairHi} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.4} />
          </g>
        );
      }
      case 'wavy': {
        // voluminous side-swept fringe, long waves frame the face (drawn for facing=1, mirrored)
        const f = 1;
        return (
          <g transform={`scale(${facing} 1)`}>
            <path d={`M ${-R - 6} ${headY + 10} Q ${-R - 10} ${headY - R - 14} ${f * 6} ${headY - R - 12} Q ${R + 12} ${headY - R - 10} ${R + 6} ${headY + 10} Q ${R - 2} ${headY - 22} ${f * R * 0.5} ${headY - 34} Q ${-f * 10} ${headY - 30} ${-f * R * 0.7} ${headY - 14} Q ${-f * R * 0.55} ${headY - 36} ${-f * R * 0.2} ${headY - 40} Q ${-R + 2} ${headY - 30} ${-R - 6} ${headY + 10} Z`} fill={hairColor} />
            <path d={`M ${-R - 6} ${headY + 6} Q ${-R - 10} ${headY + 46} ${-R + 2} ${headY + 76} L ${-R + 12} ${headY + 24} Z`} fill={hairColor} />
            <path d={`M ${R + 6} ${headY + 6} Q ${R + 10} ${headY + 46} ${R - 2} ${headY + 76} L ${R - 12} ${headY + 24} Z`} fill={hairColor} />
            <path d={`M ${-26} ${headY - R - 2} Q ${0} ${headY - R - 12} ${26} ${headY - R - 4}`} stroke={hairHi} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.7} />
            <path d={`M ${-f * 6} ${headY - 38} Q ${f * 18} ${headY - 44} ${f * 36} ${headY - 30}`} stroke={hairHi} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.45} />
          </g>
        );
      }
      case 'grey':
        return (
          <g fill={hairColor}>
            <path d={`M ${-R - 4} ${headY + 10} Q ${-R - 8} ${headY - 30} ${-R + 10} ${headY - 42} Q ${-R + 4} ${headY - 18} ${-R + 4} ${headY + 12} Z`} />
            <path d={`M ${R + 4} ${headY + 10} Q ${R + 8} ${headY - 30} ${R - 10} ${headY - 42} Q ${R - 4} ${headY - 18} ${R - 4} ${headY + 12} Z`} />
            <path d={`M ${-R + 8} ${headY - 38} Q 0 ${headY - R - 12} ${R - 8} ${headY - 38} Q 0 ${headY - R + 2} ${-R + 8} ${headY - 38} Z`} opacity={0.85} />
          </g>
        );
      default:
        return null;
    }
  };

  // ---------------------------------------------------------------- body / clothes
  const sy = shoulderY;
  const shirtD = dark(shirt, 0.22);
  const torsoPath = hoodie
    ? `M -33 ${sy + 4} Q -34 ${sy - 12} -14 ${sy - 13} L 14 ${sy - 13} Q 34 ${sy - 12} 33 ${sy + 4} L 35 ${hipY + 14} Q 0 ${hipY + 22} -35 ${hipY + 14} Z`
    : `M -30 ${sy + 4} Q -31 ${sy - 11} -13 ${sy - 12} L 13 ${sy - 12} Q 31 ${sy - 11} 30 ${sy + 4} L 27 ${hipY + 10} Q 0 ${hipY + 15} -27 ${hipY + 10} Z`;
  const dressPath = `M -24 ${sy - 10} Q 0 ${sy - 15} 24 ${sy - 10} Q 30 ${sy + 8} 24 ${sy + 46} L 46 ${hipY + 30} Q 24 ${hipY + 40} 0 ${hipY + 36} Q -24 ${hipY + 40} -46 ${hipY + 30} L -24 ${sy + 46} Q -30 ${sy + 8} -24 ${sy - 10} Z`;

  const torso = dress ? (
    <g>
      <path d={dressPath} fill={shirt} />
      <path d={dressPath} fill="url(#shadeV)" />
      <path d={dressPath} fill="url(#rimL)" opacity={0.9} />
      <path d={`M -24 ${sy + 44} Q 0 ${sy + 50} 24 ${sy + 44} L 25 ${sy + 52} Q 0 ${sy + 58} -25 ${sy + 52} Z`} fill={shirtD} />
      <path d={`M -10 ${sy - 12} Q 0 ${sy - 2} 10 ${sy - 12}`} fill="none" stroke={shirtD} strokeWidth={3} />
      <path d={`M -30 ${hipY + 20} Q -10 ${hipY + 26} 10 ${hipY + 22}`} stroke="#fff" strokeOpacity={0.12} strokeWidth={3} fill="none" />
      {/* puff sleeves */}
      <ellipse cx={-25} cy={sy - 2} rx={11} ry={10} fill={shirt} />
      <ellipse cx={25} cy={sy - 2} rx={11} ry={10} fill={shirt} />
    </g>
  ) : (
    <g>
      <path d={torsoPath} fill={shirt} />
      <path d={torsoPath} fill="url(#shadeV)" />
      <path d={torsoPath} fill="url(#rimL)" opacity={0.9} />
      {hoodie ? (
        <g>
          {/* rib band, kangaroo pocket, drawstrings */}
          <path d={`M -35 ${hipY + 6} Q 0 ${hipY + 13} 35 ${hipY + 6} L 35 ${hipY + 14} Q 0 ${hipY + 22} -35 ${hipY + 14} Z`} fill={shirtD} />
          <path d={`M -20 ${hipY - 22} L 20 ${hipY - 22} L 26 ${hipY + 4} L -26 ${hipY + 4} Z`} fill="#000" opacity={0.13} />
          <path d={`M -20 ${hipY - 22} L 20 ${hipY - 22}`} stroke="#000" strokeOpacity={0.2} strokeWidth={2} />
          <path d={`M -9 ${sy - 4} Q -12 ${sy + 18} -10 ${sy + 34}`} stroke="#f4efe6" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d={`M 9 ${sy - 4} Q 12 ${sy + 18} 10 ${sy + 34}`} stroke="#f4efe6" strokeWidth={3} fill="none" strokeLinecap="round" />
          <rect x={-12.5} y={sy + 33} width={5} height={7} rx={2} fill="#d8d2c6" />
          <rect x={7.5} y={sy + 33} width={5} height={7} rx={2} fill="#d8d2c6" />
        </g>
      ) : (
        <g>
          <path d={`M -11 ${sy - 12} Q 0 ${sy + 2} 11 ${sy - 12}`} fill={statue ? dark(SKIN, 0.1) : SKIN} />
          <path d={`M -12 ${sy - 12} Q 0 ${sy + 3} 12 ${sy - 12}`} fill="none" stroke={shirtD} strokeWidth={3} />
          <path d={`M -27 ${hipY + 4} Q 0 ${hipY + 9} 27 ${hipY + 4}`} stroke={shirtD} strokeWidth={3} fill="none" />
        </g>
      )}
    </g>
  );

  const labCoat = coat ? (
    <g>
      <path d={`M -33 ${sy - 9} Q -36 ${sy + 20} -38 ${hipY + 44} L -6 ${hipY + 46} L -4 ${sy + 30} L -14 ${sy - 12} Z`} fill="#f4f1ea" />
      <path d={`M 33 ${sy - 9} Q 36 ${sy + 20} 38 ${hipY + 44} L 6 ${hipY + 46} L 4 ${sy + 30} L 14 ${sy - 12} Z`} fill="#f4f1ea" />
      <path d={`M -33 ${sy - 9} Q -36 ${sy + 20} -38 ${hipY + 44} L -30 ${hipY + 45}`} stroke="#cfcac0" strokeWidth={2} fill="none" />
      {/* lapels */}
      <path d={`M -14 ${sy - 12} L -4 ${sy + 30} L -20 ${sy + 8} Z`} fill="#e2ddd2" />
      <path d={`M 14 ${sy - 12} L 4 ${sy + 30} L 20 ${sy + 8} Z`} fill="#e2ddd2" />
      {/* pockets + pen */}
      <rect x={10} y={sy + 22} width={16} height={4} rx={2} fill="#cfcac0" />
      <rect x={14} y={sy + 13} width={3} height={11} rx={1.5} fill="#4f7fc9" />
      <rect x={-30} y={hipY + 14} width={20} height={4} rx={2} fill="#cfcac0" />
      <rect x={10} y={hipY + 14} width={20} height={4} rx={2} fill="#cfcac0" />
      <circle cx={-6} cy={hipY - 8} r={2.2} fill="#cfcac0" />
      <circle cx={-6} cy={hipY + 14} r={2.2} fill="#cfcac0" />
    </g>
  ) : null;

  const blazerEl = blazer && !dress ? (
    <g>
      {/* white shirt V + tie-less open collar, jacket panels with notch lapels and buttons */}
      <path d={`M -14 ${sy - 12} L 14 ${sy - 12} L 3 ${sy + 34} L -3 ${sy + 34} Z`} fill="#f4f1ea" />
      <path d={`M -14 ${sy - 12} L -2 ${sy + 2} L -9 ${sy + 6} Z M 14 ${sy - 12} L 2 ${sy + 2} L 9 ${sy + 6} Z`} fill="#dcd6ca" />
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M ${k * 33} ${sy + 4} Q ${k * 34} ${sy - 12} ${k * 14} ${sy - 13} L ${k * 3} ${sy + 36} L ${k * 2} ${hipY + 16} L ${k * 35} ${hipY + 14} Z`} fill={blazer} />
          <path d={`M ${k * 33} ${sy + 4} Q ${k * 34} ${sy - 12} ${k * 14} ${sy - 13} L ${k * 3} ${sy + 36} L ${k * 2} ${hipY + 16} L ${k * 35} ${hipY + 14} Z`} fill="url(#shadeV)" />
          <path d={`M ${k * 14} ${sy - 13} L ${k * 4} ${sy + 34} L ${k * 13} ${sy + 12} L ${k * 20} ${sy + 8} L ${k * 18} ${sy - 4} Z`} fill={dark(blazer, 0.22)} />
          <rect x={k > 0 ? 14 : -28} y={hipY - 6} width={14} height={3} rx={1.5} fill={dark(blazer, 0.3)} />
        </g>
      ))}
      <path d={`M ${-28} ${sy + 4} Q -22 ${sy + 2} -17 ${sy + 6}`} stroke={light(blazer, 0.2)} strokeWidth={2} fill="none" opacity={0.5} />
      <circle cx={4} cy={hipY - 18} r={2.6} fill={dark(blazer, 0.4)} />
      <circle cx={4} cy={hipY - 4} r={2.6} fill={dark(blazer, 0.4)} />
      <path d={`M 12 ${sy + 18} l 10 -2 l 1 4 l -10 2 Z`} fill="#f4f1ea" opacity={0.85} />
    </g>
  ) : null;

  // hood behind the head + rim around the neck
  const hoodBack = hoodie ? (
    <g>
      <path d={`M -48 ${sy + 2} Q -64 ${headY - 2} 0 ${headY - 36} Q 64 ${headY - 2} 48 ${sy + 2} Z`} fill={dark(shirt, 0.08)} />
      <path d={`M -48 ${sy + 2} Q -64 ${headY - 2} 0 ${headY - 36} Q 64 ${headY - 2} 48 ${sy + 2} Z`} fill="url(#shadeV)" />
    </g>
  ) : null;
  const hoodRim = hoodie ? <path d={`M -36 ${sy - 4} Q 0 ${sy + 12} 36 ${sy - 4} Q 30 ${sy - 16} 0 ${sy - 14} Q -30 ${sy - 16} -36 ${sy - 4} Z`} fill={dark(shirt, 0.15)} /> : null;

  const holdItem = () => {
    const [hx2, hy] = handFront;
    switch (holding) {
      case 'cup':
        return (
          <g>
            <path d={`M ${hx2 - 10} ${hy - 24} L ${hx2 + 10} ${hy - 24} L ${hx2 + 7} ${hy + 3} L ${hx2 - 7} ${hy + 3} Z`} fill="#f4f1ea" />
            <rect x={hx2 - 11} y={hy - 28} width={22} height={6} rx={2} fill="#7a5236" />
            <rect x={hx2 - 9} y={hy - 14} width={18} height={7} fill="#c9935a" />
            <path d={`M ${hx2 - 3} ${hy - 32} q 4 -6 0 -12 M ${hx2 + 4} ${hy - 32} q 4 -6 0 -12`} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          </g>
        );
      case 'coffee':
        return (
          <g>
            <rect x={hx2 - 11} y={hy - 26} width={22} height={28} rx={4} fill="#f4f1ea" />
            <path d={`M ${hx2 + 11} ${hy - 20} q 9 0 9 7 q 0 7 -9 7`} stroke="#f4f1ea" strokeWidth={4} fill="none" />
            <path d={`M ${hx2 - 4} ${hy - 32} q 4 -8 0 -16 M ${hx2 + 4} ${hy - 32} q 4 -8 0 -16`} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        );
      case 'phone':
        return (
          <g>
            <rect x={hx2 - 9} y={hy - 28} width={18} height={31} rx={4} fill="#1f1e28" />
            <rect x={hx2 - 6.5} y={hy - 25} width={13} height={23} rx={2} fill="#7fd3ff" opacity={0.9} />
            <rect x={hx2 - 6.5} y={hy - 25} width={13} height={8} rx={2} fill="#fff" opacity={0.35} />
          </g>
        );
      case 'clipboard':
        return (
          <g>
            <rect x={hx2 - 19} y={hy - 42} width={38} height={48} rx={4} fill="#c9935a" />
            <rect x={hx2 - 14} y={hy - 35} width={28} height={37} rx={1.5} fill="#fff" />
            <rect x={hx2 - 8} y={hy - 46} width={16} height={8} rx={3} fill="#9a9aa8" />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={hx2 - 9} y1={hy - 26 + i * 7} x2={hx2 + (i === 3 ? 2 : 9)} y2={hy - 26 + i * 7} stroke="#a8a8b4" strokeWidth={2} />
            ))}
          </g>
        );
      case 'tablet': {
        const pts = [0, 2, 1, 5, 4, 9, 8, 14, 20].map((v, i) => `${hx2 - 26 + i * 6.5},${hy - 6 - v * 1.6}`).join(' ');
        return (
          <g>
            <rect x={hx2 - 34} y={hy - 48} width={68} height={50} rx={6} fill="#1f1e28" />
            <rect x={hx2 - 30} y={hy - 44} width={60} height={42} rx={3} fill="#0f2a22" />
            <polyline points={pts} fill="none" stroke="#3ef08a" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            <rect x={hx2 - 30} y={hy - 44} width={60} height={14} rx={3} fill="#fff" opacity={0.08} />
          </g>
        );
      }
      case 'cash':
        return (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`rotate(${(i - 1) * 14} ${hx2} ${hy})`}>
                <rect x={hx2 - 6} y={hy - 40} width={26} height={44} rx={3} fill={i === 1 ? '#5fbf6e' : '#4aa85a'} stroke="#2e7a3a" strokeWidth={1.5} />
                <circle cx={hx2 + 7} cy={hy - 18} r={6} fill="none" stroke="#2e7a3a" strokeWidth={1.5} />
              </g>
            ))}
          </g>
        );
      default:
        return null;
    }
  };

  const batEl = () => {
    if (arms !== 'bat') return null;
    const [hx2, hy] = handFront;
    return (
      <g>
        <path d={`M ${hx2 - facing * 2} ${hy + 6} L ${hx2 + facing * 34} ${hy - 98}`} stroke="#c89a5b" strokeWidth={9} strokeLinecap="round" />
        <path d={`M ${hx2 + facing * 14} ${hy - 40} L ${hx2 + facing * 36} ${hy - 104}`} stroke="#d9ad6e" strokeWidth={15} strokeLinecap="round" />
        <path d={`M ${hx2 + facing * 18} ${hy - 50} L ${hx2 + facing * 32} ${hy - 92}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" />
        <rect x={hx2 - 6} y={hy - 2} width={12} height={10} rx={3} fill="#2a2638" transform={`rotate(${facing * 18} ${hx2} ${hy})`} />
      </g>
    );
  };

  const headTilt = moving ? Math.sin(ph * 2) * 1.5 : Math.sin(t / 40) * 1.2;
  const sh = 1 + breathe;

  return (
    <g opacity={opacity}>
      <ellipse cx={x} cy={y + 4 * scale * K} rx={(moving ? 30 - Math.abs(bobY) : 34) * scale * K} ry={7 * scale * K} fill="#000" opacity={0.26} />
      <g transform={`translate(${x} ${y + bobY * scale * K}) scale(${scale * K} ${scale * K})`}>
        <g transform={`rotate(${lean} 0 ${hipY})`}>
          {hair === 'long' || hair === 'afro' || hair === 'curly' || hair === 'wavy' ? (
            <g transform={`rotate(${headTilt} 0 ${headY + 40})`}>{hairBack()}</g>
          ) : null}
          {hoodBack && <g transform={`rotate(${headTilt * 0.5} 0 ${sy})`}>{hoodBack}</g>}
          {drawArm(-facing, 'ab', true)}
          {leg(-1)}
          {leg(1)}
          <g transform={`translate(0 ${sy}) scale(1 ${sh}) translate(0 ${-sy})`}>
            {torso}
            {labCoat}
            {blazerEl}
            {hoodRim}
            {scarf && (
              <g>
                <rect x={-31} y={sy - 16} width={62} height={18} rx={9} fill={scarf} />
                <rect x={8} y={sy - 4} width={14} height={34} rx={6} fill={dark(scarf, 0.12)} />
              </g>
            )}
          </g>
          <g transform={`rotate(${headTilt} 0 ${headY + 40})`}>
            {hair === 'pony' || hair === 'bob' ? hairBack() : null}
            {/* neck */}
            <rect x={-9} y={headY + 38} width={18} height={18} rx={6} fill={dark(SKIN, 0.2)} />
            {/* head */}
            <ellipse cx={0} cy={headY} rx={R} ry={R - 1} fill={SKIN} />
            <ellipse cx={0} cy={headY} rx={R} ry={R - 1} fill={statue ? 'url(#statueG)' : 'url(#headG)'} />
            {/* rim light + soft cheek bounce */}
            <path d={`M ${facing * 20} ${headY - 45} A ${R} ${R} 0 0 ${facing > 0 ? 1 : 0} ${facing * 45} ${headY + 22}`} stroke="#ffe2b8" strokeOpacity={statue ? 0.6 : 0.32} strokeWidth={4} fill="none" strokeLinecap="round" />
            <ellipse cx={-facing * 14} cy={headY - 26} rx={14} ry={8} fill={skinHi} opacity={statue ? 0.5 : 0.35} transform={`rotate(-25 ${-facing * 14} ${headY - 26})`} />
            {hairFront()}
            {eyeEl(-19)}
            {eyeEl(19)}
            {brows()}
            {nose()}
            {(blush ?? (dress || eyes === 'hearts')) && (
              <>
                <ellipse cx={-31 + turn} cy={headY + 15} rx={9.5} ry={5.5} fill="#ff6f8e" opacity={0.42} />
                <ellipse cx={31 + turn} cy={headY + 15} rx={9.5} ry={5.5} fill="#ff6f8e" opacity={0.42} />
              </>
            )}
            {mouthEl()}
            {earrings && [-1, 1].map((k) => (
              <g key={k}>
                <circle cx={k * (R - 2)} cy={headY + 16} r={3} fill={earrings} />
                <circle cx={k * (R - 2)} cy={headY + 25 + Math.sin(t / 8 + k) * 1.5} r={5} fill={earrings} stroke={dark(earrings, 0.3)} strokeWidth={1.2} />
              </g>
            ))}
            {glasses && (
              <g>
                {[-19, 19].map((dx) => (
                  <rect key={dx} x={dx + turn - 19} y={headY - 21} width={38} height={33} rx={11} fill="#9fd8ff" fillOpacity={0.1} stroke="#e8c66a" strokeWidth={3.2} />
                ))}
                <path d={`M ${turn - 1} ${headY - 7} q ${1} -4 ${2} 0`} stroke="#e8c66a" strokeWidth={3} fill="none" />
                <path d={`M ${turn - 34} ${headY - 18} l 8 -2 M ${turn + 26} ${headY - 20} l 8 2`} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
              </g>
            )}
            {old && !dress && hair !== 'wavy' && (
              <g>
                <path d={`M ${-20 + turn} ${headY + 22} Q ${turn} ${headY + 14} ${20 + turn} ${headY + 22} Q ${10 + turn} ${headY + 28} ${turn} ${headY + 24} Q ${-10 + turn} ${headY + 28} ${-20 + turn} ${headY + 22} Z`} fill="#dcd8d0" />
                <path d={`M ${-30} ${headY - 10} q 4 3 8 0 M ${22} ${headY - 10} q 4 3 8 0`} stroke="#4b4660" strokeWidth={2} fill="none" />
              </g>
            )}
            {cap && (
              <g>
                <path d={`M ${-R - 2} ${headY - 12} Q 0 ${headY - R - 26} ${R + 2} ${headY - 12} Z`} fill={cap} />
                <path d={`M ${facing * 10} ${headY - 16} Q ${facing * 50} ${headY - 18} ${facing * 74} ${headY - 8} L ${facing * 10} ${headY - 6} Z`} fill={dark(cap, 0.2)} />
                <circle cx={0} cy={headY - R - 12} r={4} fill={dark(cap, 0.25)} />
              </g>
            )}
            {helmet && (
              <g>
                <path d={`M ${-R + 2} ${headY - 12} Q ${-R} ${headY - R - 24} 0 ${headY - R - 24} Q ${R} ${headY - R - 24} ${R - 2} ${headY - 12} Z`} fill={helmet} />
                <rect x={-R - 10} y={headY - 16} width={2 * R + 20} height={10} rx={5} fill={dark(helmet, 0.15)} />
                <path d={`M -8 ${headY - R - 22} L -8 ${headY - 16} M 8 ${headY - R - 22} L 8 ${headY - 16}`} stroke={dark(helmet, 0.12)} strokeWidth={4} />
                <path d={`M ${-R + 12} ${headY - 30} Q ${-R + 14} ${headY - R - 12} -16 ${headY - R - 18}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={4} fill="none" strokeLinecap="round" />
              </g>
            )}
            {crown && (
              <g transform={`translate(0 ${headY - R - 18})`}>
                <path d="M -34 22 L -38 -16 L -18 4 L 0 -26 L 18 4 L 38 -16 L 34 22 Z" fill="#f5b82e" stroke="#c98a12" strokeWidth={3} strokeLinejoin="round" />
                <rect x={-34} y={14} width={68} height={10} rx={3} fill="#e0a21e" />
                <circle cx={0} cy={6} r={5.5} fill="#e2453a" />
                <circle cx={-20} cy={12} r={3.5} fill="#4f7fc9" />
                <circle cx={20} cy={12} r={3.5} fill="#5fb36b" />
                {[-38, 0, 38].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -26 : -16} r={4} fill="#ffe08a" />)}
                <path d="M -26 -2 L -22 16" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" />
              </g>
            )}
            {sweat && (
              <path
                d={`M ${-facing * 46} ${headY - 30 + ((t * 1.5) % 30)} q -7 12 0 16 q 7 -4 0 -16 Z`}
                fill="#8fd4ff"
                opacity={smooth(Math.max(0, 1 - ((t * 1.5) % 30) / 36))}
              />
            )}
          </g>
          {drawArm(facing, 'af', false)}
          {holdItem()}
          {batEl()}
        </g>
      </g>
    </g>
  );
};

// deterministic random
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const WOMAN_COLORS = ['#e8a33d', '#4fa3a5', '#c95f7d', '#7c6fd6', '#e07a4f', '#5fb36b', '#d9c25a', '#4f7fc9', '#b55fb3', '#f0eadf'];
export const HAIR_TINTS = ['#5a3420', '#e2b25a', '#2a2535', '#8a3b22', '#3a2418', '#c97a3a', '#2a2535', '#6b2f4a'];
export const WOMAN_HAIR: Hair[] = ['bun', 'pony', 'long', 'bob', 'curly', 'afro', 'long', 'pony'];

export const Woman: React.FC<Omit<PersonProps, 'hair' | 'dress' | 'shirt'> & { seed: number; shirt?: string; hair?: Hair; dress?: boolean }> = ({ seed, shirt, hair, dress, ...p }) => (
  <Person
    {...p}
    shirt={shirt ?? WOMAN_COLORS[Math.floor(rnd(seed) * WOMAN_COLORS.length)]}
    hair={hair ?? WOMAN_HAIR[Math.floor(rnd(seed + 3) * WOMAN_HAIR.length)]}
    dress={dress ?? rnd(seed + 7) > 0.45}
    hairTint={HAIR_TINTS[Math.floor(rnd(seed + 13) * HAIR_TINTS.length)]}
    pants={p.pants ?? (rnd(seed + 21) > 0.5 ? '#2f3a5a' : '#3a2f3f')}
    phase={seed}
  />
);

export const Hero: React.FC<Omit<PersonProps, 'hair' | 'shirt'> & { shirt?: string }> = (p) => (
  <Person hair={p.old ? 'grey' : 'spiky'} shirt="#e0342a" hoodie={!p.old} pants={p.old ? '#3a3a48' : '#2a3350'} {...p} />
);

// Quantum Capital hosts. Nika: copper wavy hair, emerald top, gold earrings. Max: dark quiff, navy blazer, glasses.
export const Nika: React.FC<Omit<PersonProps, 'hair' | 'shirt'> & { shirt?: string; age60?: boolean }> = ({ age60, ...p }) => (
  <Person hair="wavy" hairTint={age60 ? '#d9d4cc' : '#b4532a'} shirt="#1f9e7a" pants="#2a2540" earrings="#f2c14e" blush phase={4} {...p} />
);
export const Max: React.FC<Omit<PersonProps, 'hair' | 'shirt'> & { shirt?: string; age60?: boolean }> = ({ age60, ...p }) => (
  <Person hair="quiff" hairTint={age60 ? '#cfcac2' : '#45302a'} shirt="#f4f1ea" blazer="#2c3e74" pants="#23283a" glasses watch phase={1} {...p} />
);
