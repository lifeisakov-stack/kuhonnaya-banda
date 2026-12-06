# Word timings for captions: faster-whisper on public/audio/<id>.wav (script text as prompt, digits kept, asr_fix.json corrections).
# Output: src/words.json {id: [[word, start_s, end_s], ...]}  (times relative to the clip start)
import json, os, re, sys
from faster_whisper import WhisperModel
import numpy as np, soundfile as sf

def load16k(p):  # decode with soundfile (PyAV in some envs rejects faster-whisper's open() args)
    a, sr = sf.read(p, dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    n = int(len(a) * 16000 / sr)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
LANG = os.environ.get("LANG_ASR", "ru")
m = WhisperModel(os.environ.get("ASR", "small"), device="cpu", compute_type="int8")
script = json.load(open("script.json"))
FIX = json.load(open("asr_fix.json")) if os.path.exists("asr_fix.json") else {}
out = {}
for ln in script:
    p = f"public/audio/{ln['id']}.wav"
    if not os.path.exists(p): continue
    segs, _ = m.transcribe(load16k(p), language=LANG, word_timestamps=True, vad_filter=False,
                           initial_prompt=ln['text'])
    ws = []
    for sg in segs:
        for w in sg.words:
            t = w.word.strip().strip('«»"')
            if not t: continue
            if ws and (t.startswith('-') or not any(ch.isalnum() for ch in t)):  # "интернет -монетки", "тишина !"
                ws[-1][0] += t; ws[-1][2] = round(w.end, 3); continue
            ws.append([t, round(w.start, 3), round(w.end, 3)])
    for w in ws:  # ASR spelling fixes for names etc.: asr_fix.json {"Ласла": "Ласло"}
        core = w[0].strip('.,!?:;')
        if core in FIX: w[0] = w[0].replace(core, FIX[core])
    out[ln['id']] = ws
    print(ln['id'], " ".join(w[0] for w in ws), flush=True)
json.dump(out, open("src/words.json", "w"), ensure_ascii=False, indent=0)
