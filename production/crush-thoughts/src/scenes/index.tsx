// What If Your Crush Could Hear Every Thought You Had for 24 Hours? — scenes s01..s40
import React from 'react';
import { interpolate } from 'remotion';
import { Hero, Mia, Person, Woman, rnd } from '../lib/Person';
import { InBed } from '../lib/InBed';
import {
  W, H, P, FONT, clamp, ease, pop, Sky, Moon, Sun, Buildings, Ground, Room, Window, Badge, BigText, Counter, Table, Plant, Lamp, Door, StreetLamp, Cloud, Hud,
} from '../lib/World';
import { Bubble, Hearts, Link, Clock, ElevatorBack, ElevatorDoors, Railing, Rewind, heartPath } from '../lib/Romance';

export type SceneProps = { f: number; d: number };
type V = { v: string };

const PINK = '#ff5fa2';
const THINK = { fill: '#ffffff', ink: '#1a1626' };
const HER = { fill: '#ffd3e6', ink: '#5a1236', glow: '#ff5fa2' };

// ---------------------------------------------------------------- props
const Notebook: React.FC<{ x: number; y: number; w: number; h: number; f: number; lines: string[]; starts: number[] }> = ({ x, y, w, h, f, lines, starts }) => (
  <g transform={`rotate(-3 ${x + w / 2} ${y + h / 2})`}>
    <rect x={x + 10} y={y + 14} width={w} height={h} rx={14} fill="#000" opacity={0.3} />
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#fff8ec" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={x + 20} y={y + 110 + i * 62} width={w - 40} height={3} fill="#9fc3e6" opacity={0.7} />
    ))}
    <rect x={x + 70} y={y} width={3} height={h} fill="#ff8fa8" />
    {Array.from({ length: 8 }).map((_, i) => (
      <circle key={i} cx={x + 30} cy={y + 60 + i * 80} r={10} fill="#2a2638" />
    ))}
    <text x={x + 100} y={y + 80} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#c2185b">
      HIM :)
    </text>
    <path d={heartPath(x + w - 70, y + 64, 1.8)} fill="#ff5f8e" />
    {lines.map((ln, i) => {
      const n = Math.floor(Math.max(0, f - starts[i]) * 0.8);
      return (
        <text key={i} x={x + 100} y={y + 160 + i * 124} fontFamily="'Comic Sans MS', 'Segoe Print', cursive" fontWeight={700} fontSize={40} fill="#3a2a4a">
          {ln.slice(0, n)}
        </text>
      );
    })}
  </g>
);

const Coffee: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -18 -40 L 18 -40 L 14 0 L -14 0 Z" fill="#f4efe6" />
    <rect x={-20} y={-48} width={40} height={10} rx={3} fill="#6b4530" />
    <rect x={-17} y={-28} width={34} height={12} fill="#c96b3a" />
  </g>
);

const Phone: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-130} y={-250} width={260} height={500} rx={36} fill="#14121d" />
    <rect x={-115} y={-225} width={230} height={450} rx={24} fill="#2b2140" />
    {[0, 1, 2, 3].map((i) => {
      const k = pop(f, 10 + i * 14, 10);
      return (
        <g key={i} transform={`translate(0 ${-150 + i * 105}) scale(${k})`} opacity={Math.min(1, k)}>
          <rect x={-100} y={-40} width={200} height={84} rx={16} fill="#fff" />
          <circle cx={-70} cy={0} r={20} fill={['#ff8fb0', '#7c6fd6', '#f5b82e', '#4fa3a5'][i]} />
          <rect x={-40} y={-16} width={110 - i * 12} height={10} rx={5} fill="#3a3550" />
          <rect x={-40} y={4} width={80 + i * 8} height={10} rx={5} fill="#b8b0c8" />
        </g>
      );
    })}
  </g>
);

const Desk: React.FC<{ x: number; y: number; screen?: string }> = ({ x, y, screen = '#9fd3ff' }) => (
  <g>
    <Table x={x} y={y} w={420} color="#8a6a4a" />
    <rect x={x + 120} y={y - 330} width={200} height={140} rx={10} fill="#1a1626" />
    <rect x={x + 130} y={y - 320} width={180} height={120} rx={6} fill={screen} />
    <rect x={x + 210} y={y - 190} width={20} height={70} fill="#2a2638" />
    <rect x={x + 170} y={y - 128} width={100} height={8} rx={4} fill="#2a2638" />
  </g>
);

const CensorStamp: React.FC<{ f: number; start: number; x: number; y: number }> = ({ f, start, x, y }) => {
  const k = pop(f, start, 10);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(-12) scale(${1.6 - 0.6 * Math.min(1, (f - start) / 8)})`} opacity={Math.min(1, k)}>
      <rect x={-210} y={-52} width={420} height={104} rx={12} fill="none" stroke="#ff2d55" strokeWidth={10} />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="#ff2d55" letterSpacing={6}>
        CENSORED
      </text>
    </g>
  );
};

// floating mini thought bubbles (thought storm)
const MiniThoughts: React.FC<{ f: number; x: number; y: number; items: string[] }> = ({ f, x, y, items }) => (
  <g>
    {items.map((t, i) => {
      const st = i * 9;
      if (f < st) return null;
      const life = 70;
      const age = (f - st) % (life * items.length * 0 + 140);
      const a = (i / items.length) * Math.PI * 2 + 0.4;
      const r = 260 + (i % 3) * 90;
      const bx = x + Math.cos(a) * r * 1.5;
      const by = y - 120 + Math.sin(a) * r * 0.65 - age * 0.3;
      const k = pop(f, st, 10);
      const w = t.length * 24 + 70;
      return (
        <g key={i} transform={`translate(${bx} ${by}) scale(${k})`} opacity={Math.min(1, k)}>
          <ellipse cx={0} cy={0} rx={w / 2 + 14} ry={52} fill="#fff" />
          <circle cx={-w / 4} cy={-34} r={30} fill="#fff" />
          <circle cx={w / 5} cy={-36} r={34} fill="#fff" />
          <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#1a1626">
            {t}
          </text>
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- elevator (s01-03, s09-16, s39)
const HX = 720, MX = 1200, EY = 945, ES = 1.3;
const headY = (y: number, s: number) => y - 262 * s;

const Elevator: React.FC<SceneProps & V> = ({ f, d, v }) => {
  const t = f / d;
  let open = 1;
  let floor: number | string = 4;
  let heroEyes: 'normal' | 'wide' | 'closed' | 'hearts' = 'normal';
  let heroMouth: 'smile' | 'o' | 'flat' | 'sad' | 'grin' = 'flat';
  let miaEyes: 'normal' | 'wide' | 'closed' | 'hearts' | 'angry' = 'normal';
  let miaMouth: 'smile' | 'o' | 'flat' | 'grin' = 'smile';
  let miaTalk = false;
  let heroLook = 1, miaLook = -0.3;
  let miaX = MX, miaWalk = 0, miaFacing: 1 | -1 = -1;
  let sweat = false;
  let link = 0;
  let morning = false;
  const lines: React.ReactNode[] = [];
  const hHead = headY(EY, ES), mHead = headY(EY, ES);
  if (v === 's01') {
    floor = 9;
    heroEyes = t < 0.5 ? 'hearts' : 'wide';
    heroMouth = t < 0.5 ? 'grin' : 'o';
    sweat = t > 0.5;
    miaLook = t > 0.45 ? -1 : 0.6;
    miaEyes = 'normal';
    miaMouth = t > 0.45 ? 'flat' : 'smile';
    miaTalk = t > 0.43 && t < 0.78;
    lines.push(<Bubble key="a" f={f} start={0} end={d * 0.42} x={HX - 40} y={300} tx={HX} ty={hHead - 80} text="She's so..." w={420} {...THINK} />);
    lines.push(<CensorStamp key="c" f={f} start={d * 0.2} x={HX - 40} y={300} />);
    lines.push(<Bubble key="b" f={f} start={d * 0.42} x={MX + 60} y={330} tx={MX} ty={mHead - 90} text="...I heard that." kind="speech" w={480} fill="#fff" ink="#1a1626" />);
  }
  if (v === 's02' || v === 's03') {
    floor = 9;
    heroEyes = 'wide';
    heroMouth = v === 's03' ? 'o' : 'sad';
    sweat = true;
    miaLook = -1;
    miaMouth = 'smile';
    link = ease(f, 6, 30);
    if (v === 's03') {
      lines.push(<Bubble key="a" f={f} start={d * 0.5} x={HX - 60} y={290} tx={HX} ty={hHead - 80} text="Don't think it. Don't think it." w={520} {...THINK} />);
    }
  }
  if (v === 's09') {
    open = ease(f, d * 0.15, d * 0.55);
    floor = 1;
    miaLook = 0.4;
    heroEyes = t > 0.5 ? 'hearts' : 'normal';
  }
  if (v === 's10') {
    floor = 4;
    heroLook = 1;
    heroEyes = t < 0.8 ? 'normal' : 'wide';
    heroMouth = 'flat';
    sweat = t > 0.6;
    miaLook = 0.5;
    lines.push(<Bubble key="a" f={f} start={0} x={HX + 40} y={290} tx={HX} ty={hHead - 80} text="Don't look at her lips. Don't look at her lips. Why am I thinking about her lips?!" w={720} size={40} cps={1.15} {...THINK} />);
  }
  if (v === 's11') {
    floor = 5;
    miaLook = -1;
    miaEyes = 'wide';
    miaTalk = t > 0.05 && t < 0.5;
    miaMouth = 'o';
    heroEyes = 'wide';
    heroMouth = 'o';
    sweat = true;
    link = ease(f, 0, 10);
    lines.push(<Bubble key="a" f={f} start={2} x={MX + 40} y={330} tx={MX} ty={mHead - 90} text="...My lips?" kind="speech" w={380} fill="#fff" ink="#1a1626" />);
  }
  if (v === 's12') {
    floor = Math.round(interpolate(f, [0, d], [5, 6], clamp));
    miaLook = -1;
    miaMouth = 'flat';
    heroEyes = 'wide';
    heroMouth = 'sad';
    sweat = true;
    lines.push(<BigText key="b" x={960} y={220} text="11 FLOORS TO GO" frame={f} start={Math.round(d * 0.72)} size={96} color="#ffcf4a" />);
  }
  if (v === 's13') {
    floor = 7;
    miaLook = -1;
    miaTalk = t < 0.85;
    miaMouth = 'smile';
    heroEyes = 'wide';
    lines.push(<Bubble key="a" f={f} start={2} x={MX + 30} y={300} tx={MX} ty={mHead - 90} text="Okay. Weird question. Think of a number. Don't say it. Just... think it." kind="speech" w={640} size={40} cps={1.0} fill="#fff" ink="#1a1626" />);
  }
  if (v === 's14') {
    floor = 9;
    heroEyes = t > 0.35 && t < 0.7 ? 'hearts' : 'wide';
    heroMouth = 'flat';
    sweat = true;
    miaLook = -1;
    link = 1;
    lines.push(<Bubble key="a" f={f} start={0} x={HX - 20} y={290} tx={HX} ty={hHead - 80} text="Seven. Seven. She smells like vanilla. Seven!" w={560} cps={1.1} {...THINK} />);
    lines.push(
      <text key="7" x={HX - 330} y={600} fontFamily={FONT} fontWeight={900} fontSize={260 * pop(f, d * 0.82, 10)} fill="#ffcf4a" stroke="#1a1626" strokeWidth={10} paintOrder="stroke">
        7
      </text>
    );
  }
  if (v === 's15') {
    floor = 12;
    miaLook = -1;
    miaTalk = t < 0.9;
    miaMouth = 'grin';
    heroEyes = t > 0.6 ? 'hearts' : 'wide';
    heroMouth = t > 0.6 ? 'grin' : 'o';
    lines.push(<Bubble key="a" f={f} start={2} x={MX + 20} y={300} tx={MX} ty={mHead - 90} text="Seven. And vanilla. It's my shampoo. You're kind of cute when you panic, you know that?" kind="speech" w={680} size={40} cps={1.05} fill="#fff" ink="#1a1626" />);
    lines.push(<Hearts key="h" f={f} x={MX} y={mHead - 40} start={d * 0.6} count={8} spread={160} />);
  }
  if (v === 's16') {
    floor = 15;
    open = ease(f, 0, d * 0.2);
    miaX = MX + ease(f, d * 0.15, d * 0.85) * 700;
    miaWalk = t > 0.15 && t < 0.85 ? 1 : 0;
    miaFacing = 1;
    miaMouth = 'grin';
    heroEyes = 'hearts';
    heroMouth = 'grin';
    lines.push(
      <g key="air" transform={`translate(${HX} ${hHead - 210}) scale(${pop(f, d * 0.55, 10)})`}>
        <rect x={-150} y={-46} width={300} height={92} rx={18} fill="#ff2d55" />
        <circle cx={-105} cy={0} r={14} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 4)} />
        <text x={18} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#fff">
          ON AIR
        </text>
      </g>
    );
    lines.push(<Badge key="b" x={960} y={170} title="LISTENERS" value="1" frame={f} start={Math.round(d * 0.7)} color={PINK} />);
  }
  if (v === 's39') {
    morning = true;
    floor = 4;
    open = 1;
    heroEyes = t < 0.5 ? 'hearts' : 'wide';
    heroMouth = t < 0.5 ? 'grin' : 'o';
    miaEyes = 'hearts';
    miaMouth = 'grin';
    miaLook = -1;
    sweat = t > 0.55;
    miaX = MX - 80;
  }
  const violet = v === 's39' ? ease(f, d * 0.6, d * 0.8) : 0;
  return (
    <g>
      <ElevatorBack light={morning ? '#fff8e8' : '#fff1d6'} />
      {link > 0 && <Link f={f} x1={HX + 20} y1={hHead - 40} x2={miaX - 20} y2={mHead - 40} on={link} />}
      {v !== 's09' && <Hero x={HX} y={EY} frame={f} scale={ES} eyes={heroEyes} mouth={heroMouth} look={heroLook} sweat={sweat} blush={heroEyes === 'hearts'} arms={v === 's39' ? 'hold' : 'down'} holding={v === 's39' ? 'coffee' : 'none'} />}
      <Mia x={miaX} y={EY} frame={f} scale={ES} facing={miaFacing} walk={miaWalk} eyes={miaEyes} mouth={miaMouth} talk={miaTalk} look={miaLook} arms={v === 's39' ? 'hold' : v === 's11' || v === 's13' ? 'hips' : 'down'} holding={v === 's39' ? 'coffee' : 'none'} />
      {violet > 0 && (
        <g opacity={violet}>
          <rect x={1500} y={0} width={420} height={1080} fill="#7a2cff" opacity={0.25 + 0.1 * Math.sin(f / 5)} />
          <Link f={f} x1={1920} y1={300} x2={HX + 10} y2={hHead - 50} color="#a259ff" on={violet} />
        </g>
      )}
      <ElevatorDoors open={open} floor={floor} />
      {v === 's09' && <Hero x={420} y={1060} frame={f} scale={1.55} facing={1} eyes={t > 0.5 ? 'hearts' : 'normal'} mouth={t > 0.5 ? 'o' : 'flat'} arms="hold" holding="coffee" />}
      {lines}
    </g>
  );
};

// ---------------------------------------------------------------- s04 rooftop teaser / s31-s38 rooftop
const Skyline: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Sky colors={['#0d0b2a', '#2a1a4a', '#6a2a5a']} id="roofSky" stars frame={f} />
    <Moon x={1520} y={180} r={60} />
    <Buildings y={760} color="#1c1736" seed={11} lit={0.6} windowColor="#ffcf7a" />
    <Buildings y={800} color="#26204a" seed={4} lit={0.5} h={0.7} windowColor="#ffb86a" />
    <rect x={0} y={800} width={W} height={280} fill="#1a1528" />
  </g>
);

const RX = 760, RMX = 1160, RY = 980, RS = 1.25;
const Rooftop: React.FC<SceneProps & V> = ({ f, d, v }) => {
  const t = f / d;
  const hHead = headY(RY, RS);
  let hx = RX, mx = RMX;
  let heroEyes: 'normal' | 'wide' | 'closed' | 'hearts' = 'normal';
  let miaEyes: 'normal' | 'wide' | 'closed' | 'hearts' = 'normal';
  let heroMouth: 'smile' | 'o' | 'flat' | 'sad' | 'grin' = 'smile';
  let miaMouth: 'smile' | 'o' | 'flat' | 'grin' = 'smile';
  let miaTalk = false, heroTalk = false;
  let link = 1;
  const extra: React.ReactNode[] = [];
  if (v === 's04') {
    link = 0;
    extra.push(<BigText key="t" x={960} y={260} text="9:47 PM" frame={f} start={Math.round(d * 0.3)} size={150} color={PINK} />);
    extra.push(<Rewind key="r" f={f} start={Math.round(d * 0.82)} dur={Math.round(d * 0.18) + 2} />);
  }
  if (v === 's31') {
    heroEyes = 'normal';
    miaEyes = 'normal';
    extra.push(<Badge key="b" x={960} y={170} title="ROOFTOP" value="9:47 PM" frame={f} start={4} color={PINK} />);
  }
  if (v === 's32') {
    miaTalk = t < 0.75;
    extra.push(<Bubble key="a" f={f} start={2} x={RMX + 40} y={330} tx={RMX} ty={hHead - 90} text="So... I guess we both know now." kind="speech" w={540} fill="#fff" ink="#1a1626" />);
  }
  if (v === 's33') {
    heroMouth = 'flat';
    hx = RX + ease(f, 0, d) * 40;
  }
  if (v === 's34') {
    hx = RX + 40;
    heroMouth = 'flat';
    heroEyes = 'normal';
    extra.push(<Bubble key="a" f={f} start={4} x={RX + 180} y={300} tx={RX + 40} ty={hHead - 80} text="I think I'm falling in love with you." w={620} size={46} cps={0.7} {...HER} />);
    extra.push(<Hearts key="h" f={f} x={RX + 180} y={300} start={d * 0.6} count={6} spread={400} size={1.1} />);
  }
  if (v === 's35') {
    hx = RX + 40;
    heroMouth = 'sad';
    heroEyes = 'wide';
    miaEyes = t > 0.5 ? 'closed' : 'normal';
    miaMouth = 'flat';
    link = 1 - ease(f, d * 0.35, d * 0.6);
    extra.push(<Bubble key="a" f={f} start={Math.round(d * 0.55)} x={RMX + 60} y={330} tx={RMX} ty={hHead - 90} text="..." w={260} size={70} cps={0.15} {...HER} />);
  }
  if (v === 's36') {
    hx = RX + 40;
    link = 0;
    miaTalk = t < 0.85;
    miaMouth = 'smile';
    extra.push(<Bubble key="a" f={f} start={2} x={RMX + 30} y={330} tx={RMX} ty={hHead - 90} text="At midnight, I won't hear you anymore. So... say it out loud." kind="speech" w={620} size={42} cps={1.0} fill="#fff" ink="#1a1626" />);
  }
  if (v === 's37') {
    link = 0;
    hx = RX + 40 + ease(f, d * 0.45, d * 0.9) * 110;
    mx = RMX - ease(f, d * 0.45, d * 0.9) * 110;
    heroTalk = t < 0.4;
    heroEyes = t > 0.5 ? 'closed' : 'normal';
    miaEyes = t > 0.4 ? 'hearts' : 'wide';
    miaMouth = t > 0.4 ? 'grin' : 'o';
    extra.push(<Bubble key="a" f={f} start={2} end={d * 0.45} x={RX - 40} y={320} tx={RX + 40} ty={hHead - 90} text="I'm falling in love with you." kind="speech" w={540} fill="#fff" ink="#1a1626" />);
    extra.push(<Hearts key="h" f={f} x={960} y={hHead - 40} start={d * 0.5} count={22} spread={600} size={1.6} />);
  }
  if (v === 's38') {
    link = 0;
    hx = RX + 190;
    mx = RMX - 110;
    heroEyes = 'closed';
    miaEyes = 'closed';
    heroMouth = 'smile';
    extra.push(<Hearts key="h" f={f} x={960} y={hHead} start={0} count={16} spread={700} size={1.3} />);
    extra.push(<BigText key="b" x={960} y={250} text="SAY IT OUT LOUD." frame={f} start={Math.round(d * 0.62)} size={110} color="#ffffff" />);
  }
  const wind = Math.sin(f / 18) * 4;
  return (
    <g>
      <Skyline f={f} />
      <Railing y={830} />
      {v === 's04' ? (
        <g>
          <Hero x={RX + 90} y={RY} frame={f} scale={RS} facing={1} skin="#0a0812" mouth="none" eyes="closed" />
          <Mia x={RMX - 90} y={RY} frame={f} scale={RS} facing={-1} skin="#0a0812" mouth="none" eyes="closed" />
          <Hearts f={f} x={960} y={hHead} start={d * 0.4} count={8} spread={300} />
        </g>
      ) : (
        <g>
          {link > 0 && <Link f={f} x1={hx + 20} y1={hHead - 40} x2={mx - 20} y2={hHead - 40} on={link} />}
          <Hero x={hx} y={RY} frame={f} scale={RS} eyes={heroEyes} mouth={heroMouth} talk={heroTalk} look={1} blush={v === 's37' || v === 's38'} />
          <g transform={`rotate(${wind * 0.2} ${mx} ${RY})`}>
            <Mia x={mx} y={RY} frame={f} scale={RS} facing={-1} eyes={miaEyes} mouth={miaMouth} talk={miaTalk} look={-1} arms={v === 's38' ? 'forward' : 'down'} />
          </g>
        </g>
      )}
      {extra}
    </g>
  );
};

// ---------------------------------------------------------------- s05 bedroom
const Bedroom: React.FC<SceneProps> = ({ f, d }) => {
  const t = f / d;
  const day = ease(f, d * 0.42, d * 0.5);
  const night = 1 - day;
  const pulse = t > 0.18 && t < 0.42 ? ease(f, d * 0.18, d * 0.24) * (0.6 + 0.4 * Math.sin(f / 4)) : 0;
  return (
    <g>
      <Room wall={day > 0.5 ? '#6a8f9a' : '#2a3a50'} floor="#6b4a3a" />
      <Window x={1180} y={200} w={320} h={320} sky={day > 0.5 ? '#9fd3ff' : '#1d2246'} moon={day < 0.5} />
      <Lamp x={1640} y={840} on={night > 0.5} />
      <InBed f={f} x={380} y={860} eyes={t > 0.55 ? (t > 0.75 ? 'wide' : 'normal') : 'closed'} snore={t < 0.42} />
      {pulse > 0 && (
        <g>
          <circle cx={480} cy={748} r={90 + 40 * Math.sin(f / 3)} fill={PINK} opacity={0.25 * pulse} />
          <circle cx={480} cy={748} r={150 + 60 * Math.sin(f / 5)} fill="none" stroke={PINK} strokeWidth={6} opacity={0.6 * pulse} />
          <circle cx={480} cy={748} r={240 + ((f * 6) % 200)} fill="none" stroke="#ffd1e6" strokeWidth={3} opacity={0.5 * pulse * (1 - ((f * 6) % 200) / 200)} />
        </g>
      )}
      {night > 0.01 && <rect width={W} height={H} fill="#0a0820" opacity={0.35 * night} />}
      <Badge x={960} y={170} title={t < 0.45 ? 'TUESDAY' : 'TUESDAY'} value={t < 0.45 ? '12:00 AM' : '7:00 AM'} frame={t < 0.45 ? f : f - Math.round(d * 0.45)} start={4} color={PINK} />
    </g>
  );
};

// ---------------------------------------------------------------- s06 mirror
const Mirror: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Room wall="#4f8f8c" floor="#d9d3c6" />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={i * 140} y={0} width={2} height={830} fill="#fff" opacity={0.15} />
    ))}
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={0} y={i * 140} width={W} height={2} fill="#fff" opacity={0.15} />
    ))}
    <defs>
      <clipPath id="mirrorClip">
        <rect x={1010} y={190} width={520} height={560} rx={30} />
      </clipPath>
    </defs>
    <rect x={990} y={170} width={560} height={600} rx={40} fill="#e9dcc7" />
    <rect x={1010} y={190} width={520} height={560} rx={30} fill="#bfe3e6" />
    <g clipPath="url(#mirrorClip)">
      <Hero x={1290} y={930} frame={f} scale={1.5} facing={-1} eyes="wide" mouth={f > d * 0.5 ? 'grin' : 'flat'} look={-1} />
      <path d="M 1060 700 L 1250 220" stroke="#fff" strokeOpacity={0.35} strokeWidth={30} />
    </g>
    <rect x={960} y={780} width={620} height={60} rx={10} fill="#f4efe6" />
    <Hero x={760} y={1080} frame={f} scale={1.5} facing={1} eyes="wide" mouth={f > d * 0.5 ? 'grin' : 'flat'} look={1} arms={f > d * 0.6 ? 'point' : 'down'} />
    <Bubble f={f} start={2} x={560} y={300} tx={720} ty={headY(1080, 1.5) - 60} text="Okay. Be cool. Be normal. Just say hi. Hi is easy." w={600} cps={1.0} {...THINK} />
  </g>
);

// ---------------------------------------------------------------- s07-s08 thought storm street + cinema
const ThoughtStreet: React.FC<SceneProps & V> = ({ f, d, v }) => {
  const scroll = f * 6;
  const cinema = v === 's08' && f > d * 0.55;
  if (cinema) {
    const g = f - Math.round(d * 0.55);
    return (
      <g>
        <rect width={W} height={H} fill="#1a0f22" />
        <rect x={260} y={90} width={1400} height={560} rx={20} fill="#2a2140" />
        <rect x={280} y={110} width={1360} height={520} rx={12} fill="#f0e6ff" opacity={0.9} />
        <Hero x={960} y={600} frame={f} scale={1.1} eyes="wide" mouth="o" sweat />
        <MiniThoughts f={g} x={960} y={360} items={['TACOS?', 'MIA', 'Is my fly open?', 'MIA!!']} />
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={120 + i * 250} y={900} width={200} height={180} rx={30} fill="#5a1a2a" />
        ))}
        <Mia x={960} y={1090} frame={f} scale={1.25} eyes="hearts" mouth="grin" arms="hold" holding="cup" look={0} />
        <Badge x={1500} y={760} title="FRONT ROW" value="SEAT 1" frame={g} start={8} color={PINK} />
      </g>
    );
  }
  return (
    <g>
      <Sky colors={P.day} id="tsSky" frame={f} />
      <Sun x={1600} y={170} r={70} />
      <g transform={`translate(${-(scroll * 0.3) % 700} 0)`}>
        <Buildings y={780} color="#8a7fa6" seed={14} lit={0.1} />
        <g transform="translate(700 0)">
          <Buildings y={780} color="#8a7fa6" seed={14} lit={0.1} />
        </g>
      </g>
      <Ground y={780} color="#b8a99a" line="#9a8b7c" />
      {[0, 1, 2, 3].map((i) => (
        <StreetLamp key={i} x={((i * 640 - scroll) % 2560 + 2560) % 2560 - 300} y={800} on={false} />
      ))}
      <Hero x={960} y={980} frame={f} scale={1.3} walk={1} facing={1} eyes="normal" mouth="flat" arms="hold" holding="phone" />
      <MiniThoughts f={f} x={960} y={520} items={['PIZZA?', 'Did I lock the door?', 'Cats = liquid?', 'MIA', 'TACOS', 'Why do we yawn?', 'MIA!!', 'Sharks are older than trees']} />
      {v === 's07' && <Counter x={960} y={150} title="THOUGHTS PER DAY" from={0} to={6200} frame={f} start={Math.round(d * 0.4)} dur={Math.round(d * 0.4)} color={PINK} prefix="~" />}
      {v === 's08' && <Badge x={960} y={150} title="1 NEW THOUGHT" value="EVERY ~10 SEC" frame={f} start={4} color="#ffcf4a" />}
    </g>
  );
};

// ---------------------------------------------------------------- s17 Mia's desk notes
const MiaNotes: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <Room wall="#7a5a8a" floor="#5a4a5a" />
    <Window x={160} y={160} w={360} h={300} sky="#9fd3ff" blinds />
    <Plant x={620} y={840} s={1.2} />
    <Desk x={160} y={1000} screen="#ffd3e6" />
    <Mia x={420} y={1000} frame={f} scale={1.2} facing={1} eyes="normal" mouth="grin" arms="forward" look={0.7} />
    <Notebook x={980} y={130} w={760} h={760} f={f} lines={['1. thinks about my lips', '2. likes vanilla', '3. cute when he panics', '4. ...']} starts={[d * 0.5, d * 0.62, d * 0.74, d * 0.88]} />
  </g>
);

// ---------------------------------------------------------------- s18-s22 cafeteria
const FRIENDS = [
  { x: 210, seed: 11 },
  { x: 380, seed: 24 },
  { x: 720, seed: 37 },
];
const Cafeteria: React.FC<SceneProps & V> = ({ f, d, v }) => {
  const t = f / d;
  const fy = 960;
  const turned = v === 's22' || (v === 's21' && t > 0.6);
  const hx = 1600;
  const hHead = headY(fy, 1.15);
  let heroEyes: 'normal' | 'wide' | 'closed' | 'hearts' = 'normal';
  if (v === 's19' || v === 's20' || v === 's21' || v === 's22') heroEyes = 'wide';
  const soul = v === 's22' ? ease(f, d * 0.5, d) : 0;
  return (
    <g>
      <Room wall="#c9905a" floor="#7a5236" />
      {[0, 1, 2].map((i) => (
        <Window key={i} x={200 + i * 560} y={140} w={360} h={260} sky="#9fd3ff" />
      ))}
      <Badge x={960} y={90} title="CAFETERIA" frame={v === 's18' ? f : 99} start={4} color={PINK} />
      {/* left table: Mia + friends */}
      {FRIENDS.slice(0, 2).map((p, i) => (
        <Woman key={i} seed={p.seed} x={p.x} y={fy} frame={f} scale={1.05} facing={1} eyes={turned ? 'wide' : 'normal'} mouth={v === 's21' ? 'o' : turned ? 'o' : 'smile'} look={turned ? 1 : 0.6} arms={i === 0 && v === 's21' ? 'up' : 'down'} />
      ))}
      <Mia x={550} y={fy} frame={f} scale={1.1} facing={1} eyes={v === 's21' ? 'normal' : 'normal'} mouth={v === 's21' ? 'grin' : 'smile'} talk={v === 's21' && t < 0.85} look={v === 's18' ? 1 : 0.3} arms={v === 's21' ? 'hold' : 'down'} holding={v === 's21' ? 'clipboard' : 'none'} />
      <Woman seed={FRIENDS[2].seed} x={FRIENDS[2].x} y={fy} frame={f} scale={1.05} facing={-1} eyes={turned ? 'wide' : 'normal'} mouth={turned ? 'o' : 'smile'} look={turned ? 1 : -0.6} />
      <Table x={120} y={fy + 20} w={760} color="#9a6a46" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx={240 + i * 170} cy={fy - 108} rx={44} ry={12} fill="#fff" />
          <circle cx={240 + i * 170} cy={fy - 116} r={14} fill={['#f5b82e', '#5fb36b', '#e07a4f', '#c95f7d'][i]} />
        </g>
      ))}
      {/* right: hero alone, far away */}
      {soul < 0.02 && <Hero x={hx} y={fy} frame={f} scale={1.15} facing={-1} eyes={heroEyes} mouth={v === 's22' ? 'o' : 'flat'} sweat={v !== 's18'} look={-1} />}
      {soul >= 0.02 && (
        <g>
          <Hero x={hx} y={fy} frame={f} scale={1.15} facing={-1} eyes="closed" mouth="o" look={-1} />
          <Hero x={hx} y={fy - soul * 380} frame={f} scale={1.15} facing={-1} eyes="closed" mouth="smile" skin="#d9f2ff" opacity={Math.min(1, soul * 6) * 0.5 * (1 - soul * 0.3)} arms="up" />
        </g>
      )}
      <Table x={1440} y={fy + 20} w={320} color="#9a6a46" />
      {v === 's18' && <Link f={f} x1={hx - 20} y1={hHead - 40} x2={570} y2={headY(fy, 1.1) - 40} on={ease(f, d * 0.4, d * 0.6)} />}
      {v === 's19' && <Bubble f={f} start={2} x={1380} y={330} tx={hx} ty={hHead - 80} text="Don't think about the poem. Do NOT think about the poem." w={620} cps={1.1} {...THINK} />}
      {v === 's20' && (
        <g>
          <Bubble f={f} start={0} x={1380} y={300} tx={hx} ty={hHead - 80} text="Roses are red..." w={480} cps={1.2} {...THINK} />
          <BigText x={960} y={560} text="YOU THOUGHT ABOUT THE POEM." frame={f} start={Math.round(d * 0.25)} size={84} color="#ffcf4a" />
        </g>
      )}
      {v === 's21' && <Bubble f={f} start={2} x={620} y={340} tx={550} ty={headY(fy, 1.1) - 90} text="Roses are red... my heart goes boom... every time you walk... into the room?" kind="speech" w={720} size={40} cps={0.75} fill="#fff" ink="#1a1626" />}
      {v === 's22' && <BigText x={960} y={240} text="SOUL: LEAVING BODY" frame={f} start={Math.round(d * 0.55)} size={84} color="#9fe6ff" />}
    </g>
  );
};

// ---------------------------------------------------------------- s23 comments
const Comments: React.FC<SceneProps> = ({ f, d }) => (
  <g>
    <rect width={W} height={H} fill="#2a1a3a" />
    <rect width={W} height={H} fill="url(#cmG)" />
    <defs>
      <radialGradient id="cmG" cx="0.5" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#ff5fa2" stopOpacity={0.35} />
        <stop offset="1" stopColor="#000" stopOpacity={0.4} />
      </radialGradient>
    </defs>
    <Hero x={620} y={1080} frame={f} scale={1.55} facing={1} eyes="normal" mouth="grin" look={1} arms="point" />
    <Phone x={1320} y={560} f={f} />
    <BigText x={960} y={170} text="WHAT WOULD SHE HEAR?" frame={f} start={4} size={92} color={PINK} />
    <BigText x={1320} y={1000} text="COMMENT" frame={f} start={Math.round(d * 0.75)} size={72} color="#ffffff" />
  </g>
);

// ---------------------------------------------------------------- s24-s25 boring office
const Office: React.FC<SceneProps & V> = ({ f, d, v }) => {
  const t = f / d;
  const boring = ['TAX FORMS', 'SPREADSHEETS', 'BEIGE PAINT'];
  const idx = Math.min(2, Math.floor(Math.max(0, t - 0.45) / 0.18));
  const hHead = headY(1000, 1.25);
  return (
    <g>
      <Room wall={v === 's25' && t > 0.55 ? '#d9b3c4' : '#c9bfa6'} floor="#7a6a5a" />
      <Window x={1260} y={150} w={420} h={300} sky="#ffd6a0" blinds />
      <Desk x={300} y={1010} />
      {/* Mia far in the back, through the glass */}
      <rect x={1180} y={480} width={600} height={360} rx={10} fill="#bfe3e6" opacity={0.5} />
      <Mia x={1460} y={840} frame={f} scale={0.75} facing={-1} eyes={v === 's25' ? 'closed' : 'normal'} mouth={v === 's25' ? 'grin' : 'smile'} look={-1} />
      <Hero x={560} y={1000} frame={f} scale={1.25} facing={1} eyes={v === 's25' && t > 0.55 ? 'wide' : t > 0.45 ? 'closed' : 'normal'} mouth={v === 's25' && t > 0.55 ? 'o' : 'flat'} sweat={v === 's25'} look={1} />
      {v === 's24' && t > 0.45 && (
        <g key={idx}>
          <Bubble f={f - Math.round(d * (0.45 + idx * 0.18))} start={0} x={560} y={300} tx={560} ty={hHead - 80} text={boring[idx]} w={520} size={56} cps={2} fill="#efe6d2" ink="#6a5a40" />
        </g>
      )}
      {v === 's24' && t < 0.45 && <Badge x={960} y={150} title="4:00 PM" value="FIGHT BACK" frame={f} start={4} color="#ffcf4a" />}
      {v === 's25' && (
        <g>
          <Bubble f={f} start={2} x={560} y={300} tx={560} ty={hHead - 80} text="Beige paint. Beige paint. Boring beige... her laugh is so... NO! BEIGE PAINT!" w={640} size={44} cps={1.0} fill={t > 0.45 ? '#ffd3e6' : '#efe6d2'} ink="#5a1236" />
          <Hearts f={f} x={560} y={420} start={d * 0.4} count={12} spread={500} />
          <Hearts f={f} x={1460} y={600} start={d * 0.5} count={6} spread={120} size={0.8} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- s26-s30 stairwell (+ s29 Mia waiting flashback)
const Stairwell: React.FC<SceneProps & V> = ({ f, d, v }) => {
  const t = f / d;
  const hx = 520, hy = 980;
  const hHead = headY(hy, 1.3);
  const herOn = v === 's27' || v === 's28' || v === 's30';
  return (
    <g>
      <rect width={W} height={H} fill="#3a3550" />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={760 + i * 130} y={980 - i * 90} width={1300} height={90} fill={i % 2 ? '#4a4462' : '#524b6c'} />
      ))}
      <path d="M 760 760 L 1930 -50" stroke="#9aa1b0" strokeWidth={12} />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={800 + i * 130} y={700 - i * 90} width={8} height={90} fill="#9aa1b0" />
      ))}
      <rect x={120} y={140} width={300} height={130} rx={8} fill="#2a2638" />
      <text x={270} y={225} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#7cff9a" opacity={0.85}>
        EXIT
      </text>
      <rect x={0} y={980} width={W} height={100} fill="#2a2638" />
      <Hero x={hx} y={hy} frame={f} scale={1.3} facing={1} eyes={herOn ? 'wide' : 'normal'} mouth={v === 's30' ? 'o' : herOn ? 'o' : 'flat'} look={0.6} sweat={v === 's30'} />
      {(v === 's26' && t > 0.55) || herOn ? (
        <Link f={f} x1={1920} y1={180} x2={hx + 20} y2={hHead - 50} on={v === 's26' ? ease(f, d * 0.55, d * 0.75) : 1} />
      ) : null}
      {v === 's27' && <Bubble f={f} start={2} x={1300} y={300} tx={1900} ty={120} text="Why is he avoiding me? Did I scare him off?" w={600} size={44} cps={0.85} {...HER} />}
      {v === 's28' && <BigText x={1150} y={420} text="NOW YOU HEAR HER" frame={f} start={Math.round(d * 0.25)} size={96} color={PINK} />}
      {v === 's30' && <BigText x={1150} y={420} text="EVERY. SINGLE. MORNING." frame={f} start={Math.round(d * 0.55)} size={84} color="#ffcf4a" />}
    </g>
  );
};

const MiaWaiting: React.FC<SceneProps> = ({ f, d }) => {
  const days = Math.round(interpolate(f, [d * 0.15, d * 0.8], [1, 500], clamp));
  const flick = Math.floor(f / 6) % 2;
  return (
    <g>
      <ElevatorBack />
      <ElevatorDoors open={0} floor={1} wall={flick ? '#4a3b60' : '#45375a'} />
      <Mia x={1180} y={1060} frame={f} scale={1.4} facing={-1} eyes="normal" mouth="smile" arms="hold" holding="coffee" look={-1} />
      <Bubble f={f} start={2} x={1200} y={370} tx={1180} ty={headY(1060, 1.4) - 80} text="Two years I've taken the 8:45 elevator just to see him. And he never says a word." w={620} size={42} cps={0.8} {...HER} />
      <Counter x={300} y={150} title="MORNINGS WAITED" from={1} to={500} frame={f} start={Math.round(d * 0.15)} dur={Math.round(d * 0.65)} color={PINK} />
      <text x={300} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" opacity={0.7}>
        DAY {days}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------- s40 the new voice
const NewVoice: React.FC<SceneProps> = ({ f, d }) => {
  const k = ease(f, 0, d * 0.25);
  return (
    <g>
      <rect width={W} height={H} fill="#140a24" />
      <rect width={W} height={H} fill="url(#nvG)" />
      <defs>
        <radialGradient id="nvG" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor="#a259ff" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000" stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <Door x={760} y={980} color="#2a1a3a" open={0.4} />
      <rect y={980} width={W} height={100} fill="#0d0716" />
      <ellipse cx={960} cy={700} rx={260 + 20 * Math.sin(f / 6)} ry={420} fill="#a259ff" opacity={0.18 * k} />
      <Person x={960} y={1000} frame={f} scale={1.45} hair="long" hairTint="#141018" shirt="#5a1a8a" dress lashes lips="#c64cff" blush={false} eyes="normal" mouth="smile" look={0} arms="hips" opacity={k} phase={3} />
      <Bubble f={f} start={Math.round(d * 0.15)} x={960} y={330} tx={960} ty={headY(1000, 1.45) - 90} text="Hi there... I heard everything. Every single thought." kind="speech" w={600} size={46} cps={0.6} fill="#2a1240" ink="#e6ccff" glow="#a259ff" />
      <BigText x={960} y={900} text="TO BE CONTINUED..." frame={f} start={Math.round(d * 0.72)} size={80} color="#c9a0ff" />
    </g>
  );
};

// ---------------------------------------------------------------- countdown clock per scene: seconds left at scene start, story seconds per frame
const hm = (h: number, m: number, s = 0) => h * 3600 + m * 60 + s;
const CLOCK: Record<string, [number, number?, number?]> = {
  s01: [hm(15, 14, 20)], s02: [hm(15, 14, 15)], s03: [hm(15, 14, 9)],
  s04: [hm(2, 13, 0)],
  s06: [hm(16, 50, 0)], s07: [hm(16, 20, 0)], s08: [hm(16, 19, 50)],
  s09: [hm(15, 15, 0)], s10: [hm(15, 14, 52)], s11: [hm(15, 14, 45)], s12: [hm(15, 14, 40)], s13: [hm(15, 14, 32)], s14: [hm(15, 14, 26)], s15: [hm(15, 14, 20)], s16: [hm(15, 14, 10)],
  s17: [hm(14, 30, 0)],
  s18: [hm(11, 30, 0)], s19: [hm(11, 29, 40)], s20: [hm(11, 29, 30)], s21: [hm(11, 29, 26)], s22: [hm(11, 29, 18)],
  s24: [hm(8, 0, 0)], s25: [hm(7, 59, 40)],
  s26: [hm(5, 45, 0)], s27: [hm(5, 44, 46)], s28: [hm(5, 44, 40)], s30: [hm(5, 44, 20)],
  s31: [hm(2, 13, 0)], s32: [hm(2, 12, 50)], s33: [hm(2, 12, 40)], s34: [hm(2, 12, 30)], s35: [hm(2, 12, 20)], s36: [hm(2, 12, 0)], s37: [hm(2, 11, 50)],
  s38: [hm(0, 0, 9), undefined, 0],
};

const withClock = (id: string, C: React.FC<SceneProps>): React.FC<SceneProps> => {
  const c = CLOCK[id];
  const Wrapped: React.FC<SceneProps> = (p) => (
    <g>
      <C {...p} />
      {id === 's05' ? (
        <Clock f={p.f} left={p.f < p.d * 0.45 ? 24 * 3600 : 17 * 3600} />
      ) : id === 's38' ? (
        <Clock f={p.f} left={hm(0, 0, 9)} to={0} dur={Math.round(p.d * 0.3)} />
      ) : c ? (
        <Clock f={p.f} left={c[0]} />
      ) : null}
    </g>
  );
  return Wrapped;
};

const E = (v: string): React.FC<SceneProps> => (p) => <Elevator {...p} v={v} />;
const R = (v: string): React.FC<SceneProps> => (p) => <Rooftop {...p} v={v} />;
const C = (v: string): React.FC<SceneProps> => (p) => <Cafeteria {...p} v={v} />;
const O = (v: string): React.FC<SceneProps> => (p) => <Office {...p} v={v} />;
const S = (v: string): React.FC<SceneProps> => (p) => <Stairwell {...p} v={v} />;
const T = (v: string): React.FC<SceneProps> => (p) => <ThoughtStreet {...p} v={v} />;

const BASE: Record<string, React.FC<SceneProps>> = {
  s01: E('s01'), s02: E('s02'), s03: E('s03'), s04: R('s04'), s05: Bedroom, s06: Mirror, s07: T('s07'), s08: T('s08'),
  s09: E('s09'), s10: E('s10'), s11: E('s11'), s12: E('s12'), s13: E('s13'), s14: E('s14'), s15: E('s15'), s16: E('s16'),
  s17: MiaNotes, s18: C('s18'), s19: C('s19'), s20: C('s20'), s21: C('s21'), s22: C('s22'), s23: Comments, s24: O('s24'), s25: O('s25'),
  s26: S('s26'), s27: S('s27'), s28: S('s28'), s29: MiaWaiting, s30: S('s30'),
  s31: R('s31'), s32: R('s32'), s33: R('s33'), s34: R('s34'), s35: R('s35'), s36: R('s36'), s37: R('s37'), s38: R('s38'),
  s39: E('s39'), s40: NewVoice,
};

export const MAP: Record<string, React.FC<SceneProps>> = Object.fromEntries([...Object.entries(BASE).map(([k, c]) => [k, withClock(k, c)]), ['default', BASE.s01]]);

void H; void Cloud; void Hud; void rnd; void Coffee;
