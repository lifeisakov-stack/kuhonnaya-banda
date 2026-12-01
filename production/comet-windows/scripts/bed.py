# Procedural music bed + SFX for 3D shorts, synced to src/timings.json. Output: public/bed.wav
# Events per line in script.json: "sfx": [["boom"|"crack"|"rip"|"thud"|"pop", fraction_of_line], ...]
import json, math, numpy as np, soundfile as sf
SR, FPS, GAP = 44100, 30, 0.1
T = json.load(open('src/timings.json')); S = {x['id']: x for x in json.load(open('script.json'))}
starts, acc = [], 0
for t in T:
    starts.append(acc / FPS); acc += math.ceil((t['dur'] + GAP + S[t['id']].get('extra', 0)) * FPS)
total = acc / FPS + 0.6
N = int(total * SR); out = np.zeros(N); rng = np.random.default_rng(3)
t = np.arange(N) / SR
def add(sig, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i < N: out[i:j] += sig[:j - i] * g
def env(n, a, d):
    x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
# music: 100 bpm, A minor pluck arpeggio + sub pulse + pad
bpm = 100; beat = 60 / bpm
notes = [57, 60, 64, 67, 64, 60, 62, 65]  # midi
f2 = lambda m: 440 * 2 ** ((m - 69) / 12)
k = 0; b = 0.0
while b < total - 0.5:
    n = int(0.45 * SR); x = np.arange(n) / SR
    m = notes[k % 8] + (12 if (k // 16) % 2 else 0)
    pl = (np.sin(2 * np.pi * f2(m) * x) + 0.4 * np.sin(4 * np.pi * f2(m) * x)) * env(n, 0.004, 0.16)
    add(pl, b, 0.12)
    if k % 2 == 0:
        kick = np.sin(2 * np.pi * (45 + 60 * np.exp(-x * 30)) * x) * env(n, 0.002, 0.12); add(kick, b, 0.35)
    b += beat / 2; k += 1
pad = 0.05 * (np.sin(2 * np.pi * 110 * t) + np.sin(2 * np.pi * 164.8 * t) * 0.7) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 8))
out += pad
# SFX
def noise(n): return rng.standard_normal(n)
def whoosh():
    n = int(0.32 * SR); x = np.arange(n) / SR; s = noise(n)
    s = np.convolve(s, np.ones(12) / 12, 'same'); e = np.sin(np.pi * x / x[-1]) ** 2; return s * e
def boom():
    n = int(1.2 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (38 + 80 * np.exp(-x * 9)) * x) * env(n, 0.003, 0.45) * 1.4 + np.convolve(noise(n), np.ones(40) / 40, 'same') * env(n, 0.002, 0.25) * 2
def crack():
    n = int(0.35 * SR); return noise(n) * env(n, 0.001, 0.05) * 1.2
def rip():
    n = int(0.45 * SR); x = np.arange(n) / SR; s = noise(n) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * x))); return s * env(n, 0.01, 0.2)
def thud():
    n = int(0.5 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * (60 + 40 * np.exp(-x * 20)) * x) * env(n, 0.002, 0.12) * 1.5
def pop():
    n = int(0.12 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * (900 - 3000 * x) * x) * env(n, 0.001, 0.03)
FX = dict(boom=boom, crack=crack, rip=rip, thud=thud, pop=pop)
for i, tt in enumerate(T):
    d = T[i]['dur'] + GAP
    if i: add(whoosh(), starts[i] - 0.12, 0.10)
    for name, frac in S[tt['id']].get('sfx', []):
        add(FX[name](), starts[i] + frac * d, 0.5)
out = out / max(1e-6, np.abs(out).max()) * 0.5
fade = int(0.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)
sf.write('public/bed.wav', np.stack([out, out], 1).astype(np.float32), SR)
print('bed', round(total, 1), 's')
