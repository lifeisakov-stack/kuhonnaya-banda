"""Build the animated episode timeline + full audio mix (voice + SFX + generated music with ducking).

Usage: python3 build_timeline.py <voice_dir_with_voice.json> <anim_project_dir> <out_mix.wav>
Writes <anim>/src/timeline.json used by Episode.tsx.
"""
import json, math, os, sys
import numpy as np, soundfile as sf

vd, anim, mix_out = sys.argv[1:4]
FPS, SR = 30, 48000
GAP = 0.3
meta = json.load(open(os.path.join(vd, "voice.json")))
narr, skits = meta["narration"], meta["skits"]
by_after = {s["after"]: (i, s) for i, s in enumerate(skits)}

KEEP = ["YEAR", "AGE", "COINS"]
state = {}
def merge(c):
    for seg in c.split("·"):
        seg = seg.strip(); parts = seg.split(None, 1)
        if len(parts) == 2 and parts[0] in KEEP:
            v = parts[1].split("→")[-1].strip(); state[parts[0]] = v
    return [[k, state[k]] for k in KEEP if k in state]

def load(p):
    a, sr = sf.read(p, dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    if sr != SR:
        idx = np.arange(0, len(a), sr / SR); a = np.interp(idx, np.arange(len(a)), a).astype(np.float32)
    return a

def mouth_env(p):
    """per-frame mouth openness 0..1 from the voice loudness (lip sync for skits)"""
    a = load(p); hop = SR // FPS; n = len(a) // hop
    r = np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(1)) if n else np.zeros(1)
    r = r / max(1e-6, np.percentile(r, 95)); r = np.clip((r - 0.08) / 0.92, 0, 1)
    return [round(float(v), 2) for v in r]

beats, voice_events, t = [], [], 0.0
prev = []
for i, r in enumerate(narr):
    cnt = merge(r["counter"]) if r["counter"] else [list(x) for x in prev]
    dur = r["duration"] + GAP + (0.6 if i in (0, 2, 15, 19, 34, 53) else 0)  # breathing room on key beats
    fr = math.ceil(dur * FPS)
    beats.append({"kind": "n", "i": i, "frames": fr, "counter": cnt, "prev": prev})
    voice_events.append((t + 0.12, r["wav"])); t += fr / FPS; prev = cnt
    if i in by_after:
        si, s = by_after[i]; lines, off = [], 0.25
        for l in s["lines"]:
            lines.append({"who": l["who"], "text": l["text"], "from": round(off * FPS), "to": round((off + l["duration"]) * FPS), "amp": mouth_env(l["wav"])})
            voice_events.append((t + off, l["wav"])); off += l["duration"] + 0.35
        fr = math.ceil((off + 0.3) * FPS)
        beats.append({"kind": "s", "scene": s["scene"], "frames": fr, "lines": lines, "counter": prev, "prev": prev})
        t += fr / FPS
total = t
json.dump({"fps": FPS, "beats": beats, "totalFrames": sum(b["frames"] for b in beats)}, open(os.path.join(anim, "src", "timeline.json"), "w"), ensure_ascii=False)
print(f"{len(beats)} beats, {total/60:.1f} min")

# ---------------- audio synthesis ----------------
N = int((total + 1) * SR)
voice = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32); music = np.zeros(N, np.float32)
for st, p in voice_events:
    a = load(p); s0 = int(st * SR); voice[s0:s0 + len(a)] += a[: max(0, N - s0)]
voice /= max(1e-6, np.abs(voice).max()) / 0.9
rng = np.random.default_rng(7)
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.exp(-t / r); return e.astype(np.float32)
def noise(n): return rng.standard_normal(n).astype(np.float32)
from scipy.signal import lfilter
def lowpass(x, k):
    return lfilter([k], [1, -(1 - k)], x).astype(np.float32)
def boom(): n = int(0.9 * SR); t = np.arange(n) / SR; f = 55 * np.exp(-t * 3) + 30; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.35) * 0.9 + lowpass(noise(n), 0.05) * env(n, 0.001, 0.08) * 0.6)
def _whoosh():
    n = int(0.45 * SR); x = noise(n); y = np.zeros(n, np.float32); a = 0.02
    for i in range(1, n):
        a = 0.02 + 0.3 * math.sin(math.pi * i / n); y[i] = y[i - 1] + a * (x[i] - y[i - 1])
    return y * np.sin(np.linspace(0, np.pi, n)) * 1.4
def pop(): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (600 - 3000 * t) * t) * env(n, 0.001, 0.04) * 0.6
def ding(): n = int(1.0 * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t) * w for f, w in [(1760, .5), (2640, .3), (3520, .2)]) * env(n, 0.002, 0.25) * 0.35
def bell(): n = int(3.5 * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t) * w * np.exp(-t / d) for f, w, d in [(220, .6, 2.5), (440, .4, 1.6), (523, .25, 1.2), (660, .2, 1.0), (880, .1, .6)]) * 0.5
def heart(): n = int(0.8 * SR); out = np.zeros(n, np.float32); t = np.arange(int(0.18 * SR)) / SR; b = np.sin(2 * np.pi * 50 * t) * np.exp(-t * 25); out[:len(b)] += b; out[int(.22 * SR):int(.22 * SR) + len(b)] += b * .7; return out * 0.9
def tick(): n = int(0.03 * SR); return noise(n) * env(n, 0.0005, 0.006) * 0.5
def strike(): n = int(0.35 * SR); return lowpass(noise(n), 0.25) * env(n, 0.002, 0.12) * 0.8
SFXB = {"boom": boom(), "whoosh": _whoosh(), "pop": pop(), "ding": ding(), "bell": bell(), "heart": heart(), "tick": tick(), "strike": strike()}
def put(name, at, g=1.0):
    a = SFXB[name] * g; s0 = int(at * SR)
    if s0 < N: sfx[s0:s0 + len(a)] += a[: N - s0]

# per-beat SFX cues: (fraction of beat or absolute frames as int, name, gain)
CUES = {0: [(0.66, "boom", .8)], 1: [(0.55, "boom", 1)], 2: [(0.5, "ding", .8)], 3: [(0.5, "whoosh", .6)], 5: [(0.0, "boom", .7)] + [(0.25 + k * 0.03, "pop", .5) for k in range(4)],
        9: [(0.2 + k * 0.05, "pop", .6) for k in range(3)] + [(0.55, "boom", 1)], 10: [(0, "boom", .7), (0.6, "ding", .6)], 11: "type", 14: [(0.5, "whoosh", .7)], 15: "type",
        16: [(0, "heart", .8), (0.4, "heart", .8), (0.8, "heart", .8)], 17: [(0.1 + k * 0.15, "strike", .6) for k in range(5)] + [(0.0, "bell", .6)], 18: [(0, "boom", .9)],
        19: [], 20: [(0.4, "boom", 1)], 23: [(0.1, "ding", .4), (0.5, "boom", 1)], 24: [(0.05, "whoosh", .6)], 26: [(0.35, "pop", .7)], 28: [(0.25 + k * 0.05, "pop", .6) for k in range(3)],
        29: [(0.0, "bell", .5), (0.55, "ding", .6)], 31: [(0, "boom", .8)], 33: [], 34: "type", 35: [(0.35, "boom", .9), (0.6, "ding", .5)], 36: [(0.05, "ding", .5), (0.15, "ding", .5)],
        38: [(0.5, "whoosh", .7), (0.5, "boom", 1)], 40: [(0, "whoosh", .6)], 41: [(0.3, "strike", .9)], 42: [(0.3, "strike", .9)], 44: [(0.45, "strike", 1), (0.45, "boom", .8)],
        45: [(0, "whoosh", .4)], 49: [(0.4, "boom", .9)], 50: [(0.45, "whoosh", .5)], 51: [(0, "bell", .4)], 54: [(0.2, "ding", .7)], 55: [(0.3, "boom", .9)]}
t = 0.0
for b in beats:
    d = b["frames"] / FPS
    if b["kind"] == "n":
        cue = CUES.get(b["i"], [])
        if cue == "type":
            for k in range(14): put("tick", t + 0.15 + k * 0.07, 0.7)
            put("boom", t + 0.15 + 14 * 0.07, 0.8)
        else:
            for fr, name, g in cue: put(name, t + fr * d, g)
    else:
        put("whoosh", t, 0.35)
    t += d

# ---- generated music: plucked lute (Karplus-Strong) + drone, mood per section ----
def pluck(freq, dur=1.2, bright=0.5):
    n = int(dur * SR); p = int(SR / freq); buf = rng.uniform(-1, 1, p).astype(np.float32); out = np.zeros(n, np.float32)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.994 + 0.004 * bright)
    return out * env(n, 0.002, dur * 0.6)
NOTES = {"D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0, "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "Bb3": 233.08, "C3": 130.81}
cache = {}
def P_(nm, dur=1.2):
    k = (nm, dur)
    if k not in cache: cache[k] = pluck(NOTES[nm], dur)
    return cache[k]
SECTIONS = [  # (from narration idx, mood)
    (0, "calm"), (14, "dark"), (23, "calm"), (34, "tense"), (46, "warm")]
def mood_at(i):
    m = "calm"
    for a, mm in SECTIONS:
        if i >= a: m = mm
    return m
PATTERNS = {"calm": (["D4", "A3", "F3", "A3", "E4", "A3", "F3", "A3", "C4", "G3", "E3", "G3", "D4", "A3", "F3", "A3"], 0.32, 0.22, "D3"),
            "dark": (["D3", "F3", "A3", "F3", "D3", "Bb3", "F3", "Bb3"], 0.6, 0.18, "D3"),
            "tense": (["D4", "D4", "A3", "D4", "F4", "E4", "D4", "A3"], 0.2, 0.2, "D3"),
            "warm": (["F4", "C4", "A3", "C4", "G4", "C4", "Bb3", "C4", "A4", "C4", "A3", "C4", "G4", "E4", "C4", "E4"], 0.36, 0.2, "F3")}
t, step = 0.0, 0
starts = []
tt = 0.0
for b in beats:
    starts.append((tt, b)); tt += b["frames"] / FPS
cur_i = 0
pos = 0.0
while pos < total:
    # find narration index at pos
    for st, b in starts:
        if st <= pos and b["kind"] == "n": cur_i = b["i"]
    pat, dt, g, drone = PATTERNS[mood_at(cur_i)]
    nm = pat[step % len(pat)]; a = P_(nm, 1.4) * g; s0 = int(pos * SR)
    music[s0:s0 + len(a)] += a[: max(0, N - s0)]
    if step % len(pat) == 0:
        dn = int(len(pat) * dt * SR); tdr = np.arange(dn) / SR
        dr = (np.sin(2 * np.pi * NOTES[drone] / 2 * tdr) * 0.5 + np.sin(2 * np.pi * NOTES[drone] * 0.75 * tdr) * 0.25) * 0.09
        dr *= np.minimum(1, np.minimum(tdr / 0.5, (dn / SR - tdr) / 0.5))
        music[s0:s0 + dn] += dr[: max(0, N - s0)].astype(np.float32)
        if mood_at(cur_i) == "dark":
            for k in range(0, len(pat), 2): put("heart", pos + k * dt, 0.25)
    pos += dt; step += 1
music = lowpass(music, 0.35)
# ducking: music down when voice present
envv = np.abs(voice); win = int(0.15 * SR)
def movavg(x, w):
    c = np.cumsum(np.concatenate([[0.0], x.astype(np.float64)])); y = (c[w:] - c[:-w]) / w
    pad = len(x) - len(y); return np.concatenate([np.full(pad // 2, y[0]), y, np.full(pad - pad // 2, y[-1])]).astype(np.float32)
sm = movavg(envv, win)
duck = np.where(sm > 0.02, 0.35, 1.0).astype(np.float32)
duck = movavg(duck, int(0.3 * SR))
mix = voice * 1.0 + sfx * 0.55 + music * 0.55 * duck
mix /= max(1e-6, np.abs(mix).max()) / 0.95
sf.write(mix_out, np.stack([mix, mix], 1), SR)
print("mix written", mix_out)
