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
    v = load(f"public/audio/{t['id']}.wav"); i = int((acc + LEAD) / FPS * SR)
    v = v[: len(out) - i]; out[i:i + len(v)] += v
    acc += fr
# music ducks under the voice (sidechain): louder in pauses, quieter under speech
hop = SR // 100
e = np.sqrt(np.convolve(out ** 2, np.ones(hop) / hop, 'same'))[::hop]
on = (e > 0.02).astype(float)
on = np.convolve(on, np.ones(25) / 25, 'same')  # smooth 250 ms
duck = np.interp(np.arange(len(out)), np.arange(len(on)) * hop, np.clip(on, 0, 1))
m = load('public/music.wav')[: len(out)]
out[: len(m)] += m * (0.24 - 0.12 * duck[: len(m)])
m = load('public/sfx.wav')[: len(out)]; out[: len(m)] += m * 0.55
out = out[: int(total * SR)]
out /= max(1.0, np.abs(out).max() / 0.98)
sf.write('out/audio.wav', out.astype(np.float32), SR)
print('audio', round(total, 2), 's')
