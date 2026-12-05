# Voice post-processing: loudness match for every line, "inside your head" reverb for thoughts (YOU, MIAT).
# Originals are kept in voices/raw/ so it can be re-run safely. Usage: python3 post_fx.py
import json, os, shutil, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
os.makedirs('voices/raw', exist_ok=True)
L = json.load(open('script.json'))
def ir(sr, t60=0.9, pre=0.02):
    n = int(sr * t60); rng = np.random.default_rng(3)
    x = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    x[: int(pre * sr)] = 0; x[0] = 0
    return x / np.abs(x).sum() * 6
for ln in L:
    p = f"public/audio/{ln['id']}.wav"; raw = f"voices/raw/{ln['id']}.wav"
    if not os.path.exists(p): continue
    if not os.path.exists(raw): shutil.copy(p, raw)
    a, sr = sf.read(raw, dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]
    if len(nz): a = a[max(0, nz[0] - int(0.03 * sr)): nz[-1] + int(0.12 * sr)]
    spk = ln['spk']
    if spk in ('YOU', 'MIAT'):
        wet = fftconvolve(a, ir(sr, 1.1 if spk == 'MIAT' else 0.7))[: len(a) + int(0.5 * sr)]
        dry = np.pad(a, (0, len(wet) - len(a)))
        sos = butter(2, [140, 7000] if spk == 'YOU' else [180, 9000], btype='band', fs=sr, output='sos')
        a = sosfilt(sos, dry * 0.85 + wet * (0.35 if spk == 'YOU' else 0.55))
    if ln.get('pre'): a = np.concatenate([np.zeros(int(ln['pre'] * sr), np.float32), a])
    # loudness match (RMS of voiced part), gentle peak limit
    v = a[np.abs(a) > 0.02]
    rms = np.sqrt(np.mean(v ** 2)) if len(v) else 0.1
    target = {'N': 0.11, 'MIA': 0.105, 'MIAT': 0.085, 'YOU': 0.09, 'V2': 0.1}[spk]
    a = a * (target / max(rms, 1e-4))
    a = np.tanh(a * 1.3) / np.tanh(1.3) if np.abs(a).max() > 0.9 else a
    sf.write(p, a.astype(np.float32), sr)
    print(ln['id'], spk, round(len(a) / sr, 2))
