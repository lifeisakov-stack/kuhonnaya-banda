#!/usr/bin/env python3
"""Mix the 3D short's soundtrack with ffmpeg (same timing as Short.tsx), instead of `remotion render --codec=wav`,
which renders every 3D frame just to collect audio (hours on CPU).  ->  out/chunks/audio.wav"""
import json, math, subprocess, sys
FPS, GAP = 30, 0.1
t = json.load(open('src/timings.json'))
try:
    extra = {x['id']: x.get('extra', 0) for x in json.load(open('script.json'))}
except FileNotFoundError:
    pass
acc, ins, flt = 0, [], []
for l in t:
    frames = math.ceil((l['dur'] + GAP + extra.get(l['id'], 0)) * FPS)
    if l.get('audio'):
        k = len(ins) // 2
        ins += ['-i', f"public/audio/fast/{l['id']}.wav"]
        ms = round(acc / FPS * 1000)
        flt.append(f'[{k}:a]aresample=48000,adelay={ms}|{ms}[a{k}]')
    acc += frames
total = (acc + 12) / FPS
n = len(ins) // 2
ins += ['-i', 'public/bed.wav']
flt.append(f'[{n}:a]aresample=48000[a{n}]')
mix = ''.join(f'[a{i}]' for i in range(n + 1)) + f'amix=inputs={n + 1}:normalize=0:duration=longest,atrim=0:{total:.3f}[out]'
out = sys.argv[1] if len(sys.argv) > 1 else 'out/chunks/audio.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ';'.join(flt + [mix]), '-map', '[out]', '-ac', '2', out], check=True)
print(f'audio {total:.2f}s -> {out}')
