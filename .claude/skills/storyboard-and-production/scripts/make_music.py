"""Synthesize an original (copyright-free) dark documentary music bed + SFX, timed to a timeline.

Usage: python3 make_music.py <timeline.json> <out.wav> [bpm=100]
timeline.json: {"fps":30,"total":frames,"lines":[{"i","start","dur"}...], "sections":{"calm":[i..],"drop":[i..]},
                "booms":[frame,...], "whooshes":[frame,...]}
Output: stereo 48 kHz WAV, music at ~-20 dBFS RMS (duck it under voice at mix time with sidechaincompress).
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

tl = json.load(open(sys.argv[1])); out = sys.argv[2]
bpm = float(sys.argv[3]) if len(sys.argv) > 3 else 100.0
SR = 48000; fps = tl["fps"]; N = int(tl["total"] / fps * SR) + SR * 2
rng = np.random.default_rng(7)
beat = 60 / bpm; bar = beat * 4

def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def midi(n): return 440 * 2 ** ((n - 69) / 12)

# intensity curve per sample (0..1) from sections
inten = np.full(N, 0.85)
def frames_of(idx):
    L = {l["i"]: l for l in tl["lines"]}
    return [(L[i]["start"], L[i]["start"] + L[i]["dur"]) for i in idx if i in L]
for a, b in frames_of(tl.get("sections", {}).get("calm", [])):
    inten[int(a / fps * SR):int(b / fps * SR)] = 0.35
for a, b in frames_of(tl.get("sections", {}).get("drop", [])):
    inten[int(a / fps * SR):int(b / fps * SR)] = 0.12
inten[: int(SR * 3)] = np.minimum(inten[: int(SR * 3)], 0.6)
k = int(SR * 1.5); cs = np.concatenate([[0], np.cumsum(inten)]); idx = np.clip(np.arange(N) + k // 2, 0, N); idx0 = np.clip(np.arange(N) - k // 2, 0, N)
inten = (cs[idx] - cs[idx0]) / np.maximum(idx - idx0, 1)

t = np.arange(N) / SR
# chord progression (i - VI - III - VII in A minor), 2 bars each
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
pad = np.zeros(N); bass = np.zeros(N)
seg = bar * 2
for s0 in np.arange(0, N / SR, seg):
    ch = prog[int(s0 / seg) % 4]
    a, b = int(s0 * SR), min(int((s0 + seg) * SR), N)
    tt = t[a:b] - s0
    env = np.minimum(1, tt / 0.8) * np.minimum(1, (seg - tt) / 0.6)
    for n in ch:
        for det in (-0.12, 0.0, 0.11):
            fq = midi(n + det)
            ph = rng.uniform(0, 1)
            pad[a:b] += env * (2 * ((tt * fq + ph) % 1) - 1) * 0.06
    # bass pulse on 8th notes
    fq = midi(ch[0] - 24)
    for e in np.arange(0, seg, beat / 2):
        ea, eb = a + int(e * SR), min(a + int((e + beat / 2) * SR), N)
        te = t[ea:eb] - (s0 + e)
        bass[ea:eb] += np.sin(2 * np.pi * fq * te) * np.exp(-te * 7) * 0.5
pad = lp(pad, 900)
pad = pad * (0.6 + 0.4 * np.sin(2 * np.pi * t / (bar * 4)))  # slow swell

# drums
drum = np.zeros(N)
kick_t = np.arange(0, 0.35, 1 / SR)
kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-kick_t * 30)) * kick_t) * np.exp(-kick_t * 9)
hat_t = np.arange(0, 0.05, 1 / SR)
hat = hp(rng.standard_normal(len(hat_t)), 7000) * np.exp(-hat_t * 90) * 0.25
snare_t = np.arange(0, 0.25, 1 / SR)
snare = bp(rng.standard_normal(len(snare_t)), 1200, 5000) * np.exp(-snare_t * 18) * 0.35
for b0 in np.arange(0, N / SR - 1, beat):
    i0 = int(b0 * SR); n = int(round(b0 / beat)) % 4
    if n in (0, 2): drum[i0:i0 + len(kick)] += kick[: N - i0] * 0.8
    if n in (1, 3): drum[i0:i0 + len(snare)] += snare[: N - i0] * 0.6
    for h in (0, 0.5):
        j = i0 + int(h * beat * SR); drum[j:j + len(hat)] += hat[: max(0, N - j)]

# low drone (always, carries the calm/drop parts)
drone = lp(np.sin(2 * np.pi * midi(33) * t) * 0.25 + lp(rng.standard_normal(N), 200) * 0.05, 300)

drum_g = np.clip((inten - 0.3) / 0.55, 0, 1)
music = pad * (0.5 + 0.5 * inten) + bass * inten + drum * drum_g + drone * 0.8

# SFX
sfx = np.zeros(N)
def add(x, at):
    i = max(0, int(at * SR))
    if i < N: sfx[i:i + len(x)] += x[: N - i]
w_t = np.arange(0, 0.45, 1 / SR)
whoosh = bp(rng.standard_normal(len(w_t)), 500, 4500) * (w_t / w_t[-1]) ** 0.5
whoosh *= np.sin(np.pi * w_t / w_t[-1]) ** 2 * 0.18
for fr in tl.get("whooshes", []):
    add(whoosh, fr / fps - 0.2)
b_t = np.arange(0, 2.0, 1 / SR)
boom = (np.sin(2 * np.pi * (38 + 60 * np.exp(-b_t * 12)) * b_t) * np.exp(-b_t * 2.2) + lp(rng.standard_normal(len(b_t)), 400) * np.exp(-b_t * 5) * 0.4) * 0.6
for fr in tl.get("booms", []):
    add(boom, fr / fps)

def norm_rms(x, db):
    r = np.sqrt(np.mean(x[x != 0] ** 2)) + 1e-9
    return x * (10 ** (db / 20) / r)
music = norm_rms(music, -21)
fade = np.ones(N); fl = int(SR * 4); fade[-fl:] = np.linspace(1, 0, fl); fade[: int(SR * 0.5)] = np.linspace(0, 1, int(SR * 0.5))
music *= fade
L = music * 0.95 + np.roll(music, 300) * 0.05 + sfx
R = music * 0.95 + np.roll(music, -300) * 0.05 + sfx
st = np.stack([L, R], 1)
st /= max(1.0, np.abs(st).max() / 0.95)
sf.write(out, st.astype(np.float32), SR)
print("music", round(N / SR, 1), "s ->", out)
