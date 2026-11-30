// Props: hand-held items and scene objects, all drawn centred at (x, y) and scaled by s.
import React from 'react';
import { INK, PAL, ink, rnd } from './core';

export const Bundle: React.FC<{ x: number; y: number; w?: number; h?: number; dirty?: boolean }> = ({ x, y, w = 60, h = 16, dirty }) => (
  <g>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} fill={dirty ? '#8a8a5a' : PAL.cash} {...ink(2)} />
    <rect x={x - w / 2 + 3} y={y - h / 2 + 3} width={w - 6} height={h - 6} fill="none" stroke={PAL.cashD} strokeWidth={1.2} />
    <rect x={x - 5} y={y - h / 2} width={10} height={h} fill={dirty ? '#7a6a4a' : '#e9dfc0'} {...ink(1.4)} />
    {dirty && <path d={`M${x - w / 2 + 6} ${y - 2} q8 4 16 -1 M${x + 10} ${y + 3} q6 -3 14 1`} stroke="#4a3a20" strokeWidth={2} fill="none" />}
  </g>
);

// a pile of cash bundles (pyramid stack)
export const CashStack: React.FC<{ x: number; y: number; s?: number; rows?: number; dirty?: boolean; seed?: number }> = ({ x, y, s = 1, rows = 5, dirty, seed = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: rows }).flatMap((_, r) =>
      Array.from({ length: rows - r }).map((__, c) => {
        const bx = (c - (rows - r - 1) / 2) * 62 + (rnd(r * 9 + c + seed) - 0.5) * 6;
        const by = -r * 17 - 8;
        return <Bundle key={`${r}-${c}`} x={bx} y={by} dirty={dirty} />;
      })
    )}
  </g>
);

export const Item: React.FC<{ k: string; x: number; y: number; s?: number; f?: number; face?: number; o?: Record<string, unknown> }> = ({ k, x, y, s = 1, f = 0, face = 1 }) => {
  const g = (el: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{el}</g>;
  switch (k) {
    case 'box':
      return g(<g><path d="M-48 -30 L48 -30 L48 34 L-48 34 Z" fill="#b8915e" {...ink(3)} /><path d="M-48 -30 L-36 -44 L58 -44 L48 -30 M48 -30 L58 -44 L58 20 L48 34" fill="#9a7748" {...ink(3)} /><path d="M-10 -30 V34" stroke="#d9c49a" strokeWidth={10} /><path d="M-10 -30 V34" fill="none" {...ink(1.2)} /></g>);
    case 'openbox':
      return g(<g><path d="M-120 -60 L120 -60 L120 70 L-120 70 Z" fill="#a8824f" {...ink(3.5)} /><path d="M-120 -60 L-160 -110 L-40 -110 L0 -60 M120 -60 L160 -110 L40 -110 L0 -60" fill="#c49c66" {...ink(3)} />
        {Array.from({ length: 12 }).map((_, i) => <Bundle key={i} x={-80 + (i % 4) * 54} y={-50 + Math.floor(i / 4) * 18 - (i % 2) * 4} w={54} h={15} />)}</g>);
    case 'cash':
      return g(<g><Bundle x={0} y={0} /><Bundle x={4} y={-14} /></g>);
    case 'dirtycash':
      return g(<g>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-50 + i * 22} ${-10 + (i % 2) * 14} l40 -8 l6 26 l-40 8 z`} fill="#8d8a5c" {...ink(2)} />)}<path d="M-40 10 q10 6 20 0 M10 -6 q8 6 18 0" stroke="#3a3020" strokeWidth={3} fill="none" /></g>);
    case 'dirtybag':
    case 'bag':
      return g(<g><path d="M-40 -10 Q-44 -34 -20 -38 L20 -38 Q44 -34 40 -10 L46 30 Q0 44 -46 30 Z" fill={k === 'bag' ? '#a83a32' : '#7a6a4a'} {...ink(3)} /><path d="M-18 -38 Q0 -62 18 -38" fill="none" {...ink(4)} /><path d="M-30 0 L30 0" stroke="#3a3020" strokeWidth={2} />{k === 'dirtybag' && <text x={0} y={22} textAnchor="middle" fontSize={30} fontWeight={900} fill="#3a3020" fontFamily="sans-serif">$</text>}</g>);
    case 'hockeybag':
      return g(<g><rect x={-70} y={-26} width={140} height={60} rx={26} fill="#2f3a52" {...ink(3)} /><path d="M-30 -26 Q0 -50 30 -26" fill="none" {...ink(4)} /><path d="M-66 4 H66" stroke="#c9c3b8" strokeWidth={4} /></g>);
    case 'briefcase':
      return g(<g><rect x={-36} y={-6} width={72} height={50} rx={5} fill="#5c3d25" {...ink(3)} /><path d="M-12 -6 V-16 H12 V-6" fill="none" {...ink(3)} /><path d="M-36 14 H36" {...ink(2)} /></g>);
    case 'bags':
      return g(<g><path d="M-50 -20 H-6 L-2 40 H-54 Z" fill="#c9a24a" {...ink(3)} /><path d="M-40 -20 q12 -22 24 0" fill="none" {...ink(3)} /><path d="M2 -14 H46 L50 40 H-2 Z" fill="#a8463a" {...ink(3)} /><path d="M12 -14 q12 -22 24 0" fill="none" {...ink(3)} /><Bundle x={-28} y={-24} w={40} h={12} /></g>);
    case 'cheque':
      return g(<g><rect x={-110} y={-40} width={220} height={80} rx={4} fill="#efe7cf" {...ink(3)} /><path d="M-90 -18 H40 M-90 4 H90 M30 26 H90" stroke={INK} strokeWidth={2} opacity={0.5} /><text x={-90} y={30} fontSize={26} fontWeight={800} fill={INK} fontFamily="sans-serif">$</text></g>);
    case 'paper':
      return g(<g transform="rotate(-8)"><rect x={-26} y={-34} width={52} height={68} fill="#f1ead6" {...ink(2.5)} /><path d="M-16 -18 H16 M-16 -6 H16 M-16 6 H10 M-16 18 H14" stroke={INK} strokeWidth={2} opacity={0.5} /></g>);
    case 'ledger':
      return g(<g><path d="M-44 -30 L0 -24 L44 -30 L44 30 L0 36 L-44 30 Z" fill="#efe7cf" {...ink(3)} /><path d="M0 -24 V36" {...ink(2)} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-36 ${-14 + i * 12} H-8 M8 ${-14 + i * 12} H36`} stroke={INK} strokeWidth={1.6} opacity={0.5} />)}</g>);
    case 'glowbook':
      return g(<g><ellipse cx={0} cy={0} rx={110} ry={80} fill="url(#glowG)" /><path d="M-44 -30 L0 -24 L44 -30 L44 30 L0 36 L-44 30 Z" fill="#f6f2c8" {...ink(3)} /><path d="M0 -24 V36" {...ink(2)} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-36 ${-14 + i * 12} H-8 M8 ${-14 + i * 12} H36`} stroke="#6a8a40" strokeWidth={2} />)}</g>);
    case 'magnifier':
      return g(<g><path d="M0 0 L22 -22" {...ink(7)} stroke="#4a3624" /><circle cx={34} cy={-34} r={20} fill="#cfe6ea" fillOpacity={0.45} {...ink(4)} /><path d="M26 -42 q6 -4 12 0" stroke="#fff" strokeWidth={3} fill="none" /></g>);
    case 'flashlight':
      return g(<g><path d={`M0 0 L${face * 120} -40 L${face * 120} 40 Z`} fill="#fff3c0" opacity={0.35} /><rect x={-14} y={-7} width={30} height={14} rx={3} fill="#3a3a3a" {...ink(2)} /></g>);
    case 'whistle':
      return g(<g><path d="M-8 -26 h22 v14 h-22 z" fill="#c9c3b8" {...ink(2)} />{[0, 1, 2].map((i) => <path key={i} d={`M${20 + i * 10} ${-40 - i * 6} l12 -8`} {...ink(3)} />)}</g>);
    case 'camera':
      return g(<g><rect x={-24} y={-36} width={48} height={32} rx={4} fill="#2a2a2a" {...ink(2)} /><circle cx={4} cy={-20} r={10} fill="#556" {...ink(2)} /></g>);
    case 'glass':
      return g(<g><path d="M-12 -40 H12 L8 -10 H-8 Z" fill="#dfe9ea" fillOpacity={0.7} {...ink(2.5)} /><path d="M-14 -10 q14 10 28 0" fill="#f2f2f2" {...ink(2)} /></g>);
    case 'chips':
      return g(<g>{[0, 1, 2, 3].map((c) => Array.from({ length: 6 - c }).map((_, i) => <ellipse key={`${c}-${i}`} cx={-60 + c * 40} cy={-i * 9} rx={18} ry={7} fill={['#b8463a', '#2f4f50', '#d8c070', '#3a3a3a'][c]} {...ink(1.8)} />))}</g>);
    case 'envelope':
      return g(<g><rect x={-30} y={-20} width={60} height={40} fill="#e6d6b0" {...ink(2.5)} /><path d="M-30 -20 L0 4 L30 -20" fill="none" {...ink(2)} /></g>);
    case 'qmark':
      return g(<text x={0} y={0} textAnchor="middle" fontSize={180} fontWeight={900} fill="#c4402e" stroke={INK} strokeWidth={5} fontFamily="Georgia, serif" paintOrder="stroke">?</text>);
    case 'arrow':
      return g(<g><path d="M-170 40 Q0 -120 170 30" fill="none" stroke="#e1b84a" strokeWidth={30} strokeLinecap="round" /><path d="M-170 40 Q0 -120 170 30" fill="none" {...ink(3)} opacity={0.6} /><path d="M140 -20 L210 40 L120 70 Z" fill="#7fa36a" {...ink(3)} /></g>);
    case 'bigx':
      return g(<g opacity={Math.min(1, f / 10)}><path d="M-160 -160 L160 160 M160 -160 L-160 160" stroke="#c4402e" strokeWidth={34} strokeLinecap="round" /></g>);
    case 'cashstacks':
      return <CashStack x={x} y={y} s={s} rows={5} />;
    case 'rubberbands':
      return g(<g>{Array.from({ length: 60 }).map((_, i) => <ellipse key={i} cx={(rnd(i) - 0.5) * 240} cy={(rnd(i + 50) - 0.5) * 110 - Math.abs(rnd(i + 9) - 0.5) * 60} rx={20} ry={11} fill="none" stroke={['#c08a4a', '#b8463a', '#d8b85a'][i % 3]} strokeWidth={3.5} transform={`rotate(${rnd(i + 3) * 180} ${(rnd(i) - 0.5) * 240} ${(rnd(i + 50) - 0.5) * 110})`} />)}</g>);
    case 'tally':
      return g(<g><path d="M-160 -100 L0 -90 L160 -100 L160 100 L0 110 L-160 100 Z" fill="#efe7cf" {...ink(3)} /><path d="M0 -90 V110" {...ink(2)} />{Array.from({ length: 40 }).map((_, i) => { const show = i < (f / 3); const col = i % 10, row = Math.floor(i / 10); const xx = (col < 5 ? -140 : 20) + (col % 5) * 22; return show ? <path key={i} d={`M${xx} ${-70 + row * 44} v30`} {...ink(3)} /> : null; })}</g>);
    case 'slips':
      return g(<g>{Array.from({ length: 9 }).map((_, i) => <g key={i} transform={`rotate(${(rnd(i) - 0.5) * 30} ${(i % 3 - 1) * 90} ${(Math.floor(i / 3) - 1) * 50})`}><rect x={(i % 3 - 1) * 90 - 45} y={(Math.floor(i / 3) - 1) * 50 - 26} width={90} height={52} fill="#efe7cf" {...ink(2)} /><path d={`M${(i % 3 - 1) * 90 - 32} ${(Math.floor(i / 3) - 1) * 50} h50`} stroke={INK} strokeWidth={2} opacity={0.4} /></g>)}</g>);
    case 'cuffs':
      return g(<g fill="none"><circle cx={-34} cy={0} r={26} stroke="#9a9a9a" strokeWidth={9} /><circle cx={34} cy={0} r={26} stroke="#9a9a9a" strokeWidth={9} /><circle cx={-34} cy={0} r={26} {...ink(2)} /><circle cx={34} cy={0} r={26} {...ink(2)} /><path d="M-8 0 h16" stroke="#7a7a7a" strokeWidth={6} /></g>);
    case 'rat': {
      const wig = Math.sin(f / 3) * 4;
      return <g transform={`translate(${x} ${y}) scale(${s * face} ${s})`}><path d={`M-40 0 q-40 ${-10 + wig} -70 6`} fill="none" stroke="#7a6a64" strokeWidth={4} /><ellipse cx={0} cy={-14} rx={40} ry={20} fill="#6e6a66" {...ink(2.6)} /><circle cx={34} cy={-20} r={14} fill="#6e6a66" {...ink(2.4)} /><circle cx={30} cy={-34} r={7} fill="#c99" {...ink(1.8)} /><circle cx={40} cy={-22} r={2.5} fill={INK} /></g>;
    }
    case 'puddle':
      return g(<ellipse cx={0} cy={0} rx={150} ry={20} fill="#3a4a50" opacity={0.6} />);
    case 'candle':
      return g(<g><ellipse cx={0} cy={-80} rx={90} ry={90} fill="url(#glow)" /><rect x={-10} y={-50} width={20} height={50} fill="#efe7cf" {...ink(2)} /><path d={`M0 -52 q${-6 + Math.sin(f / 3) * 2} -14 0 -26 q6 12 0 26`} fill="#f2b84a" /></g>);
    case 'pizzastack':
      return g(<g>{Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-70 + (rnd(i) - 0.5) * 14} y={-i * 22 - 22} width={140} height={22} fill="#d8c49a" {...ink(2.4)} />)}</g>);
    case 'sack':
      return g(<g><path d="M-40 0 Q-50 -60 -30 -90 L30 -90 Q50 -60 40 0 Z" fill="#e6dcc0" {...ink(3)} /><path d="M-30 -90 Q0 -110 30 -90" fill="none" {...ink(3)} /><path d="M-20 -40 h40" stroke={INK} strokeWidth={2} opacity={0.4} /></g>);
    case 'pen':
      return g(<g transform="rotate(-20)"><rect x={-60} y={-6} width={110} height={12} rx={4} fill="#3a6aa0" {...ink(2)} /><path d="M50 -6 L66 0 L50 6 Z" fill="#e6dfcc" {...ink(2)} /></g>);
    case 'signature':
      return g(<g><rect x={-200} y={-120} width={400} height={240} fill="#efe7cf" {...ink(3)} /><path d="M-160 -80 H160 M-160 -50 H120 M-160 -20 H150" stroke={INK} strokeWidth={2} opacity={0.4} /><path d="M-150 70 H150" {...ink(2)} /><path d={`M-130 60 q20 -40 40 0 t40 -10 t40 0`} fill="none" stroke="#2a3a7a" strokeWidth={4} strokeDasharray={400} strokeDashoffset={Math.max(0, 400 - f * 6)} /><g transform={`translate(${-60 + Math.min(f * 2, 130)} 40) rotate(30)`}><rect x={-8} y={-90} width={16} height={90} fill="#1a1a1a" {...ink(2)} /></g></g>);
    case 'papers':
      return g(<g>{Array.from({ length: 10 }).map((_, i) => { const px = (rnd(i) - 0.5) * 700 + Math.sin(f / 20 + i) * 30; const py = (rnd(i + 5) - 0.5) * 300 + ((f * (1 + rnd(i) * 2)) % 300); return <rect key={i} x={px} y={py} width={50} height={64} fill="#f1ead6" {...ink(2)} transform={`rotate(${f * 2 + i * 40} ${px + 25} ${py + 32})`} />; })}</g>);
    case 'confetti':
      return g(<g>{Array.from({ length: 50 }).map((_, i) => { const px = (rnd(i) - 0.5) * 900; const py = -200 + ((f * (3 + rnd(i) * 3) + rnd(i + 7) * 600) % 700); return <rect key={i} x={px} y={py} width={12} height={7} fill={['#d8b85a', '#b8463a', '#4f7a78', '#7fa36a'][i % 4]} transform={`rotate(${f * 8 + i * 30} ${px} ${py})`} />; })}</g>);
    case 'flash': {
      const on = (Math.floor(f / 6) + Math.floor(x)) % 5 === 0;
      return on ? g(<ellipse cx={0} cy={0} rx={160} ry={160} fill="url(#glow)" />) : null;
    }
    case 'coins':
      return g(<g>{Array.from({ length: 14 }).map((_, i) => <g key={i}><ellipse cx={(i % 5 - 2) * 46} cy={-Math.floor(i / 5) * 14} rx={22} ry={9} fill="#e0b84a" {...ink(2)} /></g>)}<g transform="translate(0 -70)"><circle cx={0} cy={0} r={42} fill="#e8b440" {...ink(3)} /><text x={0} y={18} textAnchor="middle" fontSize={50} fontWeight={900} fill="#9a6a1a" fontFamily="sans-serif">₿</text></g></g>);
    case 'goldcoins':
      return g(<g>{Array.from({ length: 12 }).map((_, i) => <ellipse key={i} cx={(i % 4 - 1.5) * 50} cy={-Math.floor(i / 4) * 16} rx={24} ry={10} fill="#d8a838" {...ink(2)} />)}</g>);
    case 'giftcards':
      return g(<g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-60 + i * 10} y={-40 - i * 10} width={110} height={70} rx={8} fill={['#b8463a', '#4f7a78', '#d8b85a', '#8a6a9a', '#7fa36a'][i]} {...ink(2.4)} transform={`rotate(${(i - 2) * 8} 0 0)`} />)}</g>);
    case 'balance': {
      const tilt = Math.sin(f / 18) * 6;
      return g(<g><path d="M0 120 V-90" {...ink(6)} /><path d="M-60 120 h120" {...ink(6)} /><g transform={`rotate(${tilt} 0 -90)`}><path d="M-170 -90 H170" {...ink(6)} /><path d="M-170 -90 l-50 90 h100 z M170 -90 l-50 90 h100 z" fill="none" {...ink(2)} /><ellipse cx={-170} cy={0} rx={60} ry={12} fill="#b08358" {...ink(3)} /><ellipse cx={170} cy={0} rx={60} ry={12} fill="#b08358" {...ink(3)} /><g transform="translate(-170 -14)"><path d="M-30 -30 L0 -26 L30 -30 L30 4 L0 8 L-30 4 Z" fill="#efe7cf" {...ink(2)} /></g><g transform="translate(170 -14)"><path d="M-30 -30 L0 -26 L30 -30 L30 4 L0 8 L-30 4 Z" fill="#efe7cf" {...ink(2)} /></g></g></g>);
    }
    case 'taxform':
      return g(<g><rect x={-180} y={-130} width={360} height={260} fill="#ece2c4" {...ink(3)} />{Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M-150 ${-90 + i * 26} H150`} stroke={INK} strokeWidth={2} opacity={0.35} />)}<g transform={`rotate(-14) scale(${f < 12 ? 2 - f / 12 : 1})`} opacity={f < 4 ? 0 : 1}><rect x={-120} y={-20} width={240} height={80} rx={8} fill="none" stroke="#b8302a" strokeWidth={10} /></g></g>);
    case 'redflag':
      return g(<g><path d="M0 0 V-160" {...ink(5)} /><path d={`M0 -160 q40 ${-10 + Math.sin(f / 4) * 8} 80 0 q-10 20 0 40 q-40 ${10 + Math.sin(f / 4) * 8} -80 0 Z`} fill="#c4402e" {...ink(3)} /></g>);
    case 'barrow':
      return g(<g><path d="M-90 -50 L60 -50 L40 0 L-70 0 Z" fill="#7a7a7a" {...ink(3)} /><CashStack x={-15} y={-48} s={0.6} rows={3} /><circle cx={-20} cy={20} r={20} fill="#3a3a3a" {...ink(3)} /><path d="M60 -50 L120 -70" {...ink(5)} /></g>);
    case 'gavel':
      return g(<g transform={`rotate(${-30 + Math.abs(Math.sin(f / 6)) * 30})`}><rect x={-40} y={-20} width={80} height={36} rx={6} fill={PAL.woodD} {...ink(3)} /><path d="M0 16 V110" stroke={PAL.wood} strokeWidth={12} /><path d="M0 16 V110" fill="none" {...ink(2)} /></g>);
    default:
      return null;
  }
};
