import sys, librosa, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for p in sys.argv[1:]:
    y, sr = librosa.load(p, sr=16000)
    f0, v, _ = librosa.pyin(y, fmin=70, fmax=500, sr=sr); f = f0[v]
    semis = 12 * np.log2(f / np.median(f))
    txt = " ".join(s.text for s in m.transcribe(y.astype(np.float32), language="ru", beam_size=5)[0])
    print(f"{p}: F0 {np.median(f):.0f} Hz, интонация ±{np.std(semis):.1f} пт, {len(y)/sr:.1f} c | {txt.strip()}")
