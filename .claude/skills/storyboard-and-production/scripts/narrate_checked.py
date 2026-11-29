"""Narrate a script line by line with Qwen3-TTS 1.7B and self-check every line with Whisper.

Usage: python3 narrate_checked.py <script.md> <out_dir> [speaker=aiden] [max_tries=4]

- Reads the script table (`| 0:00 | narration | screen | counter |`).
- Each line -> <out_dir>/lines/NNN.wav (24 kHz). Resumable: lines that already passed are skipped.
- Check after every take: Whisper `small` transcript vs text (WER <= 0.12), speech rate 2.0-3.6 words/s,
  no internal silence > 0.9 s, no clipping. A failed take is regenerated (new sampling seed), the best take is kept.
- Writes <out_dir>/lines.json (text, screen, counter, duration, wer, tries) and report.txt.
Install: see qwen_tts_narrate.py header + `pip install faster-whisper librosa`.
Speed on 4 CPU cores: ~5x slower than real time for the 1.7B model.
"""
import json, os, re, sys, time
import numpy as np, soundfile as sf, librosa, torch

script, out = sys.argv[1], sys.argv[2]
speaker = sys.argv[3] if len(sys.argv) > 3 else "aiden"
max_tries = int(sys.argv[4]) if len(sys.argv) > 4 else 4
MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
BASE = ("Energetic, punchy YouTube documentary narrator. Confident and intriguing, brisk pace, "
        "dramatic emphasis on key words, like telling a gripping true story to a friend.")
# Words the TTS mispronounces -> phonetic spelling (only for synthesis; check uses the original text)
SAY = {"Gansbaai": "Gans-bye", "Jorgensen": "Yorgensen", "Farallones": "Farallons"}
# Optional per-line direction: lines whose text starts with these get a different instruct
STYLE = {
    "But that's not the scariest part": "Low, slow, ominous whisper-like delivery, dramatic pause feel.",
    "That beach in South Africa is quiet now": "Calm, warm, reflective narrator, slower, ending softly.",
    "Okay. Stop for a second": "Playful, direct, talking straight to the viewer, energetic.",
}

rows = []
for line in open(script, encoding="utf-8"):
    if not re.match(r"^\|\s*\d+:\d\d\s*\|", line):
        continue
    c = [x.strip() for x in line.strip().strip("|").split("|")]
    text = re.sub(r"[*_`]", "", c[1]).strip()
    if text:
        rows.append({"tc": c[0], "text": text, "screen": c[2] if len(c) > 2 else "", "counter": c[3] if len(c) > 3 else ""})
print(f"{len(rows)} lines, {sum(len(r['text'].split()) for r in rows)} words", flush=True)

from num2words import num2words
UK = {"metres": "meters", "metre": "meter", "tonnes": "tons", "tonne": "ton", "neighbour": "neighbor", "favourite": "favorite",
      "behaviour": "behavior", "neighbourhood": "neighborhood", "mum": "mom", "okay": "ok"}
def norm(s):
    s = s.lower().replace("%", " percent").replace("-", " ").replace("—", " ")
    s = re.sub(r"\b(19|20)(\d\d)\b", lambda m: num2words(int(m.group(0)), to="year"), s)
    s = re.sub(r"\d+(\.\d+)?", lambda m: num2words(float(m.group(0)) if "." in m.group(0) else int(m.group(0))), s)
    s = re.sub(r"[^a-z0-9 ]", " ", s.replace("-", " "))
    return [UK.get(w, w) for w in s.split()]

def wer(r, h):
    r, h = norm(r), norm(h)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        p = d[:]; d[0] = i
        for j in range(1, len(h) + 1):
            d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (r[i - 1] != h[j - 1]))
    return d[-1] / max(len(r), 1)

def longest_gap(y, sr):
    iv = librosa.effects.split(y, top_db=38)
    if len(iv) < 2:
        return 0.0
    return max((iv[k + 1][0] - iv[k][1]) / sr for k in range(len(iv) - 1))

def trim(y, sr):
    iv = librosa.effects.split(y, top_db=40)
    if len(iv) == 0:
        return y
    a, b = max(iv[0][0] - int(.04 * sr), 0), min(iv[-1][1] + int(.12 * sr), len(y))
    return y[a:b]

torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
tts = Qwen3TTSModel.from_pretrained(MODEL, dtype=torch.float32, device_map="cpu")
asr = WhisperModel("small", device="cpu", compute_type="int8")
os.makedirs(os.path.join(out, "lines"), exist_ok=True)
jp = os.path.join(out, "lines.json")
done = {r["text"]: r for r in json.load(open(jp))} if os.path.exists(jp) else {}
rep = open(os.path.join(out, "report.txt"), "a")
t0 = time.time()
for i, r in enumerate(rows):
    p = os.path.join(out, "lines", f"{i:03d}.wav")
    if r["text"] in done and done[r["text"]].get("ok") and os.path.exists(p):
        rows[i] = done[r["text"]]; rows[i]["wav"] = p; continue
    say = r["text"]
    for k, v in SAY.items():
        say = say.replace(k, v)
    ins = next((v for k, v in STYLE.items() if r["text"].startswith(k)), BASE)
    best = None
    for t in range(max_tries):
        torch.manual_seed(1000 * i + t)
        w, sr = tts.generate_custom_voice(text=say, speaker=speaker, language="English", instruct=ins)
        y = trim(np.asarray(w[0], dtype=np.float32), sr)
        y16 = librosa.resample(y, orig_sr=sr, target_sr=16000)
        segs, _ = asr.transcribe(y16, language="en", beam_size=5)
        hyp = " ".join(s.text for s in segs).strip()
        e = wer(r["text"], hyp)
        dur = len(y) / sr
        wps = len(r["text"].split()) / dur
        gap = longest_gap(y, sr)
        peak = float(np.abs(y).max())
        problems = []
        if e > 0.12: problems.append(f"wer {e:.2f}")
        if not 2.0 <= wps <= 3.6: problems.append(f"rate {wps:.2f}w/s")
        if gap > 0.9: problems.append(f"gap {gap:.2f}s")
        if peak >= 0.999: problems.append("clip")
        score = e + max(0, gap - 0.9) + (0 if 2.0 <= wps <= 3.6 else 0.5)
        msg = f"[{i+1}/{len(rows)}] try {t+1}: {dur:.1f}s wer {e:.2f} {wps:.2f}w/s gap {gap:.2f} {'OK' if not problems else 'FAIL ' + ','.join(problems)}"
        print(msg, flush=True); rep.write(msg + "\n"); rep.flush()
        if best is None or score < best[0]:
            best = (score, y, sr, e, dur, problems, hyp)
        if not problems:
            break
    _, y, sr, e, dur, problems, hyp = best
    y = y / max(np.abs(y).max(), 1e-6) * 0.89
    sf.write(p, y, sr)
    r.update(wav=p, duration=round(dur, 3), wer=round(e, 3), tries=t + 1, ok=not problems, heard=hyp)
    if problems:
        rep.write(f"   !! kept best take with problems {problems}: heard '{hyp}'\n")
    json.dump(rows[: i + 1] + [x for x in rows[i + 1:] if x["text"] in done], open(jp, "w"), ensure_ascii=False, indent=1)
    print(f"   elapsed {int(time.time()-t0)}s", flush=True)
json.dump(rows, open(jp, "w"), ensure_ascii=False, indent=1)
bad = [k for k, r in enumerate(rows) if not r.get("ok")]
print("done. total speech", round(sum(r["duration"] for r in rows), 1), "s; lines with problems:", bad, flush=True)
