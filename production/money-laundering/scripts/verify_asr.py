# ASR check: compares each narration wav with script text, prints word-match ratio
import json, sys, re, difflib, subprocess, os, numpy as np
LANG = os.environ.get("ASR_LANG", "en")  # ru for Russian narration
def load(p):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
from faster_whisper import WhisperModel
m = WhisperModel(os.environ.get("ASR_MODEL", "base.en" if LANG == "en" else "small"), device="cpu", compute_type="int8", cpu_threads=2)
norm = lambda s: re.sub(r"[^a-z0-9а-яё ]", " ", s.lower().replace("ё", "е")).split()
ids = set(sys.argv[1:])
for x in json.load(open('script.json')):
    if ids and x['id'] not in ids: continue
    if not os.path.exists(f"public/audio/{x['id']}.wav"): continue
    segs, _ = m.transcribe(load(f"public/audio/{x['id']}.wav"), beam_size=1, language=LANG)
    got = " ".join(s.text for s in segs)
    r = difflib.SequenceMatcher(None, norm(x['text']), norm(got)).ratio()
    print(x['id'], round(r, 2), "BAD" if r < 0.8 else "", "|", got.strip()[:120], flush=True)
