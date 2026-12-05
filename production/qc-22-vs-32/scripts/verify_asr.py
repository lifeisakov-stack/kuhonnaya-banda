# ASR check: compares each narration wav with script text, prints word-match ratio
import json, sys, re, difflib, subprocess, numpy as np
def load(p):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=2)
norm = lambda s: re.sub(r"[^a-z0-9 ]", " ", s.lower()).split()
ids = set(sys.argv[1:])
for x in json.load(open('script.json')):
    if ids and x['id'] not in ids: continue
    segs, _ = m.transcribe(load(f"public/audio/{x['id']}.wav"), beam_size=1)
    got = " ".join(s.text for s in segs)
    r = difflib.SequenceMatcher(None, norm(x['text']), norm(got)).ratio()
    print(x['id'], round(r, 2), "BAD" if r < 0.8 else "", "|", got.strip()[:120], flush=True)
