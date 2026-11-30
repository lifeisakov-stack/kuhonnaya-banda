# mixes narration (at scene start + LEAD), music (0.13) and sfx (0.55) exactly like Video.tsx -> out/audio.wav
import json, numpy as np, soundfile as sf, subprocess
SR, FPS, LEAD = 48000, 30, 4
EXTRA = {'s02': 0.3, 's13': 0.5, 's22': 0.4, 's30': 0.2, 's38': 0.3, 's46': 0.5, 's47': 2.5}
T = json.load(open('src/timings.json'))
def load(p):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
frames = [int(np.ceil((t['dur'] + 0.35 + EXTRA.get(t['id'], 0)) * FPS)) + LEAD for t in T]
total = sum(frames) / FPS
out = np.zeros(int(total * SR) + SR)
acc = 0
for t, fr in zip(T, frames):
    v = load(f"public/audio/{t['id']}.wav"); i = int((acc + LEAD) / FPS * SR)
    v = v[: len(out) - i]; out[i:i + len(v)] += v
    acc += fr
for p, g in (('public/music.wav', 0.13), ('public/sfx.wav', 0.55)):
    m = load(p)[: len(out)]; out[: len(m)] += m * g
out = out[: int(total * SR)]
out /= max(1.0, np.abs(out).max() / 0.98)
sf.write('out/audio.wav', out.astype(np.float32), SR)
print('audio', round(total, 2), 's')
