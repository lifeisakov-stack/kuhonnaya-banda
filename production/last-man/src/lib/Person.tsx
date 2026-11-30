import React from 'react';

export type Hair = 'spiky' | 'bun' | 'pony' | 'long' | 'bob' | 'curly' | 'none' | 'grey' | 'afro';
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
  holding?: 'cup' | 'phone' | 'clipboard' | 'coffee' | 'sign' | 'none';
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
};

const SKIN0 = '#15131c';
const K = 1.25; // global character size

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
}) => {
  const SKIN = skin ?? SKIN0;
  const pantsC = pants ?? SKIN;
  const t = frame + phase * 37;
  const speed = run ? 0.42 : 0.26;
  const cyc = walk ? Math.sin(t * speed * walk) : 0;
  const legSwing = (run ? 38 : 24) * cyc;
  const bobY = walk ? -Math.abs(Math.sin(t * speed * walk)) * (run ? 12 : 6) : bob ? Math.sin(t / 22) * 1.6 : 0;
  // blink every ~3.3s
  const blinkCycle = (t + phase * 91) % 100;
  const blinking = blinkCycle < 4;
  const pupil = look ?? facing * 0.4;
  const lean = run ? 10 * facing : 0;

  const hipY = -78;
  const shoulderY = -150;
  const headY = -205;
  const legLen = 78;

  const leg = (ang: number, k: number) => {
    const a = (ang * Math.PI) / 180;
    const kneeX = Math.sin(a) * legLen * 0.5;
    const kneeY = hipY + Math.cos(a) * legLen * 0.5;
    const back = run && ang * facing < 0 ? 18 : 0;
    const footX = kneeX + Math.sin(a - (back * facing * Math.PI) / 180) * legLen * 0.5;
    const footY = kneeY + Math.cos(a) * legLen * 0.5;
    return (
      <g key={k}>
        <polyline
          points={`${k * 9},${hipY} ${kneeX + k * 9},${kneeY} ${footX + k * 9},${footY}`}
          fill="none"
          stroke={pantsC}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d={`M ${footX + k * 9 - 9} ${footY + 5} Q ${footX + k * 9 - 9} ${footY - 7} ${footX + k * 9 + facing * 4} ${footY - 6} Q ${footX + k * 9 + facing * 18} ${footY - 4} ${footX + k * 9 + facing * 18} ${footY + 5} Z`} fill={pants === undefined ? '#0d0c12' : '#1a1822'} />
      </g>
    );
  };

  const armPath = (side: number): [number, number, number, number] => {
    // returns elbow x,y and hand x,y relative to shoulder
    const swing = walk ? -cyc * (run ? 40 : 22) * side : 0;
    const s = side; // -1 left (back), 1 right (front)
    switch (arms) {
      case 'up':
        return [s * 22, -30, s * 30, -68];
      case 'cheer':
        return [s * 30, -24, s * 44, -62 + Math.sin(t / 4) * 6];
      case 'wave':
        return s === facing ? [s * 32, -26, s * 40 + Math.sin(t / 3) * 10, -64] : [s * 8, 36, s * 10, 72];
      case 'hold':
        return s === facing ? [s * 22, 34, s * 46, 30] : [s * 8, 36, s * 10, 72];
      case 'point':
        return s === facing ? [s * 40, 6, s * 78, -4] : [s * 8, 36, s * 10, 72];
      case 'forward':
        return [facing * 36 + s * 4, 4, facing * 74 + s * 6, -2 + Math.sin(t / 3 + s) * 5];
      case 'bat':
        return s === facing ? [s * 28, 10, s * 40, -14] : [s * 18, 22, facing * 34, -6];
      case 'hips':
        return [s * 30, 30, s * 12, 58];
      case 'run': {
        const a = ((swing * 1.6 + 0) * Math.PI) / 180;
        return [Math.sin(a) * 32, 30, Math.sin(a) * 34 + facing * 22, 40];
      }
      default: {
        const a = (swing * Math.PI) / 180;
        return [s * 8 + Math.sin(a) * 30, 36, s * 10 + Math.sin(a) * 58, 72 - Math.abs(Math.sin(a)) * 8];
      }
    }
  };

  const drawArm = (side: number, k: string) => {
    const [ex, ey, hx, hy] = armPath(side);
    const sx = side * 22;
    return (
      <g key={k}>
        <polyline
          points={`${sx},${shoulderY + 8} ${sx + ex},${shoulderY + 8 + ey} ${sx + hx},${shoulderY + 8 + hy}`}
          fill="none"
          stroke={coat ? '#f2efe8' : hoodie ? shirt : SKIN}
          strokeWidth={hoodie || coat ? 13 : 10}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={sx + hx} cy={shoulderY + 8 + hy} r={8.5} fill={SKIN} />
      </g>
    );
  };

  const handFront = (() => {
    const [, , hx, hy] = armPath(facing);
    return [facing * 22 + hx, shoulderY + 8 + hy];
  })();

  const eyeEl = (dx: number) => {
    const cx = dx;
    const cy = headY - 4;
    if (eyes === 'closed' || eyes === 'sleep' || blinking) {
      return <path key={dx} d={`M ${cx - 11} ${cy} Q ${cx} ${cy + 8} ${cx + 11} ${cy}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
    if (eyes === 'hearts') {
      const pk = 1 + Math.abs(Math.sin(t / 5)) * 0.18;
      return (
        <g key={dx} transform={`translate(${cx} ${cy}) scale(${pk}) translate(${-cx} ${-cy})`}>
          <path
            d={`M ${cx} ${cy + 12} C ${cx - 20} ${cy - 2}, ${cx - 10} ${cy - 18}, ${cx} ${cy - 6} C ${cx + 10} ${cy - 18}, ${cx + 20} ${cy - 2}, ${cx} ${cy + 12} Z`}
            fill="url(#heartG)"
          />
          <ellipse cx={cx - 6} cy={cy - 6} rx={3.5} ry={2.5} fill="#fff" opacity={0.8} />
        </g>
      );
    }
    const w = eyes === 'wide' ? 15 : 12.5;
    const h = eyes === 'wide' ? 18 : 15.5;
    const pr = eyes === 'wide' ? 4.5 : 6.5;
    const px = cx + pupil * 5;
    const py = cy + 2 + (eyes === 'angry' ? 2 : 0);
    return (
      <g key={dx}>
        <ellipse cx={cx} cy={cy} rx={w} ry={h} fill="url(#eyeG)" />
        <circle cx={px} cy={py} r={pr} fill="#0b0a10" />
        <circle cx={px - pr * 0.45} cy={py - pr * 0.5} r={pr * 0.42} fill="#fff" />
        {eyes === 'angry' && <rect x={cx - 17} y={cy - 22} width={34} height={12} fill={SKIN} transform={`rotate(${dx < 0 ? 20 : -20} ${cx} ${cy - 14})`} />}
      </g>
    );
  };

  const brows = () => {
    if (eyes === 'hearts' || eyes === 'sleep') return null;
    const worried = mouth === 'sad' || eyes === 'wide';
    const lift = eyes === 'wide' ? -8 : 0;
    return [-18, 18].map((dx) => {
      const inner = dx < 0 ? dx + 9 : dx - 9;
      const outer = dx < 0 ? dx - 11 : dx + 11;
      const yIn = headY - 26 + lift + (eyes === 'angry' ? 9 : worried ? -5 : 0);
      const yOut = headY - 26 + lift + (eyes === 'angry' ? -3 : worried ? 3 : -1);
      return <path key={dx} d={`M ${outer} ${yOut} Q ${(inner + outer) / 2} ${Math.min(yIn, yOut) - 4} ${inner} ${yIn}`} stroke="#3a3648" strokeWidth={4} fill="none" strokeLinecap="round" />;
    });
  };

  const mouthEl = () => {
    const my = headY + 24;
    const mx = pupil * 4;
    switch (mouth) {
      case 'o':
        return <g><ellipse cx={mx} cy={my + 3} rx={8} ry={11} fill="#fff" /><ellipse cx={mx} cy={my + 7} rx={5} ry={5} fill="#ff6f7e" /></g>;
      case 'flat':
        return <line x1={mx - 9} y1={my} x2={mx + 9} y2={my} stroke="#fff" strokeWidth={4} strokeLinecap="round" />;
      case 'sad':
        return <path d={`M ${mx - 10} ${my + 5} Q ${mx} ${my - 5} ${mx + 10} ${my + 5}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />;
      case 'grin':
        return <g><path d={`M ${mx - 16} ${my - 3} Q ${mx} ${my + 20} ${mx + 16} ${my - 3} Z`} fill="#fff" /><path d={`M ${mx - 7} ${my + 7} Q ${mx} ${my + 2} ${mx + 7} ${my + 7} Q ${mx} ${my + 13} ${mx - 7} ${my + 7} Z`} fill="#ff6f7e" /></g>;
      case 'none':
        return null;
      default:
        return <path d={`M ${mx - 10} ${my - 2} Q ${mx} ${my + 8} ${mx + 10} ${my - 2}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />;
    }
  };

  const hairColor = old || hair === 'grey' ? '#d9d6d0' : hairTint ?? SKIN;
  const hairBack = () => {
    switch (hair) {
      case 'long':
        return <path d={`M -44 ${headY - 6} Q -50 ${headY + 60} -36 ${headY + 70} L 36 ${headY + 70} Q 50 ${headY + 60} 44 ${headY - 6} Z`} fill={hairColor} />;
      case 'pony':
        return <ellipse cx={-facing * 44} cy={headY + 4} rx={14} ry={30} fill={hairColor} transform={`rotate(${facing * 20} ${-facing * 44} ${headY + 4})`} />;
      case 'bob':
        return <path d={`M -48 ${headY - 6} Q -52 ${headY + 34} -40 ${headY + 40} L 40 ${headY + 40} Q 52 ${headY + 34} 48 ${headY - 6} Z`} fill={hairColor} />;
      default:
        return null;
    }
  };
  const hairFront = () => {
    switch (hair) {
      case 'spiky': {
        const pts: string[] = [];
        const n = 7;
        for (let i = 0; i <= n; i++) {
          const a = Math.PI + (i / n) * Math.PI;
          const r = i % 2 === 0 ? 40 : 62;
          pts.push(`${Math.cos(a) * r},${headY + Math.sin(a) * r - 6}`);
        }
        return <polygon points={pts.join(' ')} fill={hairColor} />;
      }
      case 'bun':
        return <circle cx={0} cy={headY - 48} r={19} fill={hairColor} />;
      case 'curly':
        return (
          <g fill={hairColor}>
            {[-34, -18, 0, 18, 34].map((d, i) => (
              <circle key={i} cx={d} cy={headY - 34 + Math.abs(d) * 0.35} r={16} />
            ))}
          </g>
        );
      case 'afro':
        return <circle cx={0} cy={headY - 12} r={60} fill={hairColor} />;
      case 'grey':
        return <path d={`M -44 ${headY - 2} Q -40 ${headY - 50} 0 ${headY - 48} Q 40 ${headY - 50} 44 ${headY - 2} Q 30 ${headY - 30} 0 ${headY - 32} Q -30 ${headY - 30} -44 ${headY - 2}`} fill={hairColor} />;
      default:
        return null;
    }
  };

  const torsoShape = dress ? (
    <path d={`M -26 ${shoulderY - 8} Q 0 ${shoulderY - 14} 26 ${shoulderY - 8} L 44 ${hipY + 28} Q 0 ${hipY + 36} -44 ${hipY + 28} Z`} />
  ) : (
    <rect x={-31} y={shoulderY - 10} width={62} height={hipY - shoulderY + (hoodie ? 26 : 18)} rx={hoodie ? 20 : 16} />
  );
  const torso = (
    <g>
      <g fill={shirt}>{torsoShape}</g>
      <g fill="url(#shadeV)">{torsoShape}</g>
      <g fill="url(#rimL)" opacity={0.9}>{torsoShape}</g>
      {hoodie && (
        <g>
          <path d={`M -20 ${hipY - 8} L 20 ${hipY - 8} L 24 ${hipY + 12} L -24 ${hipY + 12} Z`} fill="#000" opacity={0.14} />
          <line x1={-9} y1={shoulderY} x2={-11} y2={shoulderY + 34} stroke="#f4efe6" strokeWidth={3} strokeLinecap="round" />
          <line x1={9} y1={shoulderY} x2={11} y2={shoulderY + 34} stroke="#f4efe6" strokeWidth={3} strokeLinecap="round" />
          <circle cx={-11} cy={shoulderY + 36} r={3} fill="#f4efe6" />
          <circle cx={11} cy={shoulderY + 36} r={3} fill="#f4efe6" />
        </g>
      )}
    </g>
  );

  const holdItem = () => {
    const [hx, hy] = handFront;
    switch (holding) {
      case 'cup':
        return <path d={`M ${hx - 9} ${hy - 22} L ${hx + 9} ${hy - 22} L ${hx + 7} ${hy + 2} L ${hx - 7} ${hy + 2} Z`} fill="#f4f1ea" />;
      case 'coffee':
        return (
          <g>
            <rect x={hx - 11} y={hy - 26} width={22} height={28} rx={4} fill="#f4f1ea" />
            <path d={`M ${hx - 4} ${hy - 32} q 4 -8 0 -16 M ${hx + 4} ${hy - 32} q 4 -8 0 -16`} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} fill="none" />
          </g>
        );
      case 'phone':
        return <rect x={hx - 8} y={hy - 26} width={16} height={28} rx={3} fill="#2b2b38" stroke="#7fd3ff" strokeWidth={2} />;
      case 'clipboard':
        return (
          <g>
            <rect x={hx - 18} y={hy - 40} width={36} height={46} rx={4} fill="#c9935a" />
            <rect x={hx - 13} y={hy - 34} width={26} height={36} fill="#fff" />
            <line x1={hx - 8} y1={hy - 24} x2={hx + 8} y2={hy - 24} stroke="#999" strokeWidth={2} />
            <line x1={hx - 8} y1={hy - 16} x2={hx + 8} y2={hy - 16} stroke="#999" strokeWidth={2} />
          </g>
        );
      default:
        return null;
    }
  };

  const batEl = () => {
    if (arms !== 'bat') return null;
    const [hx, hy] = handFront;
    return <line x1={hx} y1={hy} x2={hx + facing * 30} y2={hy - 90} stroke="#c89a5b" strokeWidth={12} strokeLinecap="round" />;
  };

  return (
    <g opacity={opacity}>
    <ellipse cx={x} cy={y + 4 * scale * K} rx={(walk ? 30 - Math.abs(bobY) : 34) * scale * K} ry={8 * scale * K} fill="#000" opacity={0.28} />
    <g transform={`translate(${x} ${y + bobY * scale * K}) scale(${scale * K} ${scale * K})`}>
      <g transform={`rotate(${lean} 0 ${hipY})`}>
        <g>
          {/* back arm */}
          {drawArm(-facing, 'ab')}
          {leg(-legSwing, -1)}
          {leg(legSwing, 1)}
          {torso}
          {coat && <path d={`M -32 ${shoulderY - 8} L 32 ${shoulderY - 8} L 38 ${hipY + 40} L -38 ${hipY + 40} Z`} fill="#f2efe8" />}
          {coat && <line x1={0} y1={shoulderY - 4} x2={0} y2={hipY + 40} stroke="#cfcac0" strokeWidth={3} />}
          {scarf && <rect x={-30} y={shoulderY - 14} width={60} height={18} rx={8} fill={scarf} />}
          <g transform={`translate(0 ${headY}) scale(1.14) translate(0 ${-headY})`}>{hairBack()}</g>
          {hoodie && <path d={`M -46 ${shoulderY + 4} Q -58 ${headY - 10} 0 ${headY - 56} Q 58 ${headY - 10} 46 ${shoulderY + 4} Z`} fill={shirt} />}
          {hoodie && <path d={`M -46 ${shoulderY + 4} Q -58 ${headY - 10} 0 ${headY - 56} Q 58 ${headY - 10} 46 ${shoulderY + 4} Z`} fill="url(#shadeV)" />}
          <circle cx={0} cy={headY} r={50} fill={SKIN} />
          {SKIN === SKIN0 && <circle cx={0} cy={headY} r={50} fill="url(#headG)" />}
          <path d={`M ${facing * 22} ${headY - 45} A 50 50 0 0 ${facing > 0 ? 1 : 0} ${facing * 44} ${headY + 24}`} stroke="#ffe2b8" strokeOpacity={0.35} strokeWidth={4} fill="none" strokeLinecap="round" />
          <g transform={`translate(0 ${headY}) scale(1.14) translate(0 ${-headY})`}>{hairFront()}</g>
          {eyeEl(-19)}
          {eyeEl(19)}
          {brows()}
          {(blush ?? (dress || eyes === 'hearts')) && <><ellipse cx={-30} cy={headY + 14} rx={9} ry={5} fill="#ff6f8e" opacity={0.45} /><ellipse cx={30} cy={headY + 14} rx={9} ry={5} fill="#ff6f8e" opacity={0.45} /></>}
          {mouthEl()}
          {old && <path d={`M -16 ${headY + 34} Q 0 ${headY + 56} 16 ${headY + 34}`} fill="#d9d6d0" />}
          {cap && <path d={`M -42 ${headY - 14} Q 0 ${headY - 66} 42 ${headY - 14} Z M ${facing * 20} ${headY - 16} L ${facing * 62} ${headY - 10} L ${facing * 20} ${headY - 8} Z`} fill={cap} />}
          {helmet && <path d={`M -48 ${headY - 8} Q 0 ${headY - 72} 48 ${headY - 8} Z`} fill={helmet} />}
          {crown && (
            <g transform={`translate(0 ${headY - 58})`}>
              <path d="M -32 22 L -36 -14 L -18 4 L 0 -22 L 18 4 L 36 -14 L 32 22 Z" fill="#f5b82e" stroke="#c98a12" strokeWidth={3} />
              <circle cx={0} cy={8} r={5} fill="#e2453a" />
            </g>
          )}
          {sweat && <path d={`M ${-facing * 44} ${headY - 30 + ((t * 1.5) % 30)} q -7 12 0 16 q 7 -4 0 -16 Z`} fill="#8fd4ff" opacity={1 - ((t * 1.5) % 30) / 40} />}
          {drawArm(facing, 'af')}
          {holdItem()}
          {batEl()}
        </g>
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
export const HAIR_TINTS = ['#5a3420', '#e2b25a', '#1c1a22', '#8a3b22', '#3a2418', '#c97a3a', '#1c1a22', '#6b2f4a'];
export const WOMAN_HAIR: Hair[] = ['bun', 'pony', 'long', 'bob', 'curly', 'afro', 'long', 'pony'];

export const Woman: React.FC<Omit<PersonProps, 'hair' | 'dress' | 'shirt'> & { seed: number; shirt?: string; hair?: Hair; dress?: boolean }> = ({ seed, shirt, hair, dress, ...p }) => (
  <Person
    {...p}
    shirt={shirt ?? WOMAN_COLORS[Math.floor(rnd(seed) * WOMAN_COLORS.length)]}
    hair={hair ?? WOMAN_HAIR[Math.floor(rnd(seed + 3) * WOMAN_HAIR.length)]}
    dress={dress ?? rnd(seed + 7) > 0.45}
    hairTint={HAIR_TINTS[Math.floor(rnd(seed + 13) * HAIR_TINTS.length)]}
    phase={seed}
  />
);

export const Hero: React.FC<Omit<PersonProps, 'hair' | 'shirt'> & { shirt?: string }> = (p) => <Person hair={p.old ? 'grey' : 'spiky'} shirt="#e0342a" hoodie={!p.old} {...p} />;
