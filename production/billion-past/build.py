"""Timeline + audio mix for one language.
Usage: python3 build.py <en|ru> [voice_dir] [mix_out.wav]
Without voice_dir: estimated durations (for previewing visuals before narration exists).
Writes anim/src/timeline_<lang>.json; with voice also writes the mix (voice + soft synth music + SFX).
"""
import json, math, os, sys
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
lang = sys.argv[1]
vd = sys.argv[2] if len(sys.argv) > 2 else None
mix_out = sys.argv[3] if len(sys.argv) > 3 else None
FPS, SR = 30, 48000
L = json.load(open(os.path.join(here, "lines.json")))
voice = json.load(open(os.path.join(vd, "voice.json"))) if vd else None
EXTRA = {"chapter": 0.9, "intro": 0.6, "final": 1.2, "outro": 3.0, "impact": 0.8, "trex": 0.6, "gasp": 0.5, "cockpit_last": 0.6, "desert_pause": 0.6, "chain2": 0.4}

beats, cur, prev, t, starts = [], "", "", 0.0, []
for i, r in enumerate(L):
    dur = voice[i]["duration"] if voice else max(1.6, len(r[lang].split()) / 2.5)
    if "c" in r and r["c"] is not None:
        prev, cur = cur, r["c"]
    else:
        prev = cur
    total = dur + 0.35 + EXTRA.get(r["s"], 0)
    fr = math.ceil(total * FPS)
    lab = r.get("lab")
    beats.append({"s": r["s"], "frames": fr, "sp": math.ceil(dur * FPS), "text": r[lang], "lab": (lab[0] if lang == "en" else lab[1]) if lab else None,
                  "c": cur, "prev": prev if prev != cur else cur})
    starts.append(t); t += fr / FPS
json.dump({"beats": beats}, open(os.path.join(here, "anim", "src", f"timeline_{lang}.json"), "w"), ensure_ascii=False)
print(f"{len(beats)} beats, {t/60:.2f} min")
if not voice or not mix_out:
    sys.exit()

import soundfile as sf
from scipy.signal import lfilter
N = int((t + 0.5) * SR)
rng = np.random.default_rng(3)
def load(p):
    a, sr = sf.read(p, dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    if sr != SR:
        idx = np.arange(0, len(a), sr / SR); a = np.interp(idx, np.arange(len(a)), a).astype(np.float32)
    return a
vo = np.zeros(N, np.float32)
for i, st in enumerate(starts):
    a = load(voice[i]["wav"]); a = a / max(1e-6, np.abs(a).max()) * 0.85
    s0 = int((st + 0.12) * SR); vo[s0:s0 + len(a)] += a[: max(0, N - s0)]
sfx = np.zeros(N, np.float32)
def env(n, a=0.005, r=0.3):
    tt = np.arange(n) / SR; return (np.minimum(1, tt / a) * np.exp(-tt / r)).astype(np.float32)
def put(x, at, g=1.0):
    s0 = int(at * SR)
    if 0 <= s0 < N: sfx[s0:s0 + len(x)] += (x * g)[: N - s0]
n = int(1.6 * SR); tt = np.arange(n) / SR
noise = rng.standard_normal(n).astype(np.float32)
whoosh = lfilter([0.04], [1, -0.96], noise) * np.sin(np.pi * tt / 1.6) ** 2 * 6
n2 = int(0.16 * SR); t2 = np.arange(n2) / SR
beep = (np.sin(2 * np.pi * 1320 * t2) * 0.5 + np.sin(2 * np.pi * 1980 * t2) * 0.2) * env(n2, 0.003, 0.06)
n3 = int(1.2 * SR); t3 = np.arange(n3) / SR
boom = np.sin(2 * np.pi * np.cumsum(50 * np.exp(-t3 * 2) + 28) / SR) * env(n3, 0.004, 0.5) + lfilter([0.06], [1, -0.94], rng.standard_normal(n3)) * env(n3, 0.002, 0.25) * 3
shutter = lfilter([0.3], [1, -0.7], rng.standard_normal(int(0.08 * SR))) * env(int(0.08 * SR), 0.001, 0.02)
n4 = int(0.5 * SR); t4 = np.arange(n4) / SR
roar = lfilter([0.05], [1, -0.95], rng.standard_normal(int(1.5 * SR))) * np.sin(np.pi * np.arange(int(1.5 * SR)) / int(1.5 * SR)) * 4
ROBOT = {"room_beep": [0.45], "village_photo": [0.35], "snow_cold": [0.1, 0.18], "forest_meet": [0.12], "savanna_selfie": [0.35], "run": [0.0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48], "anomalo": [0.2], "final": [0.7]}
for i, (r, st) in enumerate(zip(L, starts)):
    d = beats[i]["frames"] / FPS; s = r["s"]
    if s in ("chapter", "cockpit_blur", "cockpit_last"): put(whoosh, st, 0.6)
    if s == "cockpit_lever": put(boom, st + d * 0.75, 0.5)
    for fr in ROBOT.get(s, []): put(beep, st + (fr * d if fr < 1 else fr / FPS), 0.35)
    if s in ("village_photo", "savanna_selfie"): put(shutter, st + d * 0.35, 0.8)
    if s == "trex": put(roar, st + 0.3, 0.5)
    if s == "impact": put(boom, st + d * 0.3, 1.0)
    if s == "volcano": put(boom, st + 0.2, 0.4)
# music: slow pad chords + soft arpeggio, mood per section
def chord_wave(freqs, dur, g):
    n = int(dur * SR); tt = np.arange(n) / SR
    w = sum(np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) for f in freqs) / len(freqs)
    a = np.minimum(1, np.minimum(tt / 1.2, (dur - tt) / 1.2))
    return (w * a * g).astype(np.float32)
def pluck(f, dur=1.5):
    n = int(dur * SR); tt = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.8) * np.minimum(1, tt / 0.004)).astype(np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
MOODS = {"wonder": [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], "dark": [[57, 60, 64], [53, 56, 60], [50, 53, 57], [52, 56, 59]],
         "warm": [[53, 57, 60], [48, 52, 55], [50, 53, 57], [55, 59, 62]]}
section = lambda s, i: "dark" if s in ("jungle", "trex", "trex_teeth", "sky_star", "asteroid", "impact", "run", "volcano", "volcano2", "gasp", "inside_quiet", "bare_wind") else ("warm" if i >= 77 else "wonder")
mus = np.zeros(N, np.float32)
pos, step = 0.0, 0
bar = 4.0
while pos < t:
    i = max(k for k, st in enumerate(starts) if st <= pos)
    mood = section(L[i]["s"], i)
    ch = MOODS[mood][step % 4]
    s0 = int(pos * SR); w = chord_wave([hz(m) for m in ch], bar + 1.2, 0.10)
    mus[s0:s0 + len(w)] += w[: max(0, N - s0)]
    for k in range(8):
        m = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] + 12 + (12 if k in (4, 5) else 0)
        p = pluck(hz(m)) * (0.06 if mood != "dark" else 0.035)
        q = int((pos + k * bar / 8) * SR); mus[q:q + len(p)] += p[: max(0, N - q)]
    pos += bar; step += 1
mus = lfilter([0.25], [1, -0.75], mus).astype(np.float32)
def movavg(x, w):
    c = np.cumsum(np.concatenate([[0.0], x.astype(np.float64)])); y = (c[w:] - c[:-w]) / w
    pad = len(x) - len(y); return np.concatenate([np.full(pad // 2, y[0]), y, np.full(pad - pad // 2, y[-1])]).astype(np.float32)
duck = movavg(np.where(movavg(np.abs(vo), int(0.15 * SR)) > 0.02, 0.45, 1.0).astype(np.float32), int(0.4 * SR))
mix = vo + sfx * 0.5 + mus * 0.9 * duck
mix /= max(1e-6, np.abs(mix).max()) / 0.93
sf.write(mix_out, np.stack([mix, mix], 1), SR)
print("mix", mix_out)
# chapters for YouTube description
names = {"en": ["The Time Machine"], "ru": ["Машина времени"]}
out = []
for i, (r, st) in enumerate(zip(L, starts)):
    if i == 0: out.append(f"0:00 {names[lang][0]}")
    elif r["s"] == "chapter" or r["s"] == "cockpit_last":
        out.append(f"{int(st//60)}:{int(st%60):02d} {(r['lab'][0] if lang=='en' else r['lab'][1]) if r['s']=='chapter' else ('1 Billion Years' if lang=='en' else '1 миллиард лет')}")
    elif r["s"] == "gallery":
        out.append(f"{int(st//60)}:{int(st%60):02d} {'What It Really Means' if lang=='en' else 'Что это значит'}")
open(os.path.join(here, f"chapters_{lang}.txt"), "w").write("\n".join(out) + "\n")
print("\n".join(out))
