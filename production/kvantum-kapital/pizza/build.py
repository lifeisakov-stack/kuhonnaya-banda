"""Build timeline + audio mix for the Remotion Short.

Usage: python3 -I build.py <voice_dir> <anim_dir>
Reads <voice_dir>/voice.json (from tts.py) + lines.json (subtitles), writes:
  <anim_dir>/src/timeline.json  — per line: who, sub, frames, audioFrames, mouth[] (lip-sync from RMS)
  <anim_dir>/public/mix.wav     — dialogue with gaps, 48 kHz
  <anim_dir>/public/pop.wav, ding.wav, whoosh.wav — synthesized SFX (placed by Remotion)
"""
import json, math, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, lfilter

vdir, adir = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
FPS, SR = 30, 48000
GAP, TAIL = 0.12, 1.8
SPEED = float(os.environ.get("SPEED", "1.2"))
SKIP = set(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lines.json"), encoding="utf-8")).get("skip", []))

voice = json.load(open(os.path.join(vdir, "voice.json"), encoding="utf-8"))
subs = json.load(open(os.path.join(here, "lines.json"), encoding="utf-8"))["lines"]

def load(p):
    if SPEED != 1.0:
        tmp = tempfile.mktemp(suffix=".wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", f"atempo={SPEED}", tmp], check=True)
        p = tmp
    a, sr = sf.read(p, dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    if sr != SR: a = resample_poly(a, SR, sr).astype(np.float32)
    # trim leading/trailing silence
    idx = np.where(np.abs(a) > 0.01)[0]
    if len(idx): a = a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
    return a

out_lines, chunks = [], []
keep = [i for i in range(len(voice["lines"])) if i not in SKIP]
for i, l in enumerate(voice["lines"]):
    if i in SKIP: continue
    a = load(l["wav"])
    a = a / (np.max(np.abs(a)) + 1e-6) * 0.85
    dur = len(a) / SR
    last = i == keep[-1]
    total = dur + (TAIL if last else GAP) + float(subs[i].get("pause", 0))
    frames = math.ceil(total * FPS)
    af = math.ceil(dur * FPS)
    # lip-sync: RMS per video frame, normalized
    hop = SR // FPS
    rms = np.array([np.sqrt(np.mean(a[k * hop:(k + 1) * hop] ** 2)) if k * hop < len(a) else 0 for k in range(frames)])
    ref = np.percentile(rms[:af], 90) + 1e-6
    mouth = np.clip((rms / ref - 0.12) * 1.15, 0, 1)
    mouth = np.convolve(mouth, [0.25, 0.5, 0.25], mode="same")
    out_lines.append({"i": i, "who": l["who"], "sub": subs[i].get("sub", subs[i]["text"]), "frames": frames, "audioFrames": af, "mouth": [round(float(x), 2) for x in mouth]})
    seg = np.zeros(int(frames / FPS * SR), dtype=np.float32)
    seg[:len(a)] = a
    chunks.append(seg)

mix = np.concatenate(chunks)
os.makedirs(os.path.join(adir, "public"), exist_ok=True)
sf.write(os.path.join(adir, "public", "mix.wav"), mix, SR)
json.dump({"fps": FPS, "lines": out_lines}, open(os.path.join(adir, "src", "timeline.json"), "w"), ensure_ascii=False)

# ---- SFX ----
t = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / r)
tp = t(0.12); pop = np.sin(2 * np.pi * (900 - 2500 * tp) * tp) * env(len(tp), 0.002, 0.035)
td = t(0.6); ding = (np.sin(2 * np.pi * 1318 * td) + 0.5 * np.sin(2 * np.pi * 2637 * td)) * env(len(td), 0.003, 0.18) * 0.6
n = np.random.default_rng(1).standard_normal(int(0.28 * SR))
wh = lfilter([0.05], [1, -0.95], n) * np.sin(np.linspace(0, np.pi, len(n))) ** 2
for name, x in [("pop", pop), ("ding", ding), ("whoosh", wh)]:
    sf.write(os.path.join(adir, "public", f"{name}.wav"), (x / (np.max(np.abs(x)) + 1e-9) * 0.8).astype(np.float32), SR)
print(f"lines={len(out_lines)} frames={sum(l['frames'] for l in out_lines)} dur={len(mix)/SR:.1f}s")

# ---- extra SFX for Shorts with effects: cash, boom, coin, riser ----
rng = np.random.default_rng(3)
def save(name, x, peak=0.8):
    sf.write(os.path.join(adir, "public", f"{name}.wav"), (x / (np.max(np.abs(x)) + 1e-9) * peak).astype(np.float32), SR)
tb = t(0.9); boom = np.sin(2 * np.pi * (110 * np.exp(-tb * 4) + 38) * tb) * np.exp(-tb * 4.5)
boom += lfilter([0.08], [1, -0.9], rng.standard_normal(len(tb))) * np.exp(-tb * 18) * 0.6
save("boom", boom, 0.95)
tc = t(0.7); cash = np.zeros(len(tc))
for k, fr in enumerate([2093, 2637, 3136]):
    st = int(k * 0.05 * SR); seg = tc[: len(tc) - st]
    cash[st:] += np.sin(2 * np.pi * fr * seg) * np.exp(-seg * 7)
cash[: int(0.04 * SR)] += lfilter([0.3], [1, -0.5], rng.standard_normal(int(0.04 * SR))) * 0.8
save("cash", cash)
tco = t(0.35); coin = (np.sin(2 * np.pi * 1975 * tco) + 0.6 * np.sin(2 * np.pi * 2960 * tco)) * np.exp(-tco * 10)
coin[int(0.07 * SR):] += (np.sin(2 * np.pi * 2637 * tco[: len(tco) - int(0.07 * SR)]) * np.exp(-tco[: len(tco) - int(0.07 * SR)] * 9))
save("coin", coin, 0.6)
tr = t(3.0); sweep = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tr / 3) ** 2) / SR)
noise = lfilter([0.05], [1, -0.95], rng.standard_normal(len(tr)))
riser = (sweep * 0.5 + noise * 2) * (tr / 3) ** 2
save("riser", riser, 0.7)

# ---- music bed: 100 BPM minor groove, ducked under the voice ----
BPM = 100; beat = 60 / BPM; n = len(mix); tm = np.arange(n) / SR
mus = np.zeros(n, dtype=np.float64)
def add(at, x):
    i = int(at * SR)
    if i >= n: return
    seg = x[: n - i]; mus[i:i + len(seg)] += seg
kick_t = t(0.35); kick = np.sin(2 * np.pi * (55 + 90 * np.exp(-kick_t * 30)) * kick_t) * np.exp(-kick_t * 9)
hat_t = t(0.05); hat = lfilter([1, -1], [1], rng.standard_normal(len(hat_t))) * np.exp(-hat_t * 90) * 0.12
clap_t = t(0.2); clap = lfilter([0.2], [1, -0.6], rng.standard_normal(len(clap_t))) * np.exp(-clap_t * 25) * 0.5
roots = [55.0, 43.65, 65.41, 49.0]  # A1 F1 C2 G1  (Am F C G)
chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]
bar = beat * 4; nb = int(len(mix) / SR / beat) + 2
for k in range(nb):
    at = k * beat
    if k % 4 in (0, 2) or (k % 8 == 7): add(at, kick * 0.9)
    if k % 4 in (1, 3): add(at, clap)
    add(at, hat); add(at + beat / 2, hat * 0.7)
    ci = (k // 4) % 4
    bt = t(beat * 0.9); add(at, np.sin(2 * np.pi * roots[ci] * bt) * np.exp(-bt * 2.5) * 0.55 + np.sin(2 * np.pi * roots[ci] * 2 * bt) * np.exp(-bt * 4) * 0.15)
    if k % 2 == 0:
        pt = t(beat * 1.8)
        add(at, sum(np.sin(2 * np.pi * fr * pt) * np.exp(-pt * 1.6) for fr in chords[ci]) * 0.09)
# sidechain-style ducking under dialogue
envv = np.abs(mix); win = int(0.15 * SR)
envv = np.convolve(envv, np.ones(win) / win, mode="same"); envv = envv / (envv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(envv * 4, 0, 1)
fade = np.minimum(1, tm / 0.5) * np.minimum(1, (tm[-1] - tm) / 1.5)
mus = mus / (np.max(np.abs(mus)) + 1e-9) * 0.22 * duck * fade
sf.write(os.path.join(adir, "public", "music.wav"), mus.astype(np.float32), SR)
print("sfx+music ok")
