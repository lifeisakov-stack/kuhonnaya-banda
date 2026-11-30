/* Cinematic re-cuts of the key action scenes (multi-shot, camera moves, impacts, particles). */
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, MONO, FONT } from "./theme";
import { EPIC } from "./fonts";
import { At, Counter, Ocean, Punch, Title, clamp, lerp, pop, prog } from "./ui";
import { Boat, Heli, Orca, Seal, Shark } from "./animals";
import {
  Blood,
  Bubbles,
  Camera,
  Depth,
  Flash,
  Shock,
  Speed,
  Spray,
  Trail,
  Vignette,
  noise,
  Snow,
  Rays,
  shakeAt,
} from "./fx";
import {
  Bolt,
  Drop,
  LiverIcon,
  Stopwatch,
  TopOrca,
  TopShark,
  Throne,
  Viewfinder,
} from "./props";
import { useAt, useDur } from "./words";

const useD = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = useDur();
  const at = useAt();
  return { f, d, fps, at };
};

/** positioned box: children laid out in its own w×h px space; rotates/flips around its centre */
const Rig: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  flip?: boolean;
  scale?: number;
  opacity?: number;
  filter?: string;
  children: React.ReactNode;
}> = ({
  x,
  y,
  w,
  h,
  rot = 0,
  flip,
  scale = 1,
  opacity = 1,
  filter,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      transform: `rotate(${rot}deg) scale(${flip ? -scale : scale}, ${scale})`,
      opacity,
      filter,
    }}
  >
    {children}
  </div>
);
const In: React.FC<{
  x: number;
  y: number;
  rot?: number;
  children: React.ReactNode;
  flip?: boolean;
}> = ({ x, y, rot = 0, children, flip }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%,-50%) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`,
    }}
  >
    {children}
  </div>
);
const orcaH = (w: number) => w * 0.55;
const sharkH = (w: number) => w * 0.5;

/** text badge in the epic font */
const Tag: React.FC<{
  x: number;
  y: number;
  at: number;
  children: React.ReactNode;
  color?: string;
  bg?: string;
  size?: number;
  center?: boolean;
}> = ({
  x,
  y,
  at,
  children,
  color = "#fff",
  bg = "rgba(4,12,16,0.78)",
  size = 42,
  center = true,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = pop(f, at, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: center ? "-50% -50%" : undefined,
        scale: `${0.7 + 0.3 * p}`,
        opacity: Math.min(1, p * 2),
        fontFamily: EPIC,
        fontSize: size,
        letterSpacing: 2,
        color,
        background: bg,
        padding: "6px 22px",
        borderRadius: 6,
        whiteSpace: "nowrap",
        textTransform: "uppercase",
        boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
      }}
    >
      {children}
    </div>
  );
};

/* ================================================================== S0 — night beach, the carcass */
const NightSea: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const wave = (i: number) => {
    const base = 600 + i * 34;
    let d = `M-60 ${base}`;
    for (let k = 0; k <= 26; k++)
      d += ` L${-60 + k * 80} ${(base + Math.sin(k * 0.7 + f / (16 + i * 3) + i) * (5 + i * 2)).toFixed(1)}`;
    return d;
  };
  const wash = (Math.sin(f / 45) + 1) / 2; // foam reach
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg,#03070f 0%,#0a1626 38%,#11263a 56%)",
        overflow: "hidden",
      }}
    >
      {new Array(70).fill(0).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: random(`st${i}`) * 1920,
            top: random(`sy${i}`) * 520,
            width: 2 + random(`ss${i}`) * 2,
            height: 2 + random(`ss${i}`) * 2,
            borderRadius: 2,
            background: "#fff",
            opacity:
              0.2 + 0.6 * Math.abs(Math.sin(f / 25 + i)) * random(`so${i}`),
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 1380,
          top: 90,
          width: 120,
          height: 120,
          borderRadius: 60,
          background:
            "radial-gradient(circle at 40% 40%, #ffffff, #dfe7ec 60%, #b8c6cf)",
          boxShadow: "0 0 90px 30px rgba(200,225,240,0.35)",
        }}
      />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -400 + ((f * (0.4 + i * 0.2) + i * 700) % 2600),
            top: 120 + i * 80,
            width: 600,
            height: 60,
            borderRadius: 60,
            background: "rgba(20,35,55,0.75)",
            filter: "blur(18px)",
          }}
        />
      ))}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="nsea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f2a3e" />
            <stop offset="1" stopColor="#06141f" />
          </linearGradient>
          <linearGradient id="nsand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2e2a22" />
            <stop offset="1" stopColor="#161410" />
          </linearGradient>
        </defs>
        <rect x={0} y={580} width={1920} height={200} fill="url(#nsea)" />
        {/* moon path on water */}
        {new Array(16).fill(0).map((_, i) => (
          <rect
            key={i}
            x={1440 - 60 + Math.sin(f / 7 + i) * 20 - i * 3}
            y={592 + i * 11}
            width={120 + i * 6}
            height={3}
            fill="rgba(220,235,245,0.5)"
            opacity={1 - i / 18}
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={wave(i)}
            stroke="rgba(200,230,240,0.35)"
            strokeWidth={2 + i}
            fill="none"
          />
        ))}
        <path
          d={`M-60 ${740} C400 ${715 + Math.sin(f / 20) * 6} 1000 728 1980 ${705 + Math.sin(f / 25) * 6} L1980 1100 L-60 1100 Z`}
          fill="url(#nsand)"
        />
        {/* foam wash sheet */}
        <path
          d={`M-60 ${732} C500 ${720 + wash * 50} 1100 ${722 + wash * 60} 1980 ${700 + wash * 40} L1980 ${704} C1100 716 500 712 -60 728 Z`}
          fill="rgba(225,240,245,0.55)"
        />
        <path
          d={`M-60 ${740 + wash * 50} C500 ${740 + wash * 70} 1100 ${745 + wash * 80} 1980 ${725 + wash * 60}`}
          stroke="rgba(235,248,250,0.7)"
          strokeWidth={4}
          fill="none"
          strokeDasharray="30 18"
        />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

const S0 = () => {
  const { f, d, at } = useD();
  const w = at("wound", 0.75);
  const back = at("back", 0.45);
  const tail = at("tail", 0.6);
  const beamX = interpolate(
    f,
    [0, back, tail, w],
    [300, 700, 560, 1180],
    clamp,
  );
  const beamY = interpolate(f, [0, back, tail, w], [700, 800, 860, 900], clamp);
  return (
    <Camera
      keys={[
        [0, 1.0, 960, 540],
        [w - 30, 1.18, 1000, 700],
        [w + 6, 2.0, 1190, 830],
        [d, 2.15, 1200, 830],
      ]}
    >
      <NightSea>
        <Rig
          x={960}
          y={800}
          w={980}
          h={sharkH(980)}
          rot={5}
          filter="saturate(0.35) brightness(0.55)"
        >
          <Shark w={980} speed={0} cut scars />
        </Rig>
        <div
          style={{
            position: "absolute",
            left: 960 - 520,
            top: 975,
            width: 1040,
            height: 50,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.5)",
            filter: "blur(14px)",
          }}
        />
        {/* flashlight cone + spot */}
        <svg
          width={1920}
          height={1080}
          style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}
        >
          <defs>
            <radialGradient id="spot">
              <stop offset="0" stopColor="rgba(255,245,210,0.75)" />
              <stop offset="0.5" stopColor="rgba(255,240,200,0.25)" />
              <stop offset="1" stopColor="rgba(255,240,200,0)" />
            </radialGradient>
            <linearGradient id="cone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(255,245,215,0.0)" />
              <stop offset="1" stopColor="rgba(255,245,215,0.16)" />
            </linearGradient>
          </defs>
          <path
            d={`M-40 260 L${beamX - 170} ${beamY - 40} L${beamX + 170} ${beamY + 60} Z`}
            fill="url(#cone)"
          />
          <ellipse cx={beamX} cy={beamY} rx={300} ry={170} fill="url(#spot)" />
        </svg>
        {f > w && (
          <div
            style={{
              position: "absolute",
              left: 1192,
              top: 930,
              width: 190 * (1.4 - 0.4 * pop(f, w)),
              height: 110 * (1.4 - 0.4 * pop(f, w)),
              translate: "-50% -50%",
              border: `5px solid ${C.red}`,
              borderRadius: "50%",
              opacity: pop(f, w),
              boxShadow: `0 0 30px ${C.red}`,
            }}
          />
        )}
        {f > w + 8 && (
          <div
            style={{
              position: "absolute",
              left: 1300,
              top: 820,
              fontFamily: EPIC,
              fontSize: 40,
              color: "#fff",
              background: C.red,
              padding: "2px 14px",
              opacity: pop(f, w + 8),
              scale: "0.55",
            }}
          >
            ONE NEAT WOUND
          </div>
        )}
      </NightSea>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 100,
          fontFamily: MONO,
          fontWeight: 800,
          fontSize: 34,
          color: "#e9f2f5",
          letterSpacing: 4,
          background: "rgba(0,0,0,0.55)",
          padding: "8px 18px",
        }}
      >
        {"SOUTH AFRICA · 2017".slice(
          0,
          Math.floor(interpolate(f, [6, 40], [0, 19], clamp)),
        )}
        <span style={{ opacity: Math.floor(f / 8) % 2 }}>▌</span>
      </div>
    </Camera>
  );
};

/* ================================================================== S1 — x-ray scan, liver missing */
const S1 = () => {
  const { f, d, at } = useD();
  const lv = at("liver", 0.55);
  const gone = at("gone", 0.85);
  const scan = interpolate(f, [8, lv], [180, 1720], clamp);
  const lost = prog(f, gone - 2, gone + 8);
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 50%, #0b2a38 0%, #041219 60%, #010608 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(127,211,234,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(127,211,234,0.07) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      <Camera
        keys={[
          [0, 1, 960, 560],
          [lv - 10, 1.05, 960, 560],
          [lv + 20, 1.7, 1290, 640],
          [gone + 30, 1.75, 1290, 640],
          [d, 1.3, 1100, 600],
        ]}
        hits={[gone]}
        amp={22}
      >
        <Rig x={960} y={560} w={1500} h={sharkH(1500)}>
          <Shark w={1500} speed={0.25} xray liver={lost} />
        </Rig>
        {f > lv && f < gone && (
          <div
            style={{
              position: "absolute",
              left: 1300,
              top: 640,
              width: 330,
              height: 170,
              borderRadius: "50%",
              border: `5px solid ${C.yellow}`,
              translate: "-50% -50%",
              opacity: 0.5 + 0.5 * Math.sin(f / 3),
              boxShadow: `0 0 40px ${C.yellow}`,
            }}
          />
        )}
        {f > gone &&
          new Array(26).fill(0).map((_, i) => {
            const t = f - gone;
            const a = random(`lp${i}`) * Math.PI * 2;
            const v = 4 + random(`lv${i}`) * 10;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 1300 + Math.cos(a) * v * t,
                  top: 640 + Math.sin(a) * v * t * 0.7,
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  background: C.yellow,
                  opacity: Math.max(0, 1 - t / 30),
                }}
              />
            );
          })}
        {/* scan bar */}
        {f < lv + 6 && (
          <div
            style={{
              position: "absolute",
              left: scan,
              top: 120,
              width: 6,
              height: 860,
              background: "#9ff0ff",
              boxShadow: "0 0 30px 10px rgba(127,211,234,0.6)",
              opacity: 0.9,
            }}
          />
        )}
      </Camera>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 70,
          fontFamily: MONO,
          fontSize: 26,
          color: "#7fd3ea",
          lineHeight: 1.6,
        }}
      >
        <div>SPECIMEN #1 · CARCHARODON CARCHARIAS</div>
        <div>
          SCAN{" "}
          {Math.min(100, Math.round(interpolate(f, [8, lv], [0, 100], clamp)))}%
        </div>
        <div style={{ color: f > gone ? C.red : "#7fd3ea" }}>
          LIVER: {f > gone ? "NOT FOUND" : f > lv ? "LOCATING…" : "—"}
        </div>
      </div>
      <Flash at={gone} color="#ff2030" max={0.45} dur={14} />
      <Punch at={gone} color={C.red} y={900} size={120}>
        Liver: missing
      </Punch>
      <Counter label="CARCASSES" value="1" at={6} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/* ================================================================== S2 — more carcasses, then they vanish */
const S2 = () => {
  const { f, d, at } = useD();
  const four = at("four", 0.1);
  const dis = at("disappeared", 0.78);
  const pts: [number, number, number][] = [
    [430, 840, -4],
    [1480, 860, 8],
    [720, 960, 3],
    [1220, 990, -7],
  ];
  const hits = pts.map((_, i) => four + 6 + i * 9);
  const n = Math.min(5, 1 + hits.filter((h) => f >= h).length);
  return (
    <>
      {f < dis - 2 ? (
        <Camera
          keys={[
            [0, 1.25, 960, 820],
            [four, 1.1, 960, 760],
            [d, 1.0, 960, 700],
          ]}
          hits={hits}
          amp={12}
        >
          <NightSea>
            <Rig
              x={960}
              y={800}
              w={560}
              h={sharkH(560)}
              rot={5}
              filter="saturate(0.35) brightness(0.6)"
            >
              <Shark w={560} speed={0} cut />
            </Rig>
            {pts.map(
              (p, i) =>
                f >= hits[i] && (
                  <Rig
                    key={i}
                    x={p[0]}
                    y={p[1]}
                    w={420}
                    h={210}
                    rot={p[2]}
                    scale={0.8 + 0.2 * pop(f, hits[i])}
                    filter="saturate(0.35) brightness(0.6)"
                  >
                    <Shark w={420} speed={0} cut />
                  </Rig>
                ),
            )}
            {pts.map((p, i) => (
              <Shock
                key={i}
                x={p[0] + 60}
                y={p[1] + 30}
                at={hits[i]}
                size={300}
                color="rgba(229,56,59,0.8)"
              />
            ))}
          </NightSea>
          <Title y={120} at={at("same", 0.4)} size={70}>
            Same wound.
          </Title>
        </Camera>
      ) : (
        <Ocean dark={0.35} school={false} rays={0.5}>
          <Speed dir={1} opacity={0.35} />
          {[0, 1, 2, 3].map((i) => {
            const t = prog(f, dis + i * 5, dis + 50 + i * 5);
            return (
              <Rig
                key={i}
                x={interpolate(t, [0, 1], [800 - i * 300, 2700])}
                y={300 + i * 190}
                w={700 - i * 110}
                h={sharkH(700 - i * 110)}
                filter={`blur(${i * 1.5}px) brightness(${0.65 - i * 0.1})`}
              >
                <Shark w={700 - i * 110} speed={3} amp={0.045} phase={i} />
              </Rig>
            );
          })}
          <Trail
            pos={(fr) => [
              interpolate(prog(fr, dis, dis + 50), [0, 1], [800, 2700]) - 300,
              330,
            ]}
            a={dis}
            b={d}
            every={2}
          />
          <Punch at={dis + 4} size={120} y={180}>
            It disappeared.
          </Punch>
        </Ocean>
      )}
      <Counter label="CARCASSES" value={String(n)} />
      <Counter
        label="LIVERS MISSING"
        value="4"
        color={C.red}
        y={210}
        at={four + 44}
      />
    </>
  );
};

/* ================================================================== S8 — the ambush breach */
const S8 = () => {
  const { f, d, at } = useD();
  const heart = at("electric", 0.2);
  const blood = at("blood", 0.35);
  const amb = at("ambush", 0.5);
  const rise = at("rises", 0.6);
  const hit = at("hits", 0.8);
  const shotB = rise - 4;
  const shark = prog(f, shotB, hit);
  const flung = prog(f, hit, hit + 26);
  const items: [number, React.ReactNode, string][] = [
    [heart, <Bolt w={52} key="b" />, "SENSES HEARTBEATS"],
    [blood, <Drop w={46} key="d" />, "SMELLS BLOOD"],
    [
      amb,
      <span key="a" style={{ fontFamily: EPIC, fontSize: 56, color: C.red }}>
        ↑
      </span>,
      "AMBUSH FROM BELOW",
    ],
  ];
  return (
    <>
      <Camera
        keys={[
          [0, 1.0, 960, 540],
          [shotB, 1.08, 960, 520],
          [hit, 1.25, 1000, 420],
          [d, 1.1, 1000, 480],
        ]}
        hits={[hit]}
        amp={30}
      >
        <Ocean surface={150} rays={1.3} school={f < shotB}>
          {/* seal at the surface, silhouetted */}
          <Rig
            x={1000 + (f < hit ? Math.sin(f / 14) * 40 : 0)}
            y={200 - flung * 420 + flung * flung * 160}
            w={300}
            h={135}
            rot={-flung * 150}
            filter="brightness(0.25) contrast(1.2)"
          >
            <Seal w={300} speed={1.2} />
          </Rig>
          {/* heartbeat sonar rings around the seal */}
          {f > heart &&
            f < shotB &&
            [0, 1, 2].map((i) => {
              const t = ((f - heart + i * 15) % 45) / 45;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 1000,
                    top: 210,
                    width: 600 * t,
                    height: 300 * t,
                    translate: "-50% -50%",
                    borderRadius: "50%",
                    border: "3px solid rgba(255,220,90,0.8)",
                    opacity: 1 - t,
                  }}
                />
              );
            })}
          {/* scent wisps */}
          {f > blood &&
            f < shotB &&
            new Array(7).fill(0).map((_, i) => {
              const t = f - blood;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 1000 + i * 30 - 90 + Math.sin(t / 15 + i) * 40,
                    top: 260 + t * (1.5 + i * 0.3),
                    width: 160,
                    height: 60,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(ellipse, rgba(200,30,40,0.45), transparent 70%)",
                    opacity: Math.max(0, 1 - t / 120),
                  }}
                />
              );
            })}
          {/* the shark rising out of the dark */}
          {f > shotB - 30 && (
            <Rig
              x={980}
              y={interpolate(shark, [0, 1], [1500, 330])}
              w={900}
              h={sharkH(900)}
              rot={-78}
              filter={`brightness(${interpolate(shark, [0, 0.7, 1], [0.15, 0.6, 1])})`}
            >
              <Shark
                w={900}
                speed={2.6}
                amp={0.04}
                teeth={shark > 0.75}
                mouthOpen={shark > 0.75 ? 6 : 0}
              />
            </Rig>
          )}
          {f > shotB && (
            <Trail
              pos={(fr) => [
                980,
                interpolate(prog(fr, shotB, hit), [0, 1], [1500, 330]) + 350,
              ]}
              a={shotB}
              b={hit + 4}
              every={1}
              size={18}
              life={50}
            />
          )}
          {f > shotB && f < hit + 6 && <Speed dir={1} opacity={0.4 * shark} />}
          <Bubbles
            x={1000}
            y={260}
            start={hit}
            count={60}
            spread={420}
            size={26}
            rise={5}
            life={80}
          />
          <Shock x={1000} y={170} at={hit} size={1100} />
        </Ocean>
        <Spray x={1000} y={150} at={hit} count={60} power={30} />
      </Camera>
      <Flash at={hit} max={0.9} dur={12} />
      {f < shotB + 10 && (
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 470,
            display: "flex",
            flexDirection: "column",
            gap: 34,
            opacity: interpolate(f, [shotB, shotB + 10], [1, 0], clamp),
          }}
        >
          {items.map(([a, icon, t]) => (
            <div
              key={t}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: pop(f, a),
                translate: `${(1 - pop(f, a)) * -60}px 0`,
              }}
            >
              {icon}
              <span
                style={{
                  fontFamily: EPIC,
                  fontSize: 52,
                  color: "#fff",
                  letterSpacing: 2,
                  textShadow: "0 4px 18px rgba(0,0,0,0.8)",
                }}
              >
                {t}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

/* ================================================================== S10 — meet the orca */
const S10 = () => {
  const { f, d, at } = useD();
  const six = at("six", 0.4);
  const three = at("three", 0.75);
  const tilt = interpolate(f, [three, three + 18], [0, -9], clamp);
  const ox = lerp(f, 0, six, 2600, 1150);
  return (
    <Camera
      keys={[
        [0, 1.25, 1200, 480],
        [six, 1.0, 960, 540],
        [d, 0.97, 960, 560],
      ]}
      hits={[three + 18]}
      amp={10}
    >
      <Ocean floor={960}>
        <Rig x={420} y={420} w={470} h={sharkH(470)}>
          <Shark w={470} speed={1.1} />
        </Rig>
        <Rig x={ox} y={430} w={1180} h={orcaH(1180)} flip>
          <Orca w={1180} speed={0.6} />
        </Rig>
        <Trail
          pos={(fr) => [lerp(fr, 0, six, 2600, 1150) + 560, 470]}
          a={0}
          b={six}
          every={2}
          size={16}
        />
        <Tag x={1150} y={110} at={at("eight", 0.25)} color={C.yellow}>
          Up to 8–9 m
        </Tag>
        <div
          style={{
            position: "absolute",
            left: 960,
            top: 880,
            translate: "-50% -50%",
            opacity: pop(f, six),
          }}
        >
          <svg
            width={1000}
            height={300}
            viewBox="0 0 1000 300"
            style={{ overflow: "visible" }}
          >
            <path d="M470 290 L500 200 L530 290 Z" fill="#8fa7b0" />
            <g style={{ transformOrigin: "500px 200px", rotate: `${tilt}deg` }}>
              <rect
                x={60}
                y={190}
                width={880}
                height={16}
                rx={8}
                fill="#cfd8dc"
              />
              <text
                x={140}
                y={170}
                fill="#fff"
                fontFamily="Anton"
                fontSize={84}
              >
                2 T
              </text>
              <text
                x={740}
                y={170}
                fill={C.red}
                fontFamily="Anton"
                fontSize={84}
              >
                6 T
              </text>
            </g>
          </svg>
        </div>
        {f > three && (
          <Tag x={960} y={1010} at={three} bg={C.red}>
            3× heavier
          </Tag>
        )}
      </Ocean>
    </Camera>
  );
};

/* ================================================================== S12 — brain + pod */
const S12 = () => {
  const { f, d, at } = useD();
  const brain = at("brain", 0.45);
  const fam = at("family", 0.7);
  const pod: [number, number, number, number, boolean, string][] = [
    [-500, 260, 420, 300, false, "tall"],
    [2400, 300, 1520, 290, true, "female"],
    [-600, 820, 430, 800, false, "female"],
    [2500, 840, 1500, 820, true, "tall"],
  ];
  return (
    <Camera
      keys={[
        [0, 1.2, 960, 520],
        [fam, 1.0, 960, 540],
        [d, 0.95, 960, 540],
      ]}
    >
      <Ocean>
        <Rig x={960} y={560} w={700} h={orcaH(700)}>
          <Orca w={700} speed={0.7} />
        </Rig>
        {f > brain && (
          <div
            style={{
              position: "absolute",
              left: 1030,
              top: 240 + Math.sin(f / 12) * 8,
              translate: "-50% -50%",
              scale: `${pop(f, brain)}`,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: -60,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255,150,190,0.4), transparent 70%)",
              }}
            />
            <svg viewBox="0 0 100 80" width={220}>
              <path
                d="M50 8 C30 -4 6 10 10 32 C-2 44 8 70 30 70 C38 80 50 76 50 70 C50 76 62 80 70 70 C92 70 102 44 90 32 C94 10 70 -4 50 8 Z"
                fill="#f2a7c3"
                stroke="#c4688d"
                strokeWidth={3}
              />
              <path
                d="M50 10 L50 70 M28 30 C36 34 36 44 28 48 M72 30 C64 34 64 44 72 48"
                stroke="#c4688d"
                strokeWidth={3}
                fill="none"
              />
            </svg>
          </div>
        )}
        {pod.map(([x0, y0, x1, y1, fl, fin], i) => {
          const a = fam + i * 5,
            b = fam + 40 + i * 5;
          return (
            <React.Fragment key={i}>
              <Rig
                x={lerp(f, a, b, x0, x1)}
                y={lerp(f, a, b, y0, y1)}
                w={380}
                h={orcaH(380)}
                flip={fl}
              >
                <Orca w={380} phase={i} speed={1.2} fin={fin as "tall"} />
              </Rig>
              <Trail
                pos={(fr) => [
                  lerp(fr, a, b, x0, x1) + (fl ? 160 : -160),
                  lerp(fr, a, b, y0, y1) + 20,
                ]}
                a={a}
                b={b}
                every={2}
                seed={`p${i}`}
              />
            </React.Fragment>
          );
        })}
        <Tag x={960} y={990} at={fam + 24} color={C.yellow} size={60}>
          Teamwork
        </Tag>
      </Ocean>
    </Camera>
  );
};

/* ================================================================== S18 — Farallones 1997: the grab */
const S18 = () => {
  const { f, d } = useD();
  const r = prog(f, 0, 50);
  const grabHit = 34;
  const W = 1000;
  return (
    <Camera
      keys={[
        [0, 1.15, 960, 640],
        [50, 1.0, 960, 560],
        [d, 1.12, 960, 520],
      ]}
      hits={[grabHit]}
      amp={20}
    >
      <Ocean surface={110} tint="#2588a3" rays={1.4}>
        <Rig
          x={interpolate(r, [0, 1], [700, 900])}
          y={interpolate(r, [0, 1], [1500, 600])}
          w={W}
          h={orcaH(W)}
          rot={-34 + Math.sin(f / 9) * 2}
        >
          <Blood
            x={W * 0.985}
            y={W * 0.39}
            start={grabHit - 6}
            size={330}
            count={16}
            drift={[0.3, -0.5]}
          />
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <Orca w={W} speed={0.9} fin="female" mouthOpen={7} />
          </div>
          <In x={W * 1.0} y={W * 0.36} rot={82 + Math.sin(f / 3) * 9}>
            <Shark w={440} speed={3.2} amp={0.06} scared />
          </In>
        </Rig>
        <Trail
          pos={(fr) => [
            interpolate(prog(fr, 0, 50), [0, 1], [700, 900]) - 300,
            interpolate(prog(fr, 0, 50), [0, 1], [1500, 600]) + 260,
          ]}
          a={0}
          b={60}
          every={1}
          size={20}
          life={60}
        />
        <Bubbles
          x={1180}
          y={420}
          start={grabHit}
          count={40}
          spread={300}
          size={20}
        />
      </Ocean>
      <Tag x={960} y={1010} at={20} size={34}>
        Farallon Islands · 4 Oct 1997
      </Tag>
      <Tag x={1560} y={250} at={44} color={C.yellow} size={44}>
        ~3 m shark
      </Tag>
    </Camera>
  );
};

/* ================================================================== S19 — liver only, they leave */
const S19 = () => {
  const { f, d, at } = useD();
  const lv = at("liver", 0.4);
  const left = at("left", 0.8);
  const sink = prog(f, 0, d);
  return (
    <Camera
      keys={[
        [0, 1.05, 960, 540],
        [d, 1.15, 900, 620],
      ]}
    >
      <Ocean floor={980}>
        <Rig
          x={700 + sink * 80}
          y={560 + sink * 300}
          w={560}
          h={sharkH(560)}
          rot={160 + sink * 20}
          filter="saturate(0.3) brightness(0.55)"
        >
          <Shark w={560} speed={0} cut />
        </Rig>
        <Blood
          x={760 + sink * 80}
          y={560 + sink * 300}
          start={0}
          size={240}
          count={10}
          drift={[0.2, -0.4]}
          max={0.6}
        />
        <Rig
          x={lerp(f, left - 10, d + 30, 1150, 2600)}
          y={430}
          w={600}
          h={orcaH(600)}
        >
          <Orca w={600} fin="female" speed={1.3} />
        </Rig>
        <Rig
          x={lerp(f, left, d + 40, 900, 2500)}
          y={760}
          w={480}
          h={orcaH(480)}
        >
          <Orca w={480} phase={1} speed={1.3} />
        </Rig>
        <Trail
          pos={(fr) => [lerp(fr, left - 10, d + 30, 1150, 2600) - 260, 450]}
          a={left}
          b={d}
          every={2}
        />
        {f > lv && (
          <div
            style={{
              position: "absolute",
              left: 1250,
              top: 330,
              translate: "-50% -50%",
              scale: `${pop(f, lv)}`,
              display: "flex",
              alignItems: "center",
              gap: 20,
              background: "rgba(4,12,16,0.82)",
              padding: "18px 34px",
              borderRadius: 12,
              border: `3px solid ${C.yellow}`,
            }}
          >
            <LiverIcon w={110} />
            <div
              style={{
                fontFamily: EPIC,
                fontSize: 64,
                color: C.yellow,
                letterSpacing: 2,
              }}
            >
              LIVER ONLY
            </div>
          </div>
        )}
      </Ocean>
    </Camera>
  );
};

/* ================================================================== S26 — Port & Starboard hero shots */
const S26 = () => {
  const { f, d, at } = useD();
  const port = at("port", 0.55);
  const star = at("starboard", 0.6);
  const shotA = f < port - 4;
  const shotB = !shotA && f < star - 2;
  return (
    <>
      {shotA && (
        <Camera
          keys={[
            [0, 1.1, 960, 540],
            [port, 1.0, 960, 540],
          ]}
        >
          <Ocean dark={0.15}>
            {[0, 1].map((i) => {
              const t = prog(f, 0, port);
              return (
                <Rig
                  key={i}
                  x={interpolate(t, [0, 1], [400 + i * 200, 900 + i * 300])}
                  y={430 + i * 260}
                  w={interpolate(t, [0, 1], [260, 620])}
                  h={orcaH(interpolate(t, [0, 1], [260, 620]))}
                  filter={`brightness(${interpolate(t, [0, 1], [0.2, 1])}) blur(${interpolate(t, [0, 1], [4, 0])}px)`}
                >
                  <Orca
                    w={interpolate(t, [0, 1], [260, 620])}
                    fin={i ? "starboard" : "port"}
                    phase={i * 1.5}
                  />
                </Rig>
              );
            })}
            <Counter label="FIRST SEEN" value="2015" at={at("2015", 0.1)} />
          </Ocean>
        </Camera>
      )}
      {shotB && (
        <Camera
          keys={[
            [port - 4, 1.3, 1000, 470],
            [star, 1.15, 980, 480],
          ]}
        >
          <Ocean>
            <Rig
              x={lerp(f, port - 4, star + 20, 600, 1300)}
              y={560}
              w={1200}
              h={orcaH(1200)}
            >
              <Orca w={1200} fin="port" speed={0.8} />
            </Rig>
            <Trail
              pos={(fr) => [
                lerp(fr, port - 4, star + 20, 600, 1300) - 560,
                580,
              ]}
              a={port - 4}
              b={star}
              every={2}
            />
            <Punch at={port} y={180} size={150} color={C.yellow}>
              ← Port
            </Punch>
          </Ocean>
        </Camera>
      )}
      {!shotA && !shotB && (
        <Camera
          keys={[
            [star - 2, 1.3, 920, 470],
            [d, 1.15, 940, 480],
          ]}
        >
          <Ocean>
            <Rig
              x={lerp(f, star - 2, d + 20, 1400, 700)}
              y={560}
              w={1200}
              h={orcaH(1200)}
              flip
            >
              <Orca w={1200} fin="starboard" speed={0.8} />
            </Rig>
            <Trail
              pos={(fr) => [lerp(fr, star - 2, d + 20, 1400, 700) + 560, 580]}
              a={star - 2}
              b={d}
              every={2}
            />
            <Punch at={star} y={180} size={150} color={C.yellow}>
              Starboard →
            </Punch>
          </Ocean>
        </Camera>
      )}
    </>
  );
};

/* ================================================================== S28 — the surgical method */
const S28 = () => {
  const { f, d, at } = useD();
  const grab = at("grab", 0.35);
  const tear = at("tear", 0.6);
  const slide = at("slides", 0.85);
  const W = 1050;
  const sx = 1080,
    sy = 540;
  // pectoral of the flipped shark (rot 180 + flip => mirrored vertically): approx screen point
  const pecX = sx + (0.77 - 0.5) * W,
    pecY = sy - (0.405 - 0.25) * W;
  const ox = lerp(f, 0, grab, 250, pecX - 760 * 0.48);
  return (
    <Camera
      keys={[
        [0, 1.0, 960, 540],
        [grab, 1.1, pecX - 120, pecY],
        [tear, 1.35, pecX - 40, pecY - 30],
        [slide + 10, 1.2, pecX, pecY - 80],
        [d, 1.15, pecX - 100, pecY - 60],
      ]}
      hits={[grab, tear]}
      amp={18}
    >
      <Ocean rays={0.8}>
        <Rig
          x={sx + (f > grab ? Math.sin(f / 2.5) * 6 : 0)}
          y={sy}
          w={W}
          h={sharkH(W)}
          rot={180}
          flip
        >
          <Shark
            w={W}
            speed={f > grab ? 1.8 : 1}
            amp={f > grab ? 0.05 : 0.03}
            cut={f > tear}
          />
        </Rig>
        <Rig x={ox} y={pecY - 120} w={760} h={orcaH(760)} rot={12}>
          <Orca w={760} mask fin="starboard" mouthOpen={f > grab - 6 ? 6 : 0} />
        </Rig>
        <Blood x={pecX - 30} y={pecY - 60} start={tear} size={300} count={16} />
        {f > tear && (
          <svg
            width={1920}
            height={1080}
            style={{ position: "absolute", inset: 0 }}
          >
            <path
              d={`M${pecX - 170} ${pecY - 70} L${pecX - 10} ${pecY - 60}`}
              stroke="#fff"
              strokeWidth={5}
              strokeDasharray="18 12"
              pathLength={100}
              strokeDashoffset={100 - 100 * prog(f, tear, tear + 14)}
              strokeLinecap="round"
            />
          </svg>
        )}
        {f > slide && (
          <div
            style={{
              position: "absolute",
              left: pecX - 90,
              top: interpolate(
                f,
                [slide, slide + 24],
                [pecY - 60, pecY - 300],
                clamp,
              ),
              translate: "-50% -50%",
              scale: `${pop(f, slide)}`,
              filter: `drop-shadow(0 0 30px ${C.yellow})`,
            }}
          >
            <LiverIcon w={200} />
          </div>
        )}
        <Bubbles
          x={pecX - 100}
          y={pecY - 80}
          start={grab}
          count={30}
          spread={240}
        />
      </Ocean>
      <Flash at={tear} color="#ff3040" max={0.3} />
    </Camera>
  );
};
const S28Wrap = () => {
  const { f, at } = useD();
  const grab = at("grab", 0.35),
    tear = at("tear", 0.6),
    slide = at("slides", 0.85);
  return (
    <>
      <S28 />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 640,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          fontFamily: EPIC,
          fontSize: 54,
          letterSpacing: 2,
          color: "#fff",
          textShadow: "0 4px 18px rgba(0,0,0,0.9)",
        }}
      >
        {(
          [
            [grab, "GRAB THE FINS"],
            [tear, "OPEN THE CHEST"],
            [slide, "TAKE THE LIVER"],
          ] as [number, string][]
        ).map(([a, t], i) => (
          <div
            key={t}
            style={{
              opacity: pop(f, a),
              translate: `${(1 - pop(f, a)) * -50}px 0`,
            }}
          >
            <span style={{ color: C.yellow }}>{i + 1}.</span> {t}
          </div>
        ))}
      </div>
      <Title y={70} at={6} size={60} color={C.red}>
        Almost surgical
      </Title>
    </>
  );
};

/* ================================================================== S31 — tonic immobility */
const S31 = () => {
  const { f, d, at } = useD();
  const flip = at("flip", 0.3);
  const trance = at("trance", 0.6);
  const r = interpolate(f, [flip, flip + 26], [0, 180], {
    ...clamp,
    easing: (t) => t * t * (3 - 2 * t),
  });
  return (
    <>
      <Camera
        keys={[
          [0, 1.0, 960, 540],
          [trance, 1.2, 960, 520],
          [d, 1.3, 960, 520],
        ]}
      >
        <Ocean>
          <Rig x={960} y={540} w={820} h={sharkH(820)} rot={r}>
            <Shark w={820} speed={f > trance ? 0.05 : 1.2} scars />
          </Rig>
          <Rig
            x={lerp(f, 0, flip, -200, 560)}
            y={lerp(f, 0, flip, 900, 700) - prog(f, flip, flip + 20) * 60}
            w={600}
            h={orcaH(600)}
            rot={-18}
          >
            <Orca w={600} speed={1.2} />
          </Rig>
          <Bubbles x={900} y={600} start={flip} count={30} spread={300} />
          {f > trance &&
            [0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 1150 + i * 70,
                  top: 330 - i * 70 - ((f - trance) % 50),
                  fontFamily: EPIC,
                  fontSize: 60 + i * 20,
                  color: "#cfeef7",
                  opacity: pop(f, trance + i * 8) * 0.9,
                }}
              >
                Z
              </div>
            ))}
        </Ocean>
      </Camera>
      <Punch at={at("tonic", 0.85)} y={920} size={96} color={C.yellow}>
        Tonic immobility
      </Punch>
      <Tag x={960} y={110} at={4} size={34} color={C.dim}>
        scientists suspect
      </Tag>
    </>
  );
};

/* ================================================================== S33 — Mossel Bay, from the helicopter */
const AerialSea: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, #1f7b96 0%, #0f4f66 55%, #083344 100%)",
        overflow: "hidden",
      }}
    >
      {new Array(60).fill(0).map((_, i) => {
        const x =
          ((((random(`gx${i}`) * 2200 - f * 1.2) % 2200) + 2200) % 2200) - 140;
        const y = random(`gy${i}`) * 1080;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 60 + random(`gw${i}`) * 120,
              height: 3,
              borderRadius: 3,
              background: "rgba(220,250,255,0.35)",
              opacity: 0.3 + 0.7 * Math.abs(Math.sin(f / 12 + i)),
            }}
          />
        );
      })}
      {children}
    </AbsoluteFill>
  );
};
const S33 = () => {
  const { f, d, at } = useD();
  const killed = at("killed", 0.85);
  const sp = (fr: number): [number, number] => [
    960 + Math.sin(fr / 28) * 260,
    540 + Math.cos(fr / 21) * 140,
  ];
  const [sx, sy] = sp(f);
  const ang = (fr: number) => {
    const [a, b] = sp(fr);
    const [c, e] = sp(fr + 1);
    return (Math.atan2(e - b, c - a) * 180) / Math.PI + 90;
  };
  return (
    <>
      <Camera
        keys={[
          [0, 1.0, 960, 540],
          [d, 1.25, sx, sy],
        ]}
        drift={2}
      >
        <AerialSea>
          <Trail
            pos={sp}
            a={Math.max(0, f - 40)}
            b={f}
            every={1}
            size={10}
            life={30}
          />
          <At x={sx} y={sy} rot={ang(f)}>
            <TopShark w={120} />
          </At>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = f / 40 + (i * Math.PI * 2) / 5;
            const rr = interpolate(f, [0, d], [520, 230], clamp);
            const x = sx + Math.cos(a) * rr * 1.2,
              y = sy + Math.sin(a) * rr * 0.8;
            const tx = sx + Math.cos(a + 0.05) * rr * 1.2,
              ty = sy + Math.sin(a + 0.05) * rr * 0.8;
            const rot = (Math.atan2(ty - y, tx - x) * 180) / Math.PI + 90;
            return (
              <React.Fragment key={i}>
                <svg
                  width={1920}
                  height={1080}
                  style={{
                    position: "absolute",
                    inset: 0,
                    overflow: "visible",
                  }}
                >
                  <path
                    d={new Array(14)
                      .fill(0)
                      .map((_, k) => {
                        const aa = a - k * 0.035;
                        const px = sx + Math.cos(aa) * rr * 1.2,
                          py = sy + Math.sin(aa) * rr * 0.8;
                        return `${k ? "L" : "M"}${px} ${py}`;
                      })
                      .join(" ")}
                    stroke="rgba(235,252,255,0.55)"
                    strokeWidth={14}
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
                <At x={x} y={y} rot={rot}>
                  <TopOrca w={140} phase={i} />
                </At>
              </React.Fragment>
            );
          })}
        </AerialSea>
      </Camera>
      <Viewfinder label="MOSSEL BAY · 2022" />
      <Counter
        label="CHASE TIME"
        value={`${Math.round(interpolate(f, [0, d], [0, 71], clamp))}:00`}
        x={1450}
        y={110}
      />
      <Tag x={140} y={890} at={at("five", 0.25)} center={false} size={44}>
        5 orcas
      </Tag>
      {f > killed && (
        <Tag x={140} y={960} at={killed} center={false} bg={C.red} size={44}>
          ≥ 2 sharks killed
        </Tag>
      )}
    </>
  );
};

/* ================================================================== S34 — Starboard, alone */
const S34 = () => {
  const { f, d, at } = useD();
  return (
    <Camera
      keys={[
        [0, 1.0, 960, 560],
        [d, 1.25, 900, 600],
      ]}
    >
      <Ocean>
        <Rig
          x={1500}
          y={320}
          w={460}
          h={orcaH(460)}
          filter="blur(4px) brightness(0.45)"
        >
          <Orca w={460} fin="port" speed={0.5} />
        </Rig>
        <Tag x={1500} y={190} at={at("2023", 0.15)} size={30} color={C.dim}>
          Port — watching
        </Tag>
        <Rig x={lerp(f, 0, 60, -400, 820)} y={640} w={980} h={orcaH(980)}>
          <Orca w={980} fin="starboard" speed={1} />
        </Rig>
        <Trail
          pos={(fr) => [lerp(fr, 0, 60, -400, 820) - 460, 660]}
          a={0}
          b={d}
          every={2}
          size={16}
        />
        <Counter label="YEAR" value="2023" x={130} y={60} at={4} />
        <Punch at={at("alone", 0.85)} y={940} size={140} color={C.yellow}>
          Alone.
        </Punch>
      </Ocean>
    </Camera>
  );
};

/* ================================================================== S35 — under two minutes */
const S35 = () => {
  const { f, d, at } = useD();
  const fin = at("fin", 0.45);
  const sec = interpolate(f, [fin, d - 10], [0, 119], clamp);
  const charge = prog(f, fin - 22, fin);
  const W = 900;
  const ox = interpolate(charge, [0, 1], [-500, 1240 - W * 0.48]);
  return (
    <>
      <Camera
        keys={[
          [0, 1.0, 1100, 520],
          [fin - 22, 1.05, 1100, 520],
          [fin, 1.25, 1250, 500],
          [d, 1.1, 1200, 520],
        ]}
        hits={[fin]}
        amp={32}
      >
        <Ocean dark={0.1}>
          <Rig
            x={1380 + (f > fin ? Math.sin(f / 2) * 10 : Math.sin(f / 20) * 30)}
            y={470}
            w={460}
            h={sharkH(460)}
            rot={f > fin ? 25 + Math.sin(f / 3) * 12 : 0}
          >
            <Shark
              w={460}
              speed={f > fin ? 3.5 : 1.4}
              amp={f > fin ? 0.07 : 0.03}
              scared={f > fin - 12}
            />
          </Rig>
          <Rig x={ox} y={520} w={W} h={orcaH(W)} rot={-6}>
            <Orca
              w={W}
              fin="starboard"
              speed={charge < 1 ? 2.4 : 1}
              mouthOpen={charge > 0.7 ? 7 : 0}
            />
          </Rig>
          {f > fin - 22 && f < fin + 4 && <Speed dir={1} opacity={0.5} />}
          <Trail
            pos={(fr) => [
              interpolate(
                prog(fr, fin - 22, fin),
                [0, 1],
                [-500, 1240 - W * 0.48],
              ) - 400,
              540,
            ]}
            a={fin - 22}
            b={fin}
            every={1}
            size={18}
          />
          <Blood x={1250} y={500} start={fin} size={420} count={18} />
          <Bubbles
            x={1250}
            y={500}
            start={fin}
            count={50}
            spread={360}
            size={22}
          />
          <Shock x={1250} y={500} at={fin} />
        </Ocean>
      </Camera>
      <Flash at={fin} max={0.8} />
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 60,
          transform: "scale(0.42)",
          transformOrigin: "0 0",
        }}
      >
        <Stopwatch sec={sec} size={520} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 330,
          top: 110,
          fontFamily: MONO,
          fontWeight: 800,
          fontSize: 80,
          color: "#fff",
          textShadow: "0 4px 20px #000",
        }}
      >{`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`}</div>
      <Tag x={1400} y={170} at={at("young", 0.2)} size={38}>
        Young shark · ~2.5 m
      </Tag>
      <Punch at={at("less", 0.8)} y={900} size={140} color={C.red}>
        &lt; 2 min
      </Punch>
    </>
  );
};

/* ================================================================== S48 — "not the scariest part" */
const S48 = () => {
  const { f, d } = useD();
  const eye = interpolate(f, [d * 0.55, d * 0.6, d * 0.7], [0, 1, 0.6], clamp);
  return (
    <AbsoluteFill style={{ background: "#010304" }}>
      <Rays strength={0.12} x={960} count={5} />
      <Rig
        x={lerp(f, 0, d, 2300, 1100, false)}
        y={600}
        w={1500}
        h={orcaH(1500)}
        flip
        filter="brightness(0.22)"
      >
        <Orca w={1500} speed={0.4} lit={0.6} />
      </Rig>
      <div
        style={{
          position: "absolute",
          left: lerp(f, 0, d, 2300, 1100, false) - 0.385 * 1500 + 30,
          top: 600 + 0.1 * 1500 - 120,
          width: 14,
          height: 14,
          borderRadius: 7,
          background: "#e8fbff",
          boxShadow: "0 0 30px 10px rgba(200,240,255,0.6)",
          opacity: eye,
        }}
      />
      <Snow layer="mid" count={20} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 500,
          textAlign: "center",
          fontFamily: EPIC,
          fontSize: 84,
          color: "#c9d6db",
          letterSpacing: 3,
          opacity: prog(f, 6, 26),
          translate: `0 ${(1 - prog(f, 6, 26)) * 20}px`,
          textShadow: "0 0 30px #000",
        }}
      >
        BUT THAT'S NOT THE SCARIEST PART…
      </div>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== S51 — the crown falls */
const S51 = () => {
  const { f, d, at } = useD();
  const truth = at("truth", 0.8);
  const fall = prog(f, truth, truth + 50);
  return (
    <Camera
      keys={[
        [0, 1.0, 960, 560],
        [truth, 1.08, 960, 520],
        [d, 1.0, 960, 620],
      ]}
      hits={[truth]}
      amp={10}
    >
      <Ocean floor={980}>
        <Rig x={960} y={560} w={1000} h={sharkH(1000)}>
          <Shark w={1000} crown={f < truth} speed={0.8} />
        </Rig>
        {f >= truth && (
          <div
            style={{
              position: "absolute",
              left: 1080 + fall * 120 + Math.sin(f / 8) * 20,
              top: 300 + fall * 640,
              translate: "-50% -50%",
              rotate: `${fall * 220}deg`,
              filter: "drop-shadow(0 0 18px rgba(244,197,66,0.6))",
            }}
          >
            <svg viewBox="0 0 64 40" width={150}>
              <path
                d="M0 40 L6 6 L20 26 L32 0 L44 26 L58 6 L64 40 Z"
                fill={C.yellow}
                stroke="#b88a1b"
                strokeWidth={2}
              />
            </svg>
          </div>
        )}
        {f >= truth && (
          <Trail
            pos={(fr) => [
              1080 + prog(fr, truth, truth + 50) * 120,
              300 + prog(fr, truth, truth + 50) * 640,
            ]}
            a={truth}
            b={truth + 50}
            every={2}
            size={10}
          />
        )}
        <Title y={130} at={at("king", 0.5)} size={68}>
          "King of the ocean"?
        </Title>
      </Ocean>
    </Camera>
  );
};


/* ================================================================== above-water set */
const SeaSky: React.FC<{ mood?: "day" | "sunset"; horizon?: number; children?: React.ReactNode }> = ({ mood = "day", horizon = 520, children }) => {
  const f = useCurrentFrame();
  const sunset = mood === "sunset";
  const sky = sunset ? "linear-gradient(180deg,#2b2350 0%,#8a4a6b 35%,#f08a4b 75%,#ffc36b 100%)" : "linear-gradient(180deg,#4f93b5 0%,#9cc9da 60%,#dcecef 100%)";
  const sea = sunset ? ["#3a2f4f", "#1a1d33"] : ["#2f7c96", "#0c3b4f"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: horizon, background: sky }} />
      <div style={{ position: "absolute", left: sunset ? 1180 : 1500, top: sunset ? horizon - 120 : 90, width: sunset ? 240 : 120, height: sunset ? 240 : 120, borderRadius: "50%", background: sunset ? "radial-gradient(circle,#fff3c4,#ffb347 60%,rgba(255,150,60,0))" : "radial-gradient(circle,#ffffff,#fff6d8 50%,rgba(255,255,255,0))", boxShadow: sunset ? "0 0 160px 60px rgba(255,170,80,0.5)" : "0 0 120px 40px rgba(255,255,240,0.5)" }} />
      {new Array(6).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: ((random(`cl${i}`) * 2400 + f * (0.3 + i * 0.08)) % 2600) - 400, top: 60 + random(`ct${i}`) * (horizon - 220), width: 380 + random(`cw${i}`) * 300, height: 70 + random(`ch${i}`) * 50, borderRadius: 80, background: sunset ? "rgba(255,190,170,0.45)" : "rgba(255,255,255,0.75)", filter: "blur(10px)" }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: horizon, bottom: 0, background: `linear-gradient(180deg, ${sea[0]}, ${sea[1]})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: horizon - 30, height: 60, background: sunset ? "rgba(255,190,140,0.35)" : "rgba(230,245,250,0.6)", filter: "blur(16px)" }} />
      {sunset && new Array(22).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 1300 - 40 - i * 4 + Math.sin(f / 6 + i) * 18, top: horizon + 6 + i * 14, width: 80 + i * 10, height: 4, background: "rgba(255,210,140,0.75)", opacity: 1 - i / 24 }} />)}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {new Array(9).fill(0).map((_, i) => {
          const y = horizon + 10 + i * i * 7;
          let d = `M-60 ${y}`;
          for (let k = 0; k <= 30; k++) d += ` L${-60 + k * 70} ${(y + Math.sin(k * (0.9 - i * 0.05) + f / (10 + i) + i) * (1 + i * 1.3)).toFixed(1)}`;
          return <path key={i} d={d} stroke={sunset ? "rgba(255,200,150,0.25)" : "rgba(235,250,255,0.35)"} strokeWidth={1 + i * 0.5} fill="none" />;
        })}
      </svg>
      {children}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
const Fin: React.FC<{ x: number; y: number; h?: number; bend?: number; color?: string }> = ({ x, y, h = 90, bend = 0, color = "#0b0e10" }) => {
  const f = useCurrentFrame();
  return (
    <svg width={h * 1.6} height={h * 1.3} style={{ position: "absolute", left: x - h * 0.8, top: y - h, overflow: "visible" }}>
      <path d={`M0 ${h} C${h * 0.3} ${h * 0.6} ${h * 0.45 + bend} ${h * 0.25} ${h * 0.55 + bend * 1.4} 0 C${h * 0.7} ${h * 0.4} ${h * 0.9} ${h * 0.75} ${h * 1.2} ${h} Z`} fill={color} />
      <path d={`M${-h * 0.3} ${h + 2} Q${h * 0.5} ${h - 10 + Math.sin(f / 5) * 3} ${h * 1.5} ${h + 2}`} stroke="rgba(240,250,255,0.85)" strokeWidth={4} fill="none" />
    </svg>
  );
};

const S17 = () => {
  const { f, d } = useD();
  return (
    <Camera keys={[[0, 1.0, 960, 540], [d, 1.12, 1000, 520]]}>
      <SeaSky>
        <Rig x={lerp(f, 0, d, 700, 1000, false)} y={500 + Math.sin(f / 15) * 6} w={560} h={224} rot={Math.sin(f / 20) * 2}><Boat w={560} /></Rig>
        {[0, 1].map((i) => <Fin key={i} x={lerp(f, 0, d, 1500 + i * 160, 1150 + i * 160, false)} y={640 + i * 40} h={70 + i * 20} />)}
      </SeaSky>
      <Viewfinder />
    </Camera>
  );
};

const S32 = () => {
  const { f, d } = useD();
  return (
    <Camera keys={[[0, 1.0, 960, 540], [d, 1.1, 1100, 500]]}>
      <SeaSky horizon={600}>
        <Rig x={lerp(f, 0, d, -200, 2000, false)} y={250 + Math.sin(f / 10) * 10} w={460} h={215} rot={-4}><Heli w={460} /></Rig>
        {[0, 1, 2, 3, 4].map((i) => <Fin key={i} x={lerp(f, 0, d, 400 + i * 260, 700 + i * 260, false)} y={760 + (i % 2) * 70} h={50 + (i % 3) * 14} bend={i === 1 ? -20 : i === 2 ? 20 : 0} />)}
        <Fin x={lerp(f, 0, d, 1050, 1400, false)} y={720} h={40} color="#4f616c" />
      </SeaSky>
      <Viewfinder label="REC · 2022" />
    </Camera>
  );
};

const S53 = () => {
  const { f, d, at } = useD();
  const fins = at("somewhere", 0.6);
  return (
    <Camera keys={[[0, 1.1, 900, 600], [d, 1.0, 960, 540]]}>
      <SeaSky mood="sunset" horizon={560}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <defs><linearGradient id="sand2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c99a6a" /><stop offset="1" stopColor="#6b4a36" /></linearGradient></defs>
          <path d={`M-60 820 C500 ${790 + Math.sin(f / 30) * 6} 1100 800 1980 770 L1980 1100 L-60 1100 Z`} fill="url(#sand2)" />
          <path d={`M-60 818 C500 ${788 + Math.sin(f / 30) * 6} 1100 798 1980 768`} stroke="rgba(255,235,210,0.8)" strokeWidth={5} fill="none" strokeDasharray="40 20" />
          <path d="M1060 840 C1100 700 1320 640 1500 690 C1640 720 1700 800 1720 860 Z" fill="#2a2230" />
          <path d="M260 900 C280 800 460 770 560 810 C620 840 640 880 650 910 Z" fill="#2a2230" />
        </svg>
        <Rig x={1300} y={655} w={280} h={126} filter="brightness(0.6) sepia(0.3)"><Seal w={280} speed={0.15} /></Rig>
        <Rig x={1500} y={680} w={240} h={108} flip filter="brightness(0.6) sepia(0.3)"><Seal w={240} speed={0.15} phase={1} /></Rig>
        <Rig x={440} y={775} w={250} h={113} filter="brightness(0.6) sepia(0.3)"><Seal w={250} speed={0.15} phase={2} /></Rig>
        {f > fins && [0, 1].map((i) => <div key={i} style={{ opacity: pop(f, fins + i * 6) }}><Fin x={lerp(f, fins, d, 500 + i * 110, 820 + i * 110, false)} y={600} h={46 + i * 8} bend={i ? 14 : -14} color="#120d18" /></div>)}
      </SeaSky>
    </Camera>
  );
};

const S54 = () => {
  const { f, d } = useD();
  const half = d * 0.55;
  return (
    <Ocean>
      {f < half ? (
        <>
          <Title y={170} size={84}>Which predator next?</Title>
          <div style={{ position: "absolute", left: 960, top: 560, translate: "-50% -50%", width: 1000, padding: 40, borderRadius: 14, background: "#f7f7f7", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", scale: `${pop(f, 6)}`, fontFamily: FONT }}>
            <div style={{ fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#555" }}>COMMENTS</div>
            <div style={{ marginTop: 26, fontSize: 46, fontWeight: 700, color: C.ink }}>{"what about saltwater crocodiles?".slice(0, Math.floor(interpolate(f, [16, 60], [0, 32], clamp)))}<span style={{ opacity: Math.floor(f / 10) % 2 }}>|</span></div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 200, top: 440, fontFamily: EPIC, fontSize: 120, color: "#fff", letterSpacing: 4, opacity: pop(f, half), textShadow: "0 8px 30px #000" }}>WATCH NEXT <span style={{ color: C.red }}>▶</span></div>
          <div style={{ position: "absolute", left: 1100, top: 300, width: 660, height: 372, borderRadius: 14, overflow: "hidden", border: "5px solid #fff", boxShadow: "0 0 60px rgba(160,230,255,0.4)", scale: `${pop(f, half + 4)}`, background: "linear-gradient(180deg,#1d6f88,#04141b)" }}>
            <Rig x={330} y={200} w={520} h={orcaH(520)}><Orca w={520} speed={1} /></Rig>
          </div>
        </>
      )}
    </Ocean>
  );
};

const S4 = () => {
  const { f, d, at } = useD();
  const th = at("throne", 0.55);
  const part = at("part", 0.88);
  const fall = prog(f, th + 4, th + 24);
  return (
    <Camera keys={[[0, 1.15, 960, 520], [th, 1.0, 960, 540], [d, 1.05, 960, 560]]} hits={[th + 4]} amp={14}>
      <Ocean floor={940}>
        <Rig x={960} y={780} w={460} h={460}><Throne w={460} crack={prog(f, th, th + 14)} /></Rig>
        <Rig x={960} y={420 + fall * 70} w={620} h={sharkH(620)} rot={fall * 14}><Shark w={620} crown={fall < 0.4} speed={0.8} /></Rig>
        {fall > 0.4 && <div style={{ position: "absolute", left: 1100, top: interpolate(f, [th + 10, th + 40], [330, 960], clamp), rotate: `${f * 4}deg`, filter: "drop-shadow(0 0 14px rgba(244,197,66,0.6))" }}><svg viewBox="0 0 64 40" width={90}><path d="M0 40 L6 6 L20 26 L32 0 L44 26 L58 6 L64 40 Z" fill={C.yellow} /></svg></div>}
        <Rig x={lerp(f, 0, th, -400, 380)} y={330} w={620} h={orcaH(620)}><Orca w={620} fin="port" /></Rig>
        <Rig x={lerp(f, 0, th, 2300, 1540)} y={310} w={620} h={orcaH(620)} flip><Orca w={620} fin="starboard" phase={2} /></Rig>
        <Tag x={960} y={1010} at={8} size={40}>King of the ocean</Tag>
        {f > part && <div style={{ position: "absolute", left: 1620, top: 720, translate: "-50% -50%", scale: `${pop(f, part)}`, display: "flex", alignItems: "center", gap: 10 }}><LiverIcon w={140} /><span style={{ fontFamily: EPIC, fontSize: 110, color: C.yellow }}>?</span></div>}
      </Ocean>
    </Camera>
  );
};

export const OVERRIDES: Record<number, React.FC> = {
  4: S4,
  17: S17,
  32: S32,
  53: S53,
  54: S54,
  0: S0,
  1: S1,
  2: S2,
  8: S8,
  10: S10,
  12: S12,
  18: S18,
  19: S19,
  26: S26,
  28: S28Wrap,
  31: S31,
  33: S33,
  34: S34,
  35: S35,
  48: S48,
  51: S51,
};
export { NightSea, noise, shakeAt, Depth, FONT };
