# Tighten narration like the reference shorts: cut pauses > 0.15 s, speed up, then word timestamps for captions.
# Usage: python3 scripts/fast_audio.py [tempo=1.22]  -> public/audio/fast/*.wav, src/timings.json, src/words.json
import json, os, sys, re, subprocess, wave, numpy as np
TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.22
os.makedirs('public/audio/fast', exist_ok=True)
S = json.load(open('script.json'))
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4)
timings, words = [], {}
for x in S:
    src, dst = f"public/audio/{x['id']}.wav", f"public/audio/fast/{x['id']}.wav"
    if not os.path.exists(src):
        timings.append({"id": x['id'], "dur": round(len(x['text'].split()) / 3.6, 3), "audio": False}); continue
    af = ("silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
          "silenceremove=stop_periods=-1:stop_duration=0.15:stop_threshold=-42dB,"
          f"atempo={TEMPO},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100")
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-af', af, '-ac', '1', dst], check=True)
    with wave.open(dst) as w: dur = w.getnframes() / w.getframerate()
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', dst, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), beam_size=1, word_timestamps=True)
    ws = [(w.word.strip(), round(w.start, 3), round(w.end, 3)) for s in segs for w in s.words]
    tok = x['text'].split()
    if len(tok) == len(ws):  # use script spelling when counts align
        ws = [(t, a, b) for t, (_, a, b) in zip(tok, ws)]
    words[x['id']] = ws
    timings.append({"id": x['id'], "dur": round(dur, 3), "audio": True})
    print(x['id'], round(dur, 2), f"{len(tok) / dur * 60:.0f} wpm", flush=True)
json.dump(timings, open('src/timings.json', 'w'), indent=1)
json.dump(words, open('src/words.json', 'w'))
print('total', round(sum(t['dur'] for t in timings), 1), 's')
