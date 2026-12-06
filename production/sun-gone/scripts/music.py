# Procedural background score + SFX, synced to src/timings.json. Output: public/music.wav, public/sfx.wav
import json, numpy as np, soundfile as sf

import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import T, starts, META, FPS, LEAD, TOTAL_FRAMES as acc
SR = 44100
TOTAL = acc / FPS + 0.5
N = int(TOTAL * SR)
rng = np.random.default_rng(7)

def env(n, a=0.005, d=0.3, s=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * (s + (1 - s) * np.exp(-t / max(d, 1e-4)))
    rel = int(r * SR)
    if rel and n > rel: e[-rel:] *= np.linspace(1, 0, rel)
    return e

def tone(freq, dur, kind='sine', **kw):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == 'ep':  # electric piano-ish
        w = np.sin(2*np.pi*freq*t) + 0.35*np.sin(2*np.pi*2*freq*t)*np.exp(-t*3) + 0.12*np.sin(2*np.pi*3*freq*t)*np.exp(-t*6)
    elif kind == 'pluck':
        w = np.sin(2*np.pi*freq*t) + 0.5*np.sin(2*np.pi*4*freq*t)*np.exp(-t*20)
    elif kind == 'bass':
        w = np.sin(2*np.pi*freq*t) + 0.25*np.sin(2*np.pi*2*freq*t)
    elif kind == 'pad':
        w = sum(np.sin(2*np.pi*freq*(1+dt)*t) for dt in (-0.004, 0, 0.004)) / 3
    else:
        w = np.sin(2*np.pi*freq*t)
    return w * env(n, **kw)

def add(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i+len(x)] += x * gain

def midi(m): return 440 * 2 ** ((m - 69) / 12)

BPM = 112
beat = 60 / BPM
bar = 4 * beat
# C major I-vi-IV-V  /  tense: Am - F - Dm - E
PROG = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
TENSE = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
# love: Fmaj7 - Em7 - Dm7 - Cmaj7 (soft, no drums)
LOVE = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]

def section_of(t):
    for sid, (st, du) in starts.items():
        if st <= t < st + du: return sid
    return T[-1]['id']

# moods come from script.json: "mood": "calm" | "tense" | "quiet" (no drums) | "love" (soft maj7, no drums) ; default = upbeat
love = {k for k, v in META.items() if v.get('mood') == 'love'}
calm = {k for k, v in META.items() if v.get('mood') == 'calm'} | love
tense = {k for k, v in META.items() if v.get('mood') == 'tense'}
nodrums = calm | {k for k, v in META.items() if v.get('mood') == 'quiet'}

music = np.zeros(N)
nbars = int(TOTAL / bar) + 1
for b in range(nbars):
    t0 = b * bar
    sid = section_of(t0 + 0.01)
    chords = TENSE if sid in tense else LOVE if sid in love else PROG
    ch = chords[b % 4]
    soft = sid in calm
    # pad chord
    for m in ch:
        add(music, tone(midi(m), bar + 0.3, 'pad', a=0.4, d=9, s=0.6, r=0.4), t0, 0.05 if soft else 0.04)
    # EP stabs on off-beats
    if not soft:
        for k in (0.5, 1.5, 2.5, 3.5):
            for m in ch:
                add(music, tone(midi(m + 12), 0.35, 'ep', d=0.18, r=0.05), t0 + k * beat, 0.035)
    # bass
    root = ch[0] - 24
    for k in ((0, 1, 2, 3) if not soft else (0, 2)):
        add(music, tone(midi(root + (7 if k == 3 and not soft else 0)), beat * 0.9, 'bass', d=0.5, s=0.3, r=0.06), t0 + k * beat, 0.16 if not soft else 0.1)
    # marimba arpeggio 8ths
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
    for k, m in enumerate(arp):
        if soft and k % 2: continue
        add(music, tone(midi(m + 12), 0.4, 'pluck', d=0.12, r=0.05), t0 + k * beat / 2, 0.05)
    # drums
    if sid not in nodrums:
        for k in range(4):
            tt = t0 + k * beat
            n = int(0.25 * SR); t = np.arange(n) / SR
            if k in (0, 2):  # kick
                f = 110 * np.exp(-t * 25) + 45
                add(music, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14), tt, 0.32)
            else:  # clap
                cl = rng.standard_normal(n) * np.exp(-t * 28)
                add(music, np.convolve(cl, np.ones(6) / 6, 'same'), tt, 0.09)
            for h in (0, 0.5):  # shaker
                m = int(0.06 * SR)
                hh = rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 70)
                hh = hh - np.convolve(hh, np.ones(3) / 3, 'same')
                add(music, hh, tt + h * beat, 0.05)

    # epic layer: taiko hits + low brass stab in tense sections
    if sid in tense:
        for k, g in ((0, 0.5), (1.5, 0.3), (2, 0.45), (3, 0.3), (3.5, 0.35)):
            n = int(0.6 * SR); t = np.arange(n) / SR
            fq = 70 * np.exp(-t * 9) + 48
            tk = np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.exp(-t * 6) + rng.standard_normal(n) * np.exp(-t * 40) * 0.3
            add(music, tk, t0 + k * beat, g * 0.5)
        n = int(beat * 1.8 * SR); t = np.arange(n) / SR
        for m in (ch[0] - 12, ch[0] - 5):
            saw = sum(np.sin(2 * np.pi * midi(m) * h * t) / h for h in range(1, 9))
            add(music, saw * np.minimum(1, t / 0.03) * np.exp(-t * 2.2), t0, 0.03)

# simple reverb
ir_n = int(1.6 * SR)
ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 3.2)
ir /= np.sqrt((ir ** 2).sum())
from numpy.fft import rfft, irfft
L = 1 << int(np.ceil(np.log2(N + ir_n)))
wet = irfft(rfft(music, L) * rfft(ir, L), L)[:N]
music = music + 0.25 * wet
# fade in/out
fi = int(1.0 * SR); fo = int(3.0 * SR)
music[:fi] *= np.linspace(0, 1, fi); music[-fo:] *= np.linspace(1, 0, fo)
music /= np.max(np.abs(music)) + 1e-9
music *= 0.9
sf.write('public/music.wav', np.stack([music, music], 1).astype(np.float32), SR)

# ---------------- SFX
sfx = np.zeros(N)
def whoosh(dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    # sweeping lowpass via moving average of varying width
    out = np.zeros(n); k = np.linspace(40, 4, n).astype(int)
    cs = np.cumsum(np.concatenate([[0], x]))
    for i in range(n):
        a = max(0, i - k[i]); out[i] = (cs[i + 1] - cs[a]) / (i + 1 - a)
    return out * np.sin(np.pi * t / dur) ** 2
W = whoosh()
cuts = json.load(open('src/cuts.json'))
def boom(dur=1.4):
    n = int(dur * SR); t = np.arange(n) / SR
    fq = 60 * np.exp(-t * 4) + 32
    return np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.exp(-t * 3.2) + rng.standard_normal(n) * np.exp(-t * 25) * 0.35
def swell(dur=0.45):  # reverse whoosh into a zoom
    n = int(dur * SR); x = rng.standard_normal(n)
    for _ in range(3): x = np.convolve(x, np.ones(9) / 9, 'same')
    return x * np.linspace(0, 1, n) ** 2.5
def swish(dur=0.18):
    n = int(dur * SR); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(4) / 4, 'same')
    return x * np.sin(np.linspace(0, np.pi, n)) ** 2
BOOM, SWELL, SWISH = boom(), swell(), swish()
for t in T[1:]:
    sid = t['id']; st, du = starts[sid]
    tr = cuts.get(sid, {}).get('trans', 'whip')
    if tr == 'whip': add(sfx, W, st - 0.25, 0.55)
    elif tr == 'zoom': add(sfx, SWELL, st - 0.42, 0.7)
    elif tr == 'flash':
        add(sfx, SWELL, st - 0.42, 0.5); add(sfx, BOOM, st, 0.9)
for sid, c in cuts.items():
    st, du = starts[sid]
    for k in c['cuts']: add(sfx, SWISH, st + k * du - 0.06, 0.35)
    for k in c['shakes']: add(sfx, BOOM, st + k * du, 0.7)

def knock():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 180 * t) + 0.5 * rng.standard_normal(n) * np.exp(-t * 80)) * np.exp(-t * 40)
def scratch():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.5 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + rng.standard_normal(n) * 0.3
    return x * env(n, a=0.01, d=1, s=1, r=0.1)
def rise(dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(200 + 600 * t / dur) / SR) * (t / dur) ** 2 * 0.5
def wind(dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same')
    return x * np.sin(np.pi * t / dur) * 4
def heart(beats=4):  # lub-dub heartbeat
    n = int(beats * 0.75 * SR); out = np.zeros(n)
    for b in range(beats):
        for dt, g in ((0, 1.0), (0.22, 0.7)):
            m = int(0.18 * SR); t = np.arange(m) / SR
            th = np.sin(2 * np.pi * (55 * np.exp(-t * 12) + 38) * t) * np.exp(-t * 22) * g
            i = int((b * 0.75 + dt) * SR); out[i:i + m] += th[: n - i]
    return out
def ding():  # elevator bell
    n = int(1.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 2637 * t) + 0.25 * np.sin(2 * np.pi * 3950 * t)) * np.exp(-t * 2.5) * 0.5
def sting():  # dramatic hit: sub drop + noise burst + dissonant stab
    n = int(1.8 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(80 * np.exp(-t * 3) + 30) / SR) * np.exp(-t * 2.5)
    stab = sum(np.sin(2 * np.pi * midi(m) * t) for m in (45, 51, 57)) * np.exp(-t * 3) * 0.25
    return sub + stab + rng.standard_normal(n) * np.exp(-t * 30) * 0.4
def record():  # record scratch
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 900 * (1 - t / 0.5) ** 2 + 120
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + rng.standard_normal(n) * 0.4) * np.exp(-t * 4)
def chime(m):
    return tone(midi(m), 0.8, 'pluck', d=0.4, r=0.1)
def heli(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.convolve(rng.standard_normal(n), np.ones(20) / 20, 'same') * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * t)))
    return x * env(n, a=0.6, d=99, s=1, r=0.8) * 3

# per-scene effects from script.json: "sfx": [["knock", 0.0], ["chime", 0.62], ...]  (time = fraction of the scene)
for sid, meta in META.items():
    if sid not in starts: continue
    st, du = starts[sid]
    for name, at in meta.get('sfx', []):
        t0 = st + at * du
        if name == 'knock':
            for dt in (0.13, 0.38, 0.58, 0.83): add(sfx, knock(), t0 + dt, 0.8)
        elif name == 'scratch': add(sfx, scratch(), t0, 0.6)
        elif name == 'rise': add(sfx, rise(), t0, 0.4)
        elif name == 'wind': add(sfx, wind(), t0, 0.6)
        elif name == 'chime':
            for k, m in enumerate([72, 76, 79, 84]): add(sfx, chime(m), t0 + k * 0.08, 0.25)
        elif name == 'heart': add(sfx, heart(), t0, 1.0)
        elif name == 'ding': add(sfx, ding(), t0, 0.5)
        elif name == 'sting': add(sfx, sting(), t0, 0.9)
        elif name == 'record': add(sfx, record(), t0, 0.7)
        elif name == 'heli': add(sfx, heli(du * (1 - at)), t0, 0.35)

sfx /= np.max(np.abs(sfx)) + 1e-9
sfx *= 0.8
sf.write('public/sfx.wav', np.stack([sfx, sfx], 1).astype(np.float32), SR)
print('music+sfx', round(TOTAL, 1), 's')
