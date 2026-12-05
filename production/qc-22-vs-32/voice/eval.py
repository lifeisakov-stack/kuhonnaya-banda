# Objective voice check (I can't listen): Whisper RU accuracy, median pitch, pitch range (expressiveness), speech rate.
import sys, glob, numpy as np, soundfile as sf, difflib, re
from faster_whisper import WhisperModel
import librosa
m = WhisperModel("small", device="cpu", compute_type="int8")
REF = {"nika": "Смотри. Я вложила всего миллион двести. И остановилась. А он вложил почти три с половиной миллиона. Угадай, у кого в шестьдесят денег больше?",
       "max": "Да ладно. Я же вложил в три раза больше. Это просто математика, у меня должно быть больше. Правда ведь?"}
norm = lambda x: re.sub(r'[^а-яё ]', '', x.lower().replace('ё', 'е'))
for f in sorted(sys.argv[1:]):
    y, sr = librosa.load(f, sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=70, fmax=400, sr=sr)
    f0 = f0[~np.isnan(f0)]
    segs, _ = m.transcribe(y, language="ru")
    txt = " ".join(s.text for s in segs)
    key = "nika" if "nika" in f else "max"
    acc = difflib.SequenceMatcher(None, norm(REF[key]), norm(txt)).ratio()
    print(f"{f.split('/')[-1]:14s} dur {len(y)/sr:5.1f}  F0 med {np.median(f0):5.0f}Hz  range(st) {12*np.log2(np.percentile(f0,95)/np.percentile(f0,5)):4.1f}  acc {acc:.2f} | {txt.strip()}")
