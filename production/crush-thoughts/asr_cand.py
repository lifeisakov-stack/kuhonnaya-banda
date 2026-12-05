import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
def load(p):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=2)
for p in sys.argv[1:]:
    segs, _ = m.transcribe(load(p), beam_size=1)
    print(p, "|", " ".join(s.text.strip() for s in segs), flush=True)
