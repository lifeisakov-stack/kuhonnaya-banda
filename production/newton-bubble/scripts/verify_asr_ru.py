# RU ASR check: Whisper small vs script text (numbers ignored), plus speech-rate sanity. BAD if ratio<0.8 or rate odd.
import json, sys, re, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
NUM = re.compile(r"^(один|одна|одн|два|две|три|четыр|пят|шест|сем|восем|девят|десят|двадцат|тридцат|сорок|сто|двест|трист|тысяч|миллион|перв|втор|трет|четв|девятнадцат|одиннадцат|семнадцат)")
def norm(s, script):
    w = re.sub(r"[^а-яёa-z0-9 ]", " ", s.lower().replace('ё', 'е')).split()
    return [x for x in w if not re.search(r"\d", x) and not (NUM.match(x))]
ids = set(sys.argv[1:])
for x in json.load(open('script.json')):
    if not x['text'] or (ids and x['id'] not in ids): continue
    a, sr = sf.read(f"public/audio/{x['id']}.wav"); a = a if a.ndim == 1 else a.mean(1)
    a16 = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = m.transcribe(a16, language="ru", beam_size=3)
    got = " ".join(s.text for s in segs)
    r = difflib.SequenceMatcher(None, norm(x['text'], 1), norm(got, 0)).ratio()
    rate = len(x['text']) / (len(a) / sr)
    bad = r < 0.8 or rate < 9 or rate > 22
    print(x['id'], round(r, 2), round(rate, 1), "BAD" if bad else "", "|", got.strip()[:110], flush=True)
