# mixes narration (at scene start + LEAD), music (0.13) and sfx (0.55) exactly like Video.tsx -> out/audio.wav
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import json, numpy as np, soundfile as sf, subprocess
SR = 48000
from common import T, FRAMES as frames, FPS, LEAD
def load(p):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
total = sum(frames) / FPS
out = np.zeros(int(total * SR) + SR)
acc = 0
for t, fr in zip(T, frames):
    if not os.path.exists(f"public/audio/{t['id']}.wav"): acc += fr; continue
    v = load(f"public/audio/{t['id']}.wav"); i = int((acc + LEAD) / FPS * SR)
    v = v[: len(out) - i]; out[i:i + len(v)] += v
    acc += fr
for p, g in (('public/music.wav', 0.13), ('public/sfx.wav', 0.55)):
    if not os.path.exists(p): continue  # ink-doc: voice only
    m = load(p)[: len(out)]; out[: len(m)] += m * g
out = out[: int(total * SR)]
out /= max(1.0, np.abs(out).max() / 0.98)
sf.write('out/audio.wav', out.astype(np.float32), SR)
print('audio', round(total, 2), 's')
