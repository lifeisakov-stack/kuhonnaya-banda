import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "./theme";
import { At, Card, Cam, Counter, Dark, Label, Mark, Ocean, Paper, Punch, Title, clamp, lerp, pop, prog, roll } from "./ui";
import { Boat, Car, Fish, Heli, Penguin, Stick } from "./animals";
import { Orca, Seal, Shark } from "./painted";
import { BrainIcon, Bolt, Cage, Drop, FamilyTree, GeoMap, Jaw, LiverIcon, Menu, Num, Pyramid, Rock, Splash, Star, Stopwatch, Throne, TopOrca, TopShark, Viewfinder } from "./props";
import { useAt, useDur } from "./words";
import { EPIC } from "./fonts";

const useD = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = useDur();
  const at = useAt();
  return { f, d, fps, at };
};

/* ------------------------------------------------------------------ shared sets */
const NightBeach: React.FC<{ day?: boolean; children?: React.ReactNode }> = ({ day, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: day ? "linear-gradient(180deg,#7fb6c9 0%,#c9dfe3 48%,#2c6f86 48.2%,#0f4256 64%)" : "linear-gradient(180deg,#050b14 0%,#0d1b2a 48%,#0a2a38 48.2%,#06202b 64%)" }}>
      {!day && <div style={{ position: "absolute", left: 1500, top: 120, width: 110, height: 110, borderRadius: 60, background: "#e9edf0", boxShadow: "0 0 80px rgba(233,237,240,0.5)" }} />}
      {!day && new Array(40).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 397) % 1920, top: (i * 131) % 480, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.5 * Math.abs(Math.sin(f / 30 + i)) }} />)}
      {/* waves */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: -100 + Math.sin(f / 30 + i) * 40, right: -100, top: 560 + i * 50, height: 4, background: "rgba(220,240,245,0.25)", borderRadius: 4 }} />
      ))}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 720 C400 ${690 + Math.sin(f / 20) * 6} 900 700 1920 ${680 + Math.sin(f / 25) * 6} L1920 1080 L0 1080 Z`} fill={day ? C.sand : "#3b3424"} />
        <path d="M0 760 C500 730 1000 745 1920 720" stroke={day ? "#d9c9a3" : "#4c4430"} strokeWidth={6} fill="none" />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

const Flashlight: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x - 360, top: y - 220, width: 720, height: 440, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(255,245,200,0.32) 0%, rgba(255,245,200,0.1) 45%, rgba(0,0,0,0) 70%)" }} />
);

const Carcass: React.FC<{ x: number; y: number; w?: number; rot?: number; at?: number }> = ({ x, y, w = 520, rot = 6, at = 0 }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 12);
  return (
    <At x={x} y={y} rot={rot} scale={0.8 + 0.2 * p} opacity={Math.min(1, p * 2)}>
      <div style={{ filter: "saturate(0.3) brightness(0.8)" }}><Shark w={w} speed={0} cut /></div>
    </At>
  );
};

const ChapterCard: React.FC<{ n: string; t: string }> = ({ n, t }) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 16);
  return (
    <Dark>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.red, opacity: p }}>{n}</div>
        <div style={{ width: 600 * p, height: 4, background: C.red, margin: "24px 0" }} />
        <div style={{ fontFamily: EPIC, fontSize: 150, letterSpacing: 6, color: C.white, opacity: p, translate: `0 ${(1 - p) * 30}px`, textShadow: "0 0 40px rgba(127,211,234,0.35)" }}>{t}</div>
      </div>
    </Dark>
  );
};

const Swim: React.FC<{ from: [number, number]; to: [number, number]; a?: number; b: number; children: React.ReactNode; flip?: boolean; rot?: number; scale?: number; opacity?: number }> = ({ from, to, a = 0, b, children, flip, rot, scale, opacity }) => {
  const f = useCurrentFrame();
  return <At x={lerp(f, a, b, from[0], to[0])} y={lerp(f, a, b, from[1], to[1]) + Math.sin(f / 18) * 6} flip={flip} rot={rot} scale={scale} opacity={opacity}>{children}</At>;
};

/* ------------------------------------------------------------------ scenes */
const S0 = () => {
  const { f, at } = useD();
  const w = at("wound", 0.75);
  const lx = interpolate(f, [0, 90, 160], [300, 1100, 900], clamp);
  return (
    <Cam to={1.08} ox={45} oy={70}>
      <NightBeach>
        <Carcass x={900} y={790} at={6} />
        <Flashlight x={lx} y={790} />
        {f > w && (
          <div style={{ position: "absolute", left: 955, top: 790, width: 170, height: 115, border: `5px dashed ${C.red}`, borderRadius: 10, opacity: pop(f, w) }} />
        )}
        <Label x={1130} y={720} at={w + 4} bg={C.red}>One neat wound</Label>
        <Label x={130} y={110} at={4} size={34} bg="rgba(0,0,0,0.6)">South Africa · 2017</Label>
      </NightBeach>
    </Cam>
  );
};

const S1 = () => {
  const { f, at } = useD();
  const lv = at("liver", 0.55);
  const gone = at("gone", 0.85);
  return (
    <Dark>
      <Cam to={1.1}>
        <At x={960} y={560}><Shark w={1250} speed={0} xray liver={prog(f, gone - 4, gone + 10)} /></At>
        {f > lv && f < gone && <div style={{ position: "absolute", left: 960 + 50, top: 560 + 30, width: 260, height: 120, borderRadius: "50%", border: `5px solid ${C.yellow}`, translate: "-50% -50%", opacity: 0.5 + 0.5 * Math.sin(f / 3) }} />}
        <Punch at={gone} color={C.red} y={880} size={110}>Liver: missing</Punch>
      </Cam>
      <Counter label="CARCASSES" value="1" at={6} />
    </Dark>
  );
};

const S2 = () => {
  const { f, d, at } = useD();
  const four = at("four", 0.1);
  const dis = at("disappeared", 0.78);
  const pts = [[420, 820, -4], [1450, 840, 8], [700, 950, 3], [1200, 990, -7]];
  return (
    <>
      {f < dis - 2 ? (
        <NightBeach day>
          <Carcass x={950} y={790} w={420} at={0} />
          {pts.map((p, i) => <Carcass key={i} x={p[0]} y={p[1]} rot={p[2]} w={360} at={four + 6 + i * 9} />)}
          <Label x={960} y={140} center at={at("same", 0.4)} size={54}>Same wound.</Label>
        </NightBeach>
      ) : (
        <Ocean>
          {[0, 1, 2].map((i) => (
            <Swim key={i} from={[700 + i * 250, 400 + i * 160]} to={[2300 + i * 200, 380 + i * 160]} a={dis} b={d} flip={false} opacity={interpolate(f, [dis, d], [1, 0.1], clamp)}>
              <div style={{ filter: "brightness(0.6)" }}><Shark w={300 - i * 40} speed={2} phase={i} /></div>
            </Swim>
          ))}
          <Punch at={dis + 4} size={100} y={160}>It disappeared.</Punch>
        </Ocean>
      )}
      <Counter label="CARCASSES" value={String(Math.min(5, 1 + Math.max(0, Math.floor((f - four - 6) / 9) + 1)))} />
      <Counter label="LIVERS MISSING" value="4" color={C.red} y={210} at={four + 44} />
    </>
  );
};

const QCard: React.FC<{ x: number; at: number; label: string; children: React.ReactNode; bad?: number; reveal?: number }> = ({ x, at, label, children, bad, reveal }) => {
  const f = useCurrentFrame();
  const flip = reveal !== undefined ? prog(f, reveal, reveal + 10) : 1;
  const showFront = reveal === undefined || flip > 0.5;
  return (
    <Card x={x} y={600} w={440} h={500} at={at} bg="#0d2a36" border={`3px solid ${reveal !== undefined && showFront ? C.red : "rgba(150,210,225,0.35)"}`}>
      <div style={{ scale: `${Math.abs(1 - 2 * Math.min(flip, 1)) || 0.02} 1`, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {showFront ? children : <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 200, color: C.red }}>?</div>}
        <div style={{ position: "absolute", bottom: 30, fontFamily: FONT, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: "#dfeaee" }}>{showFront ? label : "???"}</div>
      </div>
      {bad !== undefined && f > bad && <div style={{ position: "absolute", right: 20, top: 20 }}><Mark ok={false} size={70} at={bad} /></div>}
    </Card>
  );
};

const S3 = () => {
  const { at } = useD();
  const sh = at("sharks", 0.3, 1);
  const bo = at("boats", 0.45);
  const kw = at("killer", 0.7);
  return (
    <Dark>
      <Title y={100} size={72}>What scares a great white?</Title>
      <QCard x={420} at={sh - 4} label="OTHER SHARKS" bad={sh + 8}><Shark w={340} speed={0.6} /></QCard>
      <QCard x={960} at={bo - 4} label="BOATS" bad={bo + 8}><Boat w={320} /></QCard>
      <QCard x={1500} at={sh} label="2 KILLER WHALES" reveal={kw}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}><Orca w={300} fin="port" /><Orca w={300} fin="starboard" phase={1} /></div>
      </QCard>
    </Dark>
  );
};

const S4 = () => {
  const { f, d, at } = useD();
  const th = at("throne", 0.55);
  const part = at("part", 0.88);
  const fall = prog(f, th + 4, th + 24);
  return (
    <Ocean>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "linear-gradient(180deg,#0b2a35,#071a22)" }} />
      <At x={960} y={760}><Throne w={440} crack={prog(f, th, th + 14)} /></At>
      <At x={960} y={430 + fall * 60} rot={fall * 12}><Shark w={420} crown={fall < 0.4} /></At>
      {fall > 0.4 && <At x={1060} y={interpolate(f, [th + 10, th + 30], [380, 900], clamp)} rot={f * 3}><svg viewBox="0 0 64 40" width={70}><path d="M0 40 L6 6 L20 26 L32 0 L44 26 L58 6 L64 40 Z" fill={C.yellow} /></svg></At>}
      <Swim from={[-300, 300]} to={[420, 330]} b={th}><Orca w={460} fin="port" /></Swim>
      <Swim from={[2200, 320]} to={[1500, 300]} b={th} flip><Orca w={460} fin="starboard" phase={2} /></Swim>
      <Label x={960} y={1000} center at={8} bg="rgba(5,15,20,0.8)">King of the ocean</Label>
      {f > part && <At x={1600} y={720} scale={pop(f, part)}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><LiverIcon w={130} /><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 90, color: C.yellow }}>?</span></div></At>}
      {d < 0 && null}
    </Ocean>
  );
};

const S5 = () => <ChapterCard n="CHAPTER 1" t="THE GREAT WHITE" />;

const S6 = () => {
  const { f, at } = useD();
  const car = at("car", 0.7);
  const ton = at("tonnes", 0.45);
  const lp = prog(f, 8, 30);
  return (
    <Ocean>
      <At x={860} y={480}><Shark w={1100} speed={0.7} /></At>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={`M330 260 L${330 + 1060 * lp} 260`} stroke={C.yellow} strokeWidth={4} />
        <path d="M330 240 L330 280" stroke={C.yellow} strokeWidth={4} />
        {lp > 0.98 && <path d="M1390 240 L1390 280" stroke={C.yellow} strokeWidth={4} />}
      </svg>
      <Label x={860} y={210} center at={14} color={C.yellow} size={44}>Up to ~6 m</Label>
      <At x={1640} y={790}><Stick h={190} wave /></At>
      <Label x={1640} y={920} center at={6} size={26}>You · 1.8 m</Label>
      <At x={760} y={860} scale={pop(f, car)} opacity={f > car ? 1 : 0}><Car w={360} /></At>
      <Label x={1060} y={860} at={ton} size={44} bg="rgba(5,15,20,0.8)">≈ 2 tonnes</Label>
      {f > car && <Punch at={car + 6} y={1000} size={60} color={C.yellow}>A car. With teeth.</Punch>}
    </Ocean>
  );
};

const S7 = () => {
  const { at } = useD();
  return (
    <Dark>
      <At x={960} y={520}><Jaw w={1500} /></At>
      <Label x={960} y={110} center at={6} size={64} color={C.white}>~300 serrated teeth</Label>
      <Punch at={at("conveyor", 0.75)} y={960} size={68} color={C.yellow}>A conveyor belt of knives</Punch>
    </Dark>
  );
};

const S8 = () => {
  const { f, d, at } = useD();
  const heart = at("electric", 0.2);
  const blood = at("blood", 0.35);
  const rise = at("rises", 0.6);
  const hit = at("hits", 0.8);
  const sy = interpolate(f, [rise, hit], [1250, 330], { ...clamp });
  const flung = prog(f, hit, hit + 20);
  return (
    <Ocean>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 250, background: "linear-gradient(180deg,#87c3d4 0%,#3d8ba3 100%)", opacity: 0.25 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 248, height: 6, background: "rgba(220,245,250,0.5)" }} />
      <At x={1000 + (f < hit ? Math.sin(f / 10) * 30 : 0)} y={262 - flung * 220 + flung * flung * 120} rot={-flung * 120}><Seal w={220} /></At>
      {f > rise && <At x={1010} y={sy} rot={-80}><Shark w={520} speed={2.2} /></At>}
      <Splash at={hit} w={500} />
      <div style={{ position: "absolute", left: 140, top: 360, display: "flex", flexDirection: "column", gap: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: pop(f, heart) }}><Bolt w={50} /><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 2 }}>SENSES HEARTBEATS</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: pop(f, blood) }}><Drop w={44} /><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 2 }}>SMELLS BLOOD</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: pop(f, at("ambush", 0.5)) }}><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.red }}>↑</span><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 2 }}>AMBUSH FROM BELOW</span></div>
      </div>
      {d < 0 && null}
    </Ocean>
  );
};

const S9 = () => {
  const { f, at } = useD();
  const thought = at("thought", 0.8);
  return (
    <Dark>
      <Title y={90}>The food chain</Title>
      <Pyramid levels={["", "SEALS", "FISH", "KRILL"]} at={4} />
      <At x={960} y={340 + (f > thought ? Math.sin(f) * 4 : 0)} scale={pop(f, 20)}><Shark w={360} crown /></At>
      {f > thought && <Punch at={thought} y={900} size={90} color={C.red}>…or so we thought</Punch>}
    </Dark>
  );
};

const S10 = () => {
  const { f, at } = useD();
  const six = at("six", 0.4);
  const three = at("three", 0.75);
  const tilt = interpolate(f, [three, three + 18], [0, -9], clamp);
  return (
    <Ocean>
      <Swim from={[2300, 380]} to={[1220, 380]} b={40} flip><Orca w={900} speed={0.7} /></Swim>
      <At x={420} y={420}><Shark w={460} speed={1.1} /></At>
      <Label x={1220} y={150} center at={at("eight", 0.25)} size={46} color={C.yellow}>Up to 8–9 m</Label>
      {/* seesaw */}
      <div style={{ position: "absolute", left: 960, top: 860, translate: "-50% -50%", opacity: pop(f, six) }}>
        <svg width={1000} height={300} viewBox="0 0 1000 300" style={{ overflow: "visible" }}>
          <path d="M470 290 L500 200 L530 290 Z" fill="#8fa7b0" />
          <g style={{ transformOrigin: "500px 200px", rotate: `${tilt}deg` }}>
            <rect x={60} y={190} width={880} height={16} rx={8} fill="#cfd8dc" />
            <text x={150} y={170} fill="#fff" fontFamily="Inter Display" fontWeight={900} fontSize={60}>2 T</text>
            <text x={760} y={170} fill={C.red} fontFamily="Inter Display" fontWeight={900} fontSize={60}>6 T</text>
          </g>
        </svg>
      </div>
      {f > three && <Label x={960} y={980} center at={three} bg={C.red} size={40}>3× heavier</Label>}
    </Ocean>
  );
};

const Row: React.FC<{ k: string; a: React.ReactNode; b: React.ReactNode; at: number; circle?: number }> = ({ k, a, b, at, circle }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 10);
  return (
    <div style={{ display: "flex", alignItems: "center", height: 92, opacity: p, translate: `${(1 - p) * -30}px 0`, position: "relative" }}>
      <div style={{ width: 360, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.ink, letterSpacing: 2 }}>{k}</div>
      <div style={{ width: 360, textAlign: "center" }}>{a}</div>
      <div style={{ width: 360, textAlign: "center" }}>{b}</div>
      {circle !== undefined && f > circle && (
        <svg width={420} height={130} style={{ position: "absolute", left: 690, top: -20 }}><ellipse cx={210} cy={65} rx={190} ry={52} stroke={C.red} strokeWidth={6} fill="none" strokeDasharray={1300} strokeDashoffset={1300 * (1 - prog(f, circle, circle + 14))} /></svg>
      )}
    </div>
  );
};
const S11 = () => {
  const { f, at } = useD();
  const lose = at("lose", 0.85);
  return (
    <Paper>
      <div style={{ position: "absolute", left: 300, top: 150 }}>
        <div style={{ display: "flex", height: 80, alignItems: "center", marginLeft: 360 }}>
          <div style={{ width: 360, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#566", letterSpacing: 3 }}>SHARK</div>
          <div style={{ width: 360, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink, letterSpacing: 3 }}>ORCA</div>
        </div>
        <Row k="TEETH" a={<Mark ok at={at("teeth", 0.2) + 8} />} b={<Mark ok={false} at={at("teeth", 0.2) + 14} />} at={at("teeth", 0.2)} />
        <Row k="BITE" a={<Mark ok at={at("bite", 0.4) + 8} />} b={<Mark ok={false} at={at("bite", 0.4) + 14} />} at={at("bite", 0.4)} />
        <Row k="SIZE" a={<Mark ok={false} at={lose - 20} />} b={<Mark ok at={lose - 14} />} at={lose - 24} />
        <Row k="BRAIN" a={<Mark ok={false} at={lose - 6} />} b={<Mark ok at={lose} />} at={lose - 10} circle={lose + 4} />
        <Row k="TEAM" a={<Mark ok={false} at={lose + 8} />} b={<Mark ok at={lose + 12} />} at={lose + 4} />
      </div>
      {f > lose + 10 && <div style={{ position: "absolute", left: 1500, top: 880, rotate: "-8deg", fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.red, border: `5px solid ${C.red}`, padding: "8px 22px", borderRadius: 50, opacity: pop(f, lose + 10) }}>WHY?</div>}
    </Paper>
  );
};

const S12 = () => {
  const { f, d, at } = useD();
  const brain = at("brain", 0.45);
  const fam = at("family", 0.7);
  return (
    <Ocean>
      <At x={960} y={560}><Orca w={640} /></At>
      <At x={1010} y={250 + Math.sin(f / 12) * 8} scale={pop(f, brain)}><BrainIcon w={200} /></At>
      {[0, 1, 2].map((i) => (
        <Swim key={i} from={[i % 2 ? 2300 : -400, 300 + i * 260]} to={[i === 0 ? 400 : i === 1 ? 1550 : 380, 300 + i * 230]} a={fam} b={fam + 30} flip={i % 2 === 1}>
          <Orca w={320} phase={i} fin={i === 2 ? "female" : "tall"} />
        </Swim>
      ))}
      <Label x={960} y={960} center at={fam + 20} size={60} color={C.yellow}>Teamwork</Label>
      {d < 0 && null}
    </Ocean>
  );
};

const S13 = () => {
  const { f, at } = useD();
  const prey = at("different", 0.65);
  return (
    <Dark>
      <FamilyTree at={4} />
      <div style={{ position: "absolute", left: 1530, top: 340, display: "flex", flexDirection: "column", gap: 30, opacity: pop(f, prey) }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.yellow, letterSpacing: 3 }}>LOCAL MENUS</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Fish w={70} /><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#fff" }}>FISH</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Seal w={90} /><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#fff" }}>SEALS</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: pop(f, prey + 12) }}><Shark w={90} speed={0} /><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.red }}>SHARKS?</span></div>
      </div>
    </Dark>
  );
};

const S14 = () => {
  const { at } = useD();
  const plan = at("plan", 0.8);
  const box = (x: number, a: number, name: string, items: [string, number][], art: React.ReactNode) => (
    <Card x={x} y={560} w={640} h={640} at={a} bg="#0d2a36" border="3px solid rgba(150,210,225,0.35)">
      <div style={{ padding: 40, color: "#fff", fontFamily: FONT }}>
        <div style={{ fontWeight: 900, fontSize: 52, letterSpacing: 4 }}>{name}</div>
        <div style={{ height: 230, display: "flex", alignItems: "center", justifyContent: "center" }}>{art}</div>
        {items.map(([t, s]) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 16, fontWeight: 800, fontSize: 44, letterSpacing: 3, marginTop: 10 }}><Mark ok at={s} />{t}</div>
        ))}
      </div>
    </Card>
  );
  return (
    <Dark>
      {box(560, 2, "SHARK", [["BODY", 10]], <Shark w={420} />)}
      {box(1360, at("orca", 0.4), "ORCA", [["BODY", at("orca", 0.4) + 8], ["A PLAN", plan]], <Orca w={420} />)}
    </Dark>
  );
};

const S15 = () => {
  const { d, at } = useD();
  const cal = at("california", 0.75);
  return (
    <>
      <GeoMap from={{ lon: 0, lat: 15, scale: 300 }} to={{ lon: -121, lat: 37, scale: 2400 }} a={cal - 30} b={cal + 20}
        markers={[{ lon: 19.35, lat: -34.58, label: "SOUTH AFRICA", at: at("africa", 0.4) }, { lon: -122.4, lat: 37.77, label: "CALIFORNIA", at: cal }]} />
      <Title y={940} at={8} size={60}>Chapter 2 · The day the sharks ran</Title>
      {d < 0 && null}
    </>
  );
};

const S16 = () => {
  const { at } = useD();
  return (
    <>
      <GeoMap from={{ lon: -122.6, lat: 37.7, scale: 30000 }} to={{ lon: -122.7, lat: 37.72, scale: 36000 }} a={0} b={300}
        markers={[{ lon: -122.42, lat: 37.77, label: "SAN FRANCISCO", at: 4, color: C.yellow }, { lon: -123.0, lat: 37.7, label: "FARALLON ISLANDS", at: at("farallon", 0.25), side: "l" }]} />
      <Counter label="DATE" value="OCT 1997" at={2} />
      <Card x={1420} y={760} w={560} h={250} at={at("restaurant", 0.8)} bg="#2a1416" border={`4px solid ${C.yellow}`} rot={-3}>
        <div style={{ textAlign: "center", padding: 30, fontFamily: FONT }}>
          <div style={{ fontWeight: 900, fontSize: 54, letterSpacing: 4, color: C.yellow }}>SEAL BUFFET</div>
          <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 3, color: "#f3d9a8", marginTop: 12 }}>★ OPEN EVERY AUTUMN ★</div>
          <div style={{ fontWeight: 700, fontSize: 24, color: "#cfa", marginTop: 10 }}>regulars: great whites</div>
        </div>
      </Card>
    </>
  );
};

const S17 = () => {
  const { f } = useD();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#9cc8d6 0%,#d8e8ea 50%,#2e7189 50.2%,#0d3d50 100%)" }}>
      <At x={lerp(f, 0, 240, 700, 1000, false)} y={510 + Math.sin(f / 15) * 6}><Boat w={520} /></At>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: -50 + Math.sin(f / 25 + i) * 30, right: -50, top: 560 + i * 60, height: 4, background: "rgba(230,245,250,0.3)" }} />)}
      <Viewfinder />
    </AbsoluteFill>
  );
};

const S18 = () => {
  const { f } = useD();
  const r = prog(f, 0, 40);
  return (
    <Ocean tint="#16506a">
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 140, background: "rgba(200,235,245,0.18)" }} />
      <At x={960} y={interpolate(r, [0, 1], [1100, 520])} rot={-38}>
        <div style={{ position: "relative" }}>
          <Orca w={820} fin="female" mouthOpen={6} />
          <div style={{ position: "absolute", left: 630, top: 225, rotate: "72deg" }}><Shark w={320} speed={0.3} scared /></div>
        </div>
      </At>
      <Label x={960} y={1000} center at={20} size={30} bg="rgba(0,0,0,0.65)">Farallon Islands · 4 Oct 1997</Label>
      <Label x={1460} y={240} at={30} size={40} color={C.yellow}>~3 m shark</Label>
    </Ocean>
  );
};

const S19 = () => {
  const { f, d, at } = useD();
  const lv = at("liver", 0.4);
  const left = at("left", 0.8);
  return (
    <Ocean>
      <Swim from={[960, 600]} to={[2400, 520]} a={left} b={d + 20}><Orca w={520} fin="female" /></Swim>
      <Swim from={[700, 760]} to={[2200, 700]} a={left} b={d + 30}><Orca w={420} phase={1} /></Swim>
      <Card x={960} y={300} w={520} h={200} at={lv} bg="#f4f1ea">
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: 30 }}><LiverIcon w={140} /><div style={{ fontWeight: 900, fontSize: 52, letterSpacing: 3 }}>LIVER ONLY</div></div>
      </Card>
      {f > left - 20 && <At x={600} y={900} rot={8} opacity={0.6}><div style={{ filter: "saturate(0.2) brightness(0.6)" }}><Shark w={300} speed={0} cut /></div></At>}
    </Ocean>
  );
};

const S20 = () => {
  const { f, d, at } = useD();
  const leave = at("left", 0.35);
  const stop = at("stop", 0.85);
  const dots = new Array(9).fill(0).map((_, i) => ({ a: (i / 9) * Math.PI * 2 + 0.3, r: 120 + (i % 3) * 70 }));
  return (
    <Dark>
      <div style={{ position: "absolute", left: 960, top: 540, translate: "-50% -50%" }}>
        <svg width={900} height={900} viewBox="-450 -450 900 900">
          {[140, 260, 380].map((r) => <circle key={r} r={r} fill="none" stroke="rgba(61,220,132,0.25)" strokeWidth={3} />)}
          <path d="M0 0 L0 -400" stroke="rgba(61,220,132,0.3)" strokeWidth={3} />
          <path d={`M0 0 L${400 * Math.cos(f / 12)} ${400 * Math.sin(f / 12)} A400 400 0 0 0 ${400 * Math.cos(f / 12 - 0.7)} ${400 * Math.sin(f / 12 - 0.7)} Z`} fill="rgba(61,220,132,0.22)" />
          <path d="M-40 10 C-30 -24 30 -28 46 -4 C40 20 -20 30 -40 10 Z" fill="#3d5d4a" stroke={C.green} strokeWidth={3} />
          {dots.map((p, i) => {
            const out = interpolate(f, [leave + i * 4, leave + 40 + i * 4], [0, 1], clamp);
            const r = p.r + out * 500;
            return <circle key={i} cx={Math.cos(p.a) * r} cy={Math.sin(p.a) * r} r={12} fill={C.red} opacity={1 - out} />;
          })}
        </svg>
      </div>
      <Label x={960} y={80} center at={4} size={40}>Sharks at the island</Label>
      <Counter label="SEAL ATTACKS" value={f > stop ? "↓ ALMOST 0" : "NORMAL"} color={f > stop ? C.red : C.green} at={stop - 30} />
      {d < 0 && null}
    </Dark>
  );
};

const S21 = () => {
  const { f, at } = useD();
  const tag = at("tagged", 0.55);
  const tracks = ["M-300 -100 C-200 -260 100 -260 220 -120 C300 0 200 160 0 180 C-200 200 -320 60 -300 -100", "M-180 -60 C-100 -180 160 -160 180 -20 C200 120 0 200 -120 120 C-220 60 -240 -20 -180 -60", "M-380 40 C-300 -200 300 -300 360 -40 C400 140 140 260 -120 240 C-300 220 -400 140 -380 40"];
  return (
    <Ocean>
      <div style={{ position: "absolute", left: 960, top: 560, translate: "-50% -50%" }}>
        <svg width={1000} height={700} viewBox="-500 -350 1000 700">
          <path d="M-60 10 C-40 -40 50 -40 70 -6 C60 30 -30 44 -60 10 Z" fill="#3d5d4a" stroke={C.landEdge} strokeWidth={3} />
          {tracks.map((t, i) => <path key={i} d={t} stroke={[C.yellow, "#7fd3ea", C.green][i]} strokeWidth={4} fill="none" strokeDasharray="14 10" opacity={0.85} pathLength={1000} strokeDashoffset={interpolate(f, [tag, tag + 120], [1000, 0], clamp)} />)}
        </svg>
      </div>
      {[0, 1, 2].map((i) => (
        <At key={i} x={420 + i * 540} y={220 + (i % 2) * 40} scale={pop(f, tag + i * 6)}>
          <div style={{ position: "relative" }}><Shark w={380} phase={i} /><div style={{ position: "absolute", left: 180, top: 40, width: 18, height: 18, borderRadius: 9, background: C.yellow, boxShadow: `0 0 ${10 + 10 * Math.abs(Math.sin(f / 6))}px ${C.yellow}` }} /></div>
        </At>
      ))}
      <Label x={960} y={1000} center at={at("jorgensen", 0.3)} size={34} bg="rgba(0,0,0,0.65)">Jorgensen et al. · Scientific Reports · 2019</Label>
    </Ocean>
  );
};

const S22 = () => {
  const { f, at } = useD();
  const showed = at("showed", 0.15);
  const day = at("day", 0.4);
  const hours = at("hours", 0.85);
  return (
    <Dark>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d="M160 620 L1760 620" stroke="#8fa7b0" strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${200 + i * 250} 605 L${200 + i * 250} 635`} stroke="#8fa7b0" strokeWidth={4} />)}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 420 + i * 40;
          const flee = prog(f, showed + 10, day + 10);
          return <path key={i} d={`M160 ${y} L620 ${y} C760 ${y} 820 ${y - 250 - i * 30} 1100 ${y - 330 - i * 20}`} stroke={C.red} strokeWidth={5} fill="none" pathLength={100} strokeDasharray="100" strokeDashoffset={100 - (40 + 60 * flee)} opacity={0.85} />;
        })}
      </svg>
      <At x={620} y={700} scale={pop(f, showed)}><Orca w={240} /></At>
      <Label x={620} y={790} center at={showed} size={26}>Orcas arrive</Label>
      <Punch at={day} y={180} size={96} color={C.white}>Gone within a day</Punch>
      {f > hours && <Label x={620} y={860} center at={hours} size={30} bg="rgba(229,56,59,0.8)">orcas stayed: a few hours</Label>}
      <Label x={1500} y={700} center at={at("season", 0.6)} size={30} color={C.dim}>sharks: gone for the season</Label>
    </Dark>
  );
};

const S23 = () => {
  const { f, at } = useD();
  const walk = at("walk", 0.25);
  const home = at("home", 0.5);
  const terror = at("terror", 0.9);
  const desks = new Array(8).fill(0).map((_, i) => ({ x: 380 + (i % 4) * 380, y: 640 + Math.floor(i / 4) * 280 }));
  return (
    <AbsoluteFill style={{ background: "#1b2a33" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "#22343f" }} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 260 + i * 400, top: 60, width: 260, height: 160, background: "#5c8aa0", border: "8px solid #33505e", opacity: 0.6 }} />)}
      {desks.map((d, i) => {
        const gone = f > home + i * 4;
        return (
          <div key={i} style={{ position: "absolute", left: d.x, top: d.y, translate: "-50% -50%" }}>
            {!gone && <div style={{ position: "absolute", left: 40, top: -150 }}><Stick h={150} color="#e8eef0" /></div>}
            <div style={{ width: 240, height: 20, background: "#8a6a4a", borderRadius: 4 }} />
            <div style={{ position: "absolute", left: 100, top: -70, width: 90, height: 60, background: "#0b1418", border: "4px solid #445" }}>
              {gone && <div style={{ fontFamily: MONO, fontSize: 11, color: C.yellow, padding: 4, lineHeight: 1.2 }}>OUT OF<br />OFFICE</div>}
            </div>
          </div>
        );
      })}
      <Swim from={[-400, 300]} to={[700, 300]} a={walk} b={walk + 30}><Orca w={380} tie fin="port" /></Swim>
      <Swim from={[-500, 320]} to={[1180, 320]} a={walk + 6} b={walk + 36}><Orca w={380} tie fin="starboard" phase={1} /></Swim>
      {f > terror && <Punch at={terror} y={540} size={130} color={C.red}>That's terror.</Punch>}
    </AbsoluteFill>
  );
};

const S24 = () => {
  const { at } = useD();
  return (
    <>
      <GeoMap from={{ lon: -60, lat: 20, scale: 600 }} to={{ lon: 19.5, lat: -33.5, scale: 5200 }} a={0} b={70}
        markers={[{ lon: 19.35, lat: -34.58, label: "GANSBAAI", at: 60 }, { lon: 18.42, lat: -33.92, label: "CAPE TOWN", at: 66, color: C.yellow, side: "l" }]} />
      <Title y={940} at={at("hunted", 0.7)} size={60}>Chapter 3 · The surgeons</Title>
    </>
  );
};

/** sharks circling the cage: smooth turn (edge-on squash) instead of an instant flip, depth scale + blur behind */
const CageOrbit: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const a = f / 75 + (i * Math.PI * 2) / 3;
        const depth = Math.sin(a); // +1 front, -1 behind the cage
        const dir = -Math.sin(a); // horizontal velocity sign
        const sx = Math.max(-1, Math.min(1, dir * 2.5));
        const turn = Math.abs(sx) < 0.35 ? 0.35 * Math.sign(sx || 1) : sx;
        const sc = 0.78 + 0.28 * depth;
        return (
          <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * 640, top: 600 + depth * 200, transform: `translate(-50%,-50%) scale(${(turn * sc).toFixed(3)}, ${sc.toFixed(3)}) rotate(${Math.cos(a) * 6 * Math.sign(dir)}deg)`, zIndex: depth > 0 ? 10 : 1, filter: depth < 0 ? `blur(${(-depth * 3).toFixed(1)}px) brightness(${(1 + depth * 0.35).toFixed(2)})` : undefined }}>
            <Shark w={420 - i * 30} phase={i} speed={1.2} noGlide />
          </div>
        );
      })}
    </>
  );
};

const S25 = () => {
  const { f, at } = useD();
  return (
    <Ocean>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 160, background: "rgba(200,235,245,0.15)" }} />
      <At x={960} y={110}><Boat w={520} /></At>
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <At x={960} y={420}><Cage w={300} /></At>
        <At x={920} y={420}><Stick h={120} color="#ffd36b" /></At>
        <At x={1000} y={420}><Stick h={120} color="#ffd36b" wave /></At>
      </div>
      <CageOrbit />
      {f % 45 < 3 && <div style={{ position: "absolute", left: 1000, top: 70, width: 60, height: 60, borderRadius: 30, background: "#fff", boxShadow: "0 0 60px #fff" }} />}
      <Label x={960} y={980} center at={at("capital", 0.5)} size={44} bg="rgba(5,15,20,0.8)" color={C.yellow}>Great white capital of the world</Label>
    </Ocean>
  );
};

const S26 = () => {
  const { at } = useD();
  const port = at("port", 0.55);
  const star = at("starboard", 0.6);
  return (
    <Ocean>
      <Swim from={[-400, 380]} to={[700, 420]} b={50}><Orca w={620} fin="port" /></Swim>
      <Swim from={[-600, 720]} to={[1200, 730]} b={60}><Orca w={620} fin="starboard" phase={1.5} /></Swim>
      <Label x={360} y={180} at={port} size={56} color={C.yellow}>← Port</Label>
      <Label x={1360} y={510} at={star} size={56} color={C.yellow}>Starboard →</Label>
      <Counter label="FIRST SEEN" value="2015" at={at("2015", 0.1)} />
    </Ocean>
  );
};

const S27 = () => {
  const { f, at } = useD();
  const seven = at("sevengill", 0.2);
  const w = at("2017", 0.45);
  return (
    <Dark>
      <Card x={420} y={540} w={440} h={240} at={seven} bg="#0d2a36" border="3px solid rgba(150,210,225,0.35)" rot={-4}>
        <div style={{ padding: 30, color: "#fff", fontFamily: FONT }}>
          <div style={{ fontFamily: MONO, color: C.yellow, fontSize: 30 }}>2015</div>
          <div style={{ fontWeight: 900, fontSize: 40, letterSpacing: 2, marginTop: 10 }}>SEVENGILL SHARKS</div>
          <div style={{ fontWeight: 700, fontSize: 26, color: C.dim, marginTop: 8 }}>found dead</div>
        </div>
      </Card>
      <Card x={1180} y={540} w={620} h={860} at={w} bg="#e9dcc0" rot={2}>
        <div style={{ textAlign: "center", padding: 40, fontFamily: FONT, color: "#2a1d12" }}>
          <div style={{ fontWeight: 900, fontSize: 120, letterSpacing: 6 }}>WANTED</div>
          <div style={{ height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, background: "#d8c8a6", margin: "20px 0", borderRadius: 6 }}>
            <Orca w={330} fin="port" speed={0} />
            <Orca w={330} fin="starboard" speed={0} />
          </div>
          <div style={{ fontWeight: 900, fontSize: 38, letterSpacing: 3 }}>PORT & STARBOARD</div>
          <div style={{ fontWeight: 800, fontSize: 32, color: C.red, marginTop: 20, letterSpacing: 2 }}>FOR: 5 SHARKS · 4 LIVERS</div>
          <div style={{ fontWeight: 700, fontSize: 26, marginTop: 14 }}>Gansbaai · Feb–Jun 2017</div>
        </div>
      </Card>
      <Counter label="CARCASSES" value={String(roll(f, w + 10, w + 50, 0, 5))} x={1520} y={60} />
    </Dark>
  );
};

const S28 = () => {
  const { f, at } = useD();
  const grab = at("grab", 0.35);
  const tear = at("tear", 0.6);
  const slide = at("slides", 0.85);
  return (
    <Dark>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, background: "repeating-linear-gradient(0deg, rgba(127,211,234,0.05) 0 2px, transparent 2px 60px), repeating-linear-gradient(90deg, rgba(127,211,234,0.05) 0 2px, transparent 2px 60px)" }} />
      <At x={1080} y={560} rot={180} flip><Shark w={1000} speed={0} /></At>
      {f > tear && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <path d="M920 500 L1060 510" stroke={C.red} strokeWidth={8} strokeDasharray="20 14" pathLength={100} strokeDashoffset={100 - 100 * prog(f, tear, tear + 16)} strokeLinecap="round" />
        </svg>
      )}
      {f > slide && <At x={990} y={interpolate(f, [slide, slide + 20], [520, 330], clamp)} scale={pop(f, slide)}><LiverIcon w={180} /></At>}
      <At x={320} y={230} scale={pop(f, 4)}><Orca w={420} mask fin="starboard" /></At>
      <div style={{ position: "absolute", left: 120, top: 560, display: "flex", flexDirection: "column", gap: 26, fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: "#fff" }}>
        <div style={{ opacity: pop(f, grab) }}><span style={{ color: C.yellow }}>1.</span> GRAB THE FINS</div>
        <div style={{ opacity: pop(f, tear) }}><span style={{ color: C.yellow }}>2.</span> OPEN THE CHEST</div>
        <div style={{ opacity: pop(f, slide) }}><span style={{ color: C.yellow }}>3.</span> TAKE THE LIVER</div>
      </div>
      <Label x={960} y={100} center at={6} size={44} color={C.red}>Almost surgical</Label>
    </Dark>
  );
};

const S29 = () => {
  const { f, at } = useD();
  const tank = at("tank", 0.35);
  const ninety = at("ninety", 0.85);
  const needle = interpolate(f, [tank, tank + 30], [-70, 62], clamp);
  return (
    <Dark>
      <At x={760} y={540}><Shark w={1000} speed={0} xray /></At>
      <div style={{ position: "absolute", left: 1560, top: 420, translate: "-50% -50%", opacity: pop(f, tank) }}>
        <svg width={360} height={240} viewBox="-180 -170 360 240">
          <path d="M-150 0 A150 150 0 0 1 150 0" stroke="#33505e" strokeWidth={30} fill="none" />
          <path d="M-150 0 A150 150 0 0 1 150 0" stroke={C.green} strokeWidth={30} fill="none" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - interpolate(f, [tank, tank + 30], [0, 92], clamp)} />
          <path d="M0 0 L0 -120" stroke="#fff" strokeWidth={8} strokeLinecap="round" transform={`rotate(${needle})`} />
          <text x={-150} y={50} fill="#fff" fontFamily="Inter Display" fontWeight={900} fontSize={30}>E</text>
          <text x={130} y={50} fill="#fff" fontFamily="Inter Display" fontWeight={900} fontSize={30}>F</text>
        </svg>
        <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 4 }}>FUEL TANK</div>
      </div>
      <Punch at={ninety} y={920} size={96} color={C.yellow}>Up to 90% fat</Punch>
    </Dark>
  );
};

const S30 = () => {
  const { f, at } = useD();
  const skip = at("skip", 0.55);
  return (
    <Ocean dark={0.35}>
      <Card x={960} y={520} w={980} h={480} at={4} bg="#ffffff">
        <div style={{ padding: 46, fontFamily: FONT, color: C.ink }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 96, height: 96, borderRadius: 48, background: "#0f2a35", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><Orca w={110} speed={0} fin="starboard" /></div>
            <div><div style={{ fontWeight: 900, fontSize: 40 }}>Starboard</div><div style={{ fontSize: 26, color: "#667" }}>Verified hunter · Gansbaai</div></div>
          </div>
          <div style={{ display: "flex", gap: 8, margin: "28px 0 18px" }}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ scale: `${pop(f, 14 + i * 4)}` }}><Star w={60} /></div>)}</div>
          <div style={{ fontWeight: 800, fontSize: 52, lineHeight: 1.2 }}>
            “Liver only. <span style={{ opacity: pop(f, skip) }}>Skip the rest.</span> <span style={{ opacity: pop(f, at("energy", 0.8)) }}>Would hunt again.”</span>
          </div>
        </div>
      </Card>
    </Ocean>
  );
};

const S31 = () => {
  const { f, at } = useD();
  const flip = at("flip", 0.3);
  const trance = at("trance", 0.6);
  const r = interpolate(f, [flip, flip + 24], [0, 180], clamp);
  return (
    <Ocean>
      <At x={960} y={520} rot={r}><Shark w={760} speed={f > trance ? 0 : 1.2} /></At>
      {f > trance && [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 1100 + i * 60, top: 300 - i * 60 - ((f - trance) % 40), fontFamily: FONT, fontWeight: 900, fontSize: 50 + i * 16, color: "#cfeef7", opacity: pop(f, trance + i * 8) }}>Z</div>)}
      <Punch at={at("tonic", 0.85)} y={900} size={80} color={C.yellow}>Tonic immobility</Punch>
      <Label x={960} y={120} center at={4} size={36} color={C.dim}>scientists suspect</Label>
    </Ocean>
  );
};

const S32 = () => {
  const { f, d } = useD();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#8dc1d3 0%,#cfe3e7 46%,#2c6f86 46.2%,#0b3a4d 100%)" }}>
      <At x={lerp(f, 0, d, -200, 2100, false)} y={260 + Math.sin(f / 10) * 10}><Heli w={420} /></At>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: -50, right: -50, top: 540 + i * 70, height: 4, background: "rgba(230,245,250,0.3)", translate: `${Math.sin(f / 20 + i) * 30}px 0` }} />)}
      <Viewfinder label="REC · 2022" />
    </AbsoluteFill>
  );
};

const S33 = () => {
  const { f, d, at } = useD();
  const killed = at("killed", 0.85);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center,#1d6680 0%,#0b3343 80%)" }}>
      {new Array(18).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 211) % 1920, top: (i * 337) % 1080, width: 160, height: 3, background: "rgba(220,245,250,0.18)", translate: `${Math.sin(f / 25 + i) * 40}px 0` }} />)}
      <At x={960 + Math.sin(f / 30) * 120} y={540 + Math.cos(f / 30) * 60} rot={f * 0.8}><TopShark w={90} /></At>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = f / 45 + (i * Math.PI * 2) / 5;
        const r = interpolate(f, [0, d], [460, 260], clamp);
        return <At key={i} x={960 + Math.cos(a) * r} y={540 + Math.sin(a) * r * 0.75} rot={(a * 180) / Math.PI + 180}><TopOrca w={95} phase={i} /></At>;
      })}
      <Viewfinder label="MOSSEL BAY · 2022" />
      <Counter label="CHASE TIME" value={`${roll(f, 0, d, 0, 71)}:00`} x={1450} y={110} />
      <Label x={140} y={900} at={at("five", 0.25)} size={40} bg="rgba(0,0,0,0.6)">5 orcas</Label>
      {f > killed && <Label x={140} y={970} at={killed} size={40} bg={C.red}>≥ 2 sharks killed</Label>}
    </AbsoluteFill>
  );
};

const S34 = () => {
  const { at } = useD();
  return (
    <Ocean>
      <At x={1500} y={300} opacity={0.35} scale={0.6}><Orca w={500} fin="port" /></At>
      <Label x={1500} y={170} center at={at("2023", 0.15)} size={28} color={C.dim}>Port (watching)</Label>
      <Swim from={[-300, 600]} to={[820, 620]} b={45}><Orca w={760} fin="starboard" /></Swim>
      <Counter label="YEAR" value="2023" x={130} y={60} at={4} />
      <Punch at={at("alone", 0.85)} y={940} size={110} color={C.yellow}>Alone.</Punch>
    </Ocean>
  );
};

const S35 = () => {
  const { f, d, at } = useD();
  const fin = at("fin", 0.45);
  const sec = interpolate(f, [fin, d - 10], [0, 119], clamp);
  return (
    <Dark>
      <At x={560} y={540}><Stopwatch sec={sec} size={520} /></At>
      <div style={{ position: "absolute", left: 560, top: 900, translate: "-50% 0", fontFamily: MONO, fontWeight: 800, fontSize: 90, color: "#fff" }}>{`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`}</div>
      <At x={1380} y={420}><Shark w={420} speed={1.4} /></At>
      <Label x={1380} y={250} center at={at("young", 0.2)} size={36}>Young shark · ~2.5 m</Label>
      <Punch at={at("less", 0.8)} y={760} size={110} color={C.red}>&lt; 2 min</Punch>
    </Dark>
  );
};

const MenuScene: React.FC<{ sel: number; crossed: number[]; win?: number; art: React.ReactNode; markAt?: number }> = ({ sel, crossed, win, art }) => (
  <Ocean>
    <Menu sel={sel} crossed={crossed} win={win} />
    <div style={{ position: "absolute", left: 860, top: 140, width: 1000, height: 800, transform: "scale(1.3)", transformOrigin: "40% 50%" }}>{art}</div>
  </Ocean>
);

const S36 = () => {
  const { f, at } = useD();
  const move = at("move", 0.85);
  return (
    <Ocean>
      {f > move - 6 && <Menu sel={-1} crossed={[]} at={move - 6} />}
      <At x={f > move - 6 ? 1360 : 960} y={520}><Shark w={560} scared={f > at("neighbour", 0.5)} /></At>
      {f < move - 6 && <At x={600} y={880} rot={10} opacity={pop(f, at("neighbour", 0.5))}><div style={{ filter: "saturate(0.2) brightness(0.6)" }}><Shark w={300} speed={0} cut /></div></At>}
      {f < move - 6 && <Label x={960} y={140} center at={at("imagine", 0.2)} size={60}>You're the shark.</Label>}
    </Ocean>
  );
};

const S37 = () => {
  const { f, at } = useD();
  const bad = at("bad", 0.85);
  return (
    <MenuScene sel={0} crossed={f > bad ? [0] : []} art={
      <>
        <At x={300} y={400}><Shark w={300} scared /></At>
        <At x={650} y={250} flip><Orca w={340} /></At>
        <At x={700} y={450} flip><Orca w={340} phase={1} /></At>
        <At x={620} y={650} flip><Orca w={340} phase={2} /></At>
        {f > bad && <At x={450} y={420}><Mark ok={false} size={220} at={bad} /></At>}
      </>
    } />
  );
};
const S38 = () => {
  const { f, d, at } = useD();
  const turns = at("turns", 0.85);
  return (
    <MenuScene sel={1} crossed={f > turns ? [0, 1] : [0]} art={
      <>
        <At x={lerp(f, 0, d, 200, 700, false)} y={400}><Shark w={280} speed={2.5} scared /></At>
        {[0, 1, 2].map((i) => <At key={i} x={lerp(f, 0, d, -100 - i * 180, 450 - i * 120, false)} y={300 + i * 120}><Orca w={300} speed={2} phase={i} /></At>)}
        {f > turns && <At x={450} y={420}><Mark ok={false} size={220} at={turns} /></At>}
      </>
    } />
  );
};
const S39 = () => {
  const { f, at } = useD();
  const fish = at("fish", 0.85);
  return (
    <MenuScene sel={2} crossed={f > fish ? [0, 1, 2] : [0, 1]} art={
      <>
        <At x={260} y={560}><Rock w={420} /></At>
        <At x={300} y={520} opacity={0.9}><Shark w={240} speed={0.3} scared /></At>
        <div style={{ position: "absolute", left: 640, top: 200, width: 900, height: 120, background: "linear-gradient(90deg, rgba(255,240,180,0.35), transparent)", rotate: `${160 + Math.sin(f / 15) * 20}deg`, transformOrigin: "0 50%" }} />
        <At x={640} y={200} flip><Orca w={300} /></At>
        {f > fish && <At x={450} y={420}><Mark ok={false} size={220} at={fish} /></At>}
      </>
    } />
  );
};
const S40 = () => {
  const { f, d, at } = useD();
  const exactly = at("exactly", 0.5);
  return (
    <MenuScene sel={3} crossed={[0, 1, 2]} win={3} art={
      <>
        {[0, 1, 2].map((i) => <At key={i} x={lerp(f, exactly, d, 300 - i * 100, 1300, false)} y={300 + i * 150}><Shark w={260 - i * 30} speed={2.5} phase={i} /></At>)}
        <At x={450} y={720}><Mark ok size={160} at={6} /></At>
      </>
    } />
  );
};

const S41 = () => {
  const { f, at } = useD();
  const sub = at("subscribe", 0.75);
  return (
    <Ocean dark={0.3}>
      <Card x={760} y={440} w={1000} h={420} at={4} bg="#f7f7f7">
        <div style={{ padding: 40, fontFamily: FONT }}>
          <div style={{ fontWeight: 900, fontSize: 34, letterSpacing: 3, color: "#555" }}>COMMENTS</div>
          <div style={{ marginTop: 30, fontSize: 40, fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>
            {"Would you leave too… or risk it for the seals?".slice(0, Math.floor(interpolate(f, [16, 80], [0, 48], clamp)))}
            <span style={{ opacity: Math.floor(f / 10) % 2 }}>|</span>
          </div>
          <div style={{ display: "flex", gap: 30, marginTop: 40 }}>
            <div style={{ padding: "14px 30px", borderRadius: 40, background: "#e6f7ee", color: "#127a44", fontWeight: 900, fontSize: 34, opacity: pop(f, at("leave", 0.4)) }}>LEAVE</div>
            <div style={{ padding: "14px 30px", borderRadius: 40, background: "#fde8e8", color: "#a11", fontWeight: 900, fontSize: 34, opacity: pop(f, at("risk", 0.5)) }}>RISK IT</div>
          </div>
        </div>
      </Card>
      <div style={{ position: "absolute", left: 1500, top: 800, translate: "-50% -50%", padding: "26px 56px", borderRadius: 14, background: f > sub + 16 ? "#555" : C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 52, letterSpacing: 3, opacity: pop(f, sub), scale: `${f > sub + 12 && f < sub + 18 ? 0.92 : 1}` }}>
        {f > sub + 16 ? "SUBSCRIBED ✓" : "SUBSCRIBE"}
      </div>
      {f > sub && <div style={{ position: "absolute", left: lerp(f, sub, sub + 12, 1800, 1540), top: lerp(f, sub, sub + 12, 1050, 830), width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderBottom: "50px solid #fff", rotate: "-30deg" }} />}
    </Ocean>
  );
};

const S42 = () => {
  const { f, d, at } = useD();
  const east = at("east", 0.4);
  const fewer = at("fewer", 0.65);
  return (
    <>
      <GeoMap from={{ lon: 20.6, lat: -34.0, scale: 9000 }} markers={[{ lon: 19.35, lat: -34.58, label: "GANSBAAI", at: 0, color: C.red }, { lon: 22.14, lat: -34.18, label: "MOSSEL BAY", at: east, color: C.yellow }]}>
        {(P) => (
          <>
            {new Array(8).fill(0).map((_, i) => {
              const t = interpolate(f, [8 + i * 3, east + 30 + i * 3], [0, 1], clamp);
              const [x0, y0] = P([19.3 + (i % 3) * 0.04, -34.66 - (i % 4) * 0.05]);
              const [x1, y1] = P([21.0 + i * 0.25, -34.55 - (i % 3) * 0.08]);
              return <circle key={i} cx={x0 + (x1 - x0) * t} cy={y0 + (y1 - y0) * t} r={12} fill={C.red} opacity={i < 4 || t < 0.9 ? 1 : 1 - (t - 0.9) * 10} />;
            })}
          </>
        )}
      </GeoMap>
      <div style={{ position: "absolute", left: 1380, top: 640, padding: 24, background: "rgba(5,15,20,0.85)", borderRadius: 12, opacity: pop(f, fewer) }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: C.dim, letterSpacing: 3, marginBottom: 12 }}>SHARK SIGHTINGS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 46px)", gap: 8 }}>
          {new Array(28).fill(0).map((_, i) => {
            const empty = i > 6 && (i * 7) % 10 < interpolate(f, [fewer, d], [3, 10], clamp);
            return <div key={i} style={{ width: 46, height: 40, borderRadius: 6, background: empty ? "rgba(255,255,255,0.08)" : "rgba(229,56,59,0.75)" }} />;
          })}
        </div>
      </div>
    </>
  );
};

const S43 = () => {
  const { f, at } = useD();
  const king = at("king", 0.65);
  return (
    <Ocean>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 160, background: "rgba(200,235,245,0.15)" }} />
      <At x={960} y={110}><Boat w={520} /></At>
      <At x={960} y={420}><Cage w={300} /></At>
      <At x={920} y={420}><Stick h={120} color="#ffd36b" /></At>
      <At x={1000} y={420}><Stick h={120} color="#ffd36b" /></At>
      <Card x={960} y={790} w={1100} h={240} at={king - 10} bg="#ffffff">
        <div style={{ padding: 30, fontFamily: FONT, color: C.ink }}>
          <div style={{ fontSize: 26, color: "#667" }}>From: great.whites@gansbaai.ocean · <b>Automatic reply</b></div>
          <div style={{ fontWeight: 900, fontSize: 46, marginTop: 14 }}>Out of office. No return date.</div>
        </div>
      </Card>
      {f < 0 && null}
    </Ocean>
  );
};

const S44 = () => {
  const { at } = useD();
  return (
    <Ocean>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "linear-gradient(180deg,#0b2a35,#071a22)" }} />
      <At x={960} y={700}><Throne w={480} crack={1} /></At>
      <Card x={960} y={560} w={420} h={130} at={at("leaves", 0.35)} bg="#f4f1ea" rot={-6}><div style={{ textAlign: "center", fontWeight: 900, fontSize: 80, letterSpacing: 8, color: C.red, lineHeight: "130px" }}>VACANT</div></Card>
      <Counter label="KING OF THE OCEAN" value="VACANT" color={C.red} at={at("changes", 0.8)} />
    </Ocean>
  );
};

const S45 = () => {
  const { at } = useD();
  return (
    <Ocean>
      {[0, 1, 2, 3].map((i) => (
        <Swim key={i} from={[-300 - i * 150, 300 + i * 160]} to={[500 + i * 260, 320 + i * 150]} a={i * 10} b={90 + i * 10}>
          <Shark w={330 - i * 20} tint="#8a6a3e" belly="#e9dcc4" phase={i} />
        </Swim>
      ))}
      <Label x={960} y={120} center at={at("bronze", 0.1)} size={56} color="#e3b46a">Bronze whaler sharks</Label>
      <Label x={960} y={980} center at={at("normally", 0.6)} size={34} bg="rgba(0,0,0,0.6)">usually on the great white's menu</Label>
    </Ocean>
  );
};

const S46 = () => {
  const { f, at } = useD();
  const seals = at("seals", 0.15);
  const peng = at("penguins", 0.75);
  const box = (x: number, a: number, label: string, art: React.ReactNode, color = "#fff") => (
    <div style={{ position: "absolute", left: x, top: 520, translate: "-50% -50%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: pop(f, a), scale: `${0.7 + 0.3 * pop(f, a)}` }}>
      <div style={{ width: 380, height: 280, borderRadius: 16, background: "rgba(8,28,36,0.9)", border: "3px solid rgba(160,210,225,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>{art}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, letterSpacing: 3, color }}>{label}</div>
    </div>
  );
  return (
    <Dark>
      {box(380, 4, "NO GREAT WHITES", <div style={{ position: "relative" }}><Shark w={300} speed={0} /><div style={{ position: "absolute", left: 80, top: 0 }}><Mark ok={false} size={150} at={10} /></div></div>, C.red)}
      {box(960, seals, "BOLDER SEALS", <Seal w={300} />)}
      {box(1540, peng, "AFRICAN PENGUINS", <Penguin w={120} />, C.yellow)}
      <div style={{ position: "absolute", left: 600, top: 500, fontSize: 80, color: C.yellow, opacity: pop(f, seals) }}>→</div>
      <div style={{ position: "absolute", left: 1180, top: 500, fontSize: 80, color: C.yellow, opacity: pop(f, peng) }}>→</div>
      <Label x={1540} y={800} center at={at("trouble", 0.9)} bg={C.red} size={32}>Endangered</Label>
      <Label x={960} y={140} center at={seals} size={34} color={C.dim}>what scientists worry about</Label>
    </Dark>
  );
};

const S47 = () => {
  const { at } = useD();
  return (
    <Dark>
      <Card x={960} y={520} w={760} h={860} at={4} bg="#fbfbf8" rot={-2}>
        <div style={{ padding: 56, fontFamily: "'DejaVu Serif', serif", color: C.ink }}>
          <div style={{ fontFamily: FONT, fontSize: 24, letterSpacing: 3, color: "#777" }}>AFRICAN JOURNAL OF MARINE SCIENCE · 2022</div>
          <div style={{ fontSize: 72, fontWeight: 700, marginTop: 40, lineHeight: 1.1 }}>Fear at the top</div>
          <div style={{ fontSize: 30, marginTop: 24, lineHeight: 1.4, color: "#333" }}>killer whale predation drives white shark absence at South Africa's largest aggregation site</div>
          {new Array(9).fill(0).map((_, i) => <div key={i} style={{ height: 14, background: "#e2e2dc", marginTop: 18, width: `${70 + ((i * 37) % 30)}%` }} />)}
        </div>
      </Card>
      <Label x={960} y={1000} center at={at("changed", 0.7)} size={44} bg={C.red}>2 orcas → a whole coastline</Label>
    </Dark>
  );
};

const S48 = () => {
  const { f, d } = useD();
  return (
    <AbsoluteFill style={{ background: "#020608" }}>
      <At x={lerp(f, 0, d, 2100, 1400, false)} y={560} opacity={0.35} flip><div style={{ filter: "brightness(0.5)" }}><Orca w={900} speed={0.5} /></div></At>
      <Label x={960} y={540} center at={6} size={58} color="#c9d6db">But that's not the scariest part…</Label>
    </AbsoluteFill>
  );
};

const S49 = () => {
  const { f, at } = useD();
  const three = at("three", 0.45);
  const spread = at("spreading", 0.85);
  return (
    <AbsoluteFill style={{ background: "#1b2a24" }}>
      <div style={{ position: "absolute", left: 360, top: 70, width: 1200, height: 560, background: "#23392f", border: "18px solid #6b4f34", borderRadius: 8 }}>
        <div style={{ position: "absolute", left: 40, top: 26, fontFamily: "'DejaVu Sans', sans-serif", fontWeight: 700, fontSize: 56, color: "#e8efe9", letterSpacing: 4 }}>ORCA SCHOOL</div>
        <div style={{ position: "absolute", left: 240, top: 170, opacity: 0.9, filter: "grayscale(1) brightness(1.8)" }}><Shark w={620} speed={0} /></div>
        <svg width={1200} height={560} style={{ position: "absolute", inset: 0 }}><path d="M690 398 L748 394" stroke="#ff6b6b" strokeWidth={7} strokeDasharray="14 8" /><text x={640} y={500} fill="#fff" fontFamily="DejaVu Sans" fontSize={34}>↑ cut here</text></svg>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <At key={i} x={360 + i * 300} y={880} scale={i < 2 ? 1 : pop(f, three + (i - 2) * 6)}>
          <div style={{ position: "relative" }}>
            <Orca w={260} fin={i === 0 ? "port" : i === 1 ? "starboard" : "tall"} phase={i} />
            <div style={{ position: "absolute", left: 40, top: 150, width: 200, height: 18, background: "#6b4f34", borderRadius: 4 }} />
          </div>
        </At>
      ))}
      <Label x={360} y={760} center at={4} size={26} color={C.yellow}>Port</Label>
      <Label x={660} y={760} center at={4} size={26} color={C.yellow}>Starboard</Label>
      <Label x={1260} y={760} center at={three + 10} size={26} color={C.yellow}>+3 others</Label>
      {f > spread && <Label x={1650} y={330} center at={spread} bg={C.red} size={34}>Spreading?</Label>}
    </AbsoluteFill>
  );
};

const S50 = () => {
  const { f, d, at } = useD();
  const passTo = Math.floor(interpolate(f, [at("trick", 0.4), d], [0, 5.9], clamp));
  return (
    <Dark>
      <FamilyTree at={0} liverTo={passTo} />
      <Label x={960} y={1010} center at={at("tradition", 0.85)} size={44} color={C.yellow}>A family tradition</Label>
    </Dark>
  );
};

const S51 = () => {
  const { f, at } = useD();
  const truth = at("truth", 0.8);
  const fall = prog(f, truth, truth + 20);
  return (
    <Ocean>
      <At x={960} y={560}><Shark w={900} crown={f < truth} /></At>
      {f >= truth && <At x={1000 + fall * 60} y={300 + fall * 700} rot={fall * 200}><svg viewBox="0 0 64 40" width={130}><path d="M0 40 L6 6 L20 26 L32 0 L44 26 L58 6 L64 40 Z" fill={C.yellow} /></svg></At>}
      <Label x={960} y={150} center at={at("king", 0.5)} size={56}>"King of the ocean"?</Label>
    </Ocean>
  );
};

const S52 = () => {
  const { f, at } = useD();
  const lease = at("lease", 0.5);
  const ended = at("ended", 0.85);
  const up = prog(f, lease - 10, lease + 14);
  return (
    <Dark>
      <Pyramid levels={["", "", "SEALS", "FISH", "KRILL"]} at={0} />
      {f > lease - 12 && <At x={interpolate(up, [0, 1], [300, 960])} y={interpolate(up, [0, 1], [1000, 220])} rot={interpolate(up, [0, 1], [-25, 0])}><Orca w={380} /></At>}
      <At x={960 + up * 260} y={interpolate(up, [0, 1], [240, 410])} rot={up * 10}><Shark w={300} speed={0.6} /></At>
      <Punch at={lease} y={960} size={110} color={C.yellow}>It's a lease.</Punch>
      {f > ended && <Label x={1500} y={190} at={ended} bg={C.red} size={34}>Lease ended</Label>}
    </Dark>
  );
};

const S53 = () => {
  const { f, d, at } = useD();
  return (
    <Cam to={1.06}>
      <NightBeach day>
        <At x={1320} y={760}><Rock w={560} /></At>
        <At x={1260} y={712}><Seal w={150} speed={0.2} /></At>
        <At x={1430} y={700} flip><Seal w={130} speed={0.2} phase={1} /></At>
        <At x={420} y={820}><Rock w={360} /></At>
        <At x={420} y={784}><Seal w={140} speed={0.2} phase={2} /></At>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: lerp(f, 0, d, 300 + i * 120, 900 + i * 120, false), top: 520, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: i ? "22px solid transparent" : "6px solid transparent", borderBottom: `${i ? 50 : 56}px solid #0b0e10`, rotate: `${i ? 18 : -14}deg`, opacity: pop(f, at("somewhere", 0.6)) }} />
        ))}
      </NightBeach>
    </Cam>
  );
};

const S54 = () => {
  const { f, d } = useD();
  const half = d * 0.55;
  return (
    <Ocean>
      {f < half ? (
        <>
          <Title y={180} size={80}>Which predator next?</Title>
          <Card x={960} y={560} w={1000} h={300} at={6} bg="#f7f7f7">
            <div style={{ padding: 40, fontFamily: FONT }}>
              <div style={{ fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#555" }}>COMMENTS</div>
              <div style={{ marginTop: 26, fontSize: 44, fontWeight: 700, color: C.ink }}>{"what about saltwater crocodiles?".slice(0, Math.floor(interpolate(f, [16, 60], [0, 32], clamp)))}</div>
            </div>
          </Card>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 220, top: 420, fontFamily: FONT, fontWeight: 900, fontSize: 90, color: "#fff", letterSpacing: 4, opacity: pop(f, half) }}>WATCH NEXT <span style={{ color: C.red }}>▶</span></div>
          <div style={{ position: "absolute", left: 1100, top: 300, width: 640, height: 360, border: "5px dashed rgba(255,255,255,0.6)", borderRadius: 12, opacity: pop(f, half + 4) }} />
        </>
      )}
    </Ocean>
  );
};

export const SCENES: React.FC[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39, S40, S41, S42, S43, S44, S45, S46, S47, S48, S49, S50, S51, S52, S53, S54];
export { Num, Heli };
