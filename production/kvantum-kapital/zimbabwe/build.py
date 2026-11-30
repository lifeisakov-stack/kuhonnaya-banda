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
    total = dur + (TAIL if last else GAP)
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
