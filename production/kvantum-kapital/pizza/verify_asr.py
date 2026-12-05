"""Whisper check: each voice/L##.wav vs lines.json text. Usage: python3 -I verify_asr.py <voice_dir>"""
import json, os, re, sys, difflib
from faster_whisper import WhisperModel
import soundfile as sf, numpy as np
from scipy.signal import resample_poly
def load(p):
    a, sr = sf.read(p, dtype='float32')
    a = a.mean(1) if a.ndim > 1 else a
    return resample_poly(a, 16000, sr).astype(np.float32)
here = os.path.dirname(os.path.abspath(__file__)); vd = sys.argv[1]
lines = json.load(open(os.path.join(here, "lines.json"), encoding="utf-8"))["lines"]
m = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^а-яёa-z0-9 ]", "", s.lower().replace("ё", "е"))
for i, l in enumerate(lines):
    segs, _ = m.transcribe(load(os.path.join(vd, f"L{i:02d}.wav")), language="ru", beam_size=5)
    got = " ".join(s.text for s in segs).strip()
    r = difflib.SequenceMatcher(None, norm(l["text"]), norm(got)).ratio()
    print(f"{i:02d} {r:.2f} {'BAD' if r < 0.8 else 'ok '} | {got}", flush=True)
