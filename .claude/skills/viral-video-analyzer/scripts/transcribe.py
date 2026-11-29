"""Transcribe WAV files (16k mono) with faster-whisper.
Usage: python3 -I transcribe.py <model> <out_dir> file1.wav [file2.wav ...]
Loads audio with numpy/wave to avoid the PyAV `metadata_errors` incompatibility.
Empty transcript (only header line) => video is music-only; analyse on-screen text from dense sheets.
"""
import os, sys, wave
import numpy as np
from faster_whisper import WhisperModel

model_name, out_dir, files = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out_dir, exist_ok=True)
m = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)
# shortest first so results arrive early
files.sort(key=lambda f: os.path.getsize(f))
for f in files:
    b = os.path.basename(f)[:-4]
    out = os.path.join(out_dir, b + ".txt")
    if os.path.exists(out):
        continue
    w = wave.open(f)
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    segs, info = m.transcribe(a, vad_filter=True, beam_size=1)
    with open(out + ".tmp", "w") as o:
        o.write(f"# lang={info.language} dur={info.duration:.0f}\n")
        for s in segs:
            o.write(f"[{int(s.start//60):02d}:{int(s.start%60):02d}] {s.text.strip()}\n")
            o.flush()
    os.rename(out + ".tmp", out)
    print("transcribed", b, flush=True)
