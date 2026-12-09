# Narration-only track aligned to the video timeline -> out/ozvuchka.wav (then mp3 via ffmpeg)
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, soundfile as sf
from common import T, FRAMES, FPS, LEAD
SR = 24000
out = np.zeros(int(sum(FRAMES) / FPS * SR) + SR)
acc = 0
for t, fr in zip(T, FRAMES):
    p = f"public/audio/{t['id']}.wav"
    if os.path.exists(p):
        v, sr = sf.read(p); v = v if v.ndim == 1 else v.mean(1)
        i = int((acc + LEAD) / FPS * SR); out[i:i + len(v)] += v[: len(out) - i]
    acc += fr
sf.write('out/ozvuchka.wav', out.astype(np.float32), SR)
print('ok', round(len(out) / SR, 1))
