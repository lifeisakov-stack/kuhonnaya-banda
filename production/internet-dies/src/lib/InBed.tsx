import React from 'react';
import { Hero } from './Person';
import { Bed, FONT } from './World';

// a real person lying in bed: the hero rig rotated onto the pillow, blanket shaped over the body and breathing
export const InBed: React.FC<{ f: number; x: number; y: number; eyes?: 'closed' | 'normal' | 'wide'; snore?: boolean }> = ({ f, x, y, eyes = 'closed', snore }) => {
  const br = Math.sin(f / 22) * 3; // breathing
  const awake = eyes !== 'closed';
  const bx = x;
  const by = y;
  return (
    <g>
      <Bed x={bx} y={by} noBlanket />
      {/* head resting on the pillow, slightly tilted, facing the viewer (body is under the blanket) */}
      <defs>
        <clipPath id={`bedHead${bx}`}>
          <circle cx={bx + 100} cy={by - 116} r={64} />
        </clipPath>
      </defs>
      <g clipPath={`url(#bedHead${bx})`}>
        <g transform={`translate(${bx + 100} ${by - 112}) rotate(-14)`}>
          <Hero x={0} y={159} frame={awake ? f : 7} scale={0.62} eyes={eyes} mouth={awake ? (eyes === 'wide' ? 'o' : 'flat') : snore ? 'o' : 'flat'} look={0.3} bob={false} />
        </g>
      </g>
      {/* blanket over the body: shoulder bump, hips, feet; folded hem at the chin; breathing */}
      <path
        d={`M ${bx + 132} ${by - 70} Q ${bx + 136} ${by - 112 - br} ${bx + 190} ${by - 112 - br} Q ${bx + 270} ${by - 110 - br * 0.6} ${bx + 320} ${by - 98} Q ${bx + 380} ${by - 90} ${bx + 420} ${by - 100} Q ${bx + 452} ${by - 104} ${bx + 470} ${by - 86} L ${bx + 476} ${by - 30} Q ${bx + 300} ${by - 22} ${bx + 126} ${by - 30} Z`}
        fill="#3a7f8c"
      />
      <path d={`M ${bx + 132} ${by - 70} Q ${bx + 136} ${by - 112 - br} ${bx + 190} ${by - 112 - br} L ${bx + 192} ${by - 30} L ${bx + 126} ${by - 30} Z`} fill="#fff" opacity={0.22} />
      <path d={`M ${bx + 190} ${by - 112 - br} L ${bx + 192} ${by - 30}`} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />
      <path d={`M ${bx + 270} ${by - 106} q 18 34 8 72 M ${bx + 390} ${by - 92} q 14 28 6 58`} stroke="#000" strokeOpacity={0.16} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M ${bx + 200} ${by - 108 - br} Q ${bx + 260} ${by - 114 - br} ${bx + 320} ${by - 100}`} stroke="#fff" strokeOpacity={0.15} strokeWidth={4} fill="none" />
      {/* arm lying on top of the blanket */}
      <path d={`M ${bx + 196} ${by - 98 - br} Q ${bx + 226} ${by - 104 - br} ${bx + 252} ${by - 104 - br * 0.8}`} stroke="#d9342a" strokeWidth={14} strokeLinecap="round" fill="none" />
      <ellipse cx={bx + 262} cy={by - 104 - br * 0.8} rx={11} ry={8.5} fill="#15131c" />
      {snore &&
        [0, 1, 2].map((i) => {
          const k = ((f + i * 20) % 60) / 60;
          return (
            <text key={i} x={bx + 130 + k * 120 + Math.sin(k * 6) * 10} y={by - 190 - k * 140} fontFamily={FONT} fontWeight={900} fontSize={40 + k * 30} fill="#fff" opacity={Math.sin(k * Math.PI)}>
              Z
            </text>
          );
        })}
    </g>
  );
};

