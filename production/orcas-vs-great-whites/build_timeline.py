"""Build Remotion timeline + final audio mix from checked narration lines.
Usage: python3 build_timeline.py   (run from production/orcas-vs-great-whites)
- word timestamps (Whisper small) per line -> timeline.json for scene sync
- voice track placed at line starts, music ducked under voice (sidechaincompress), loudnorm -14 LUFS -> remotion/public/mix.wav
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

FPS = 30; SR = 48000
lines = json.load(open("audio/lines.json"))
GAP = 0.28
EXTRA = {2: 0.5, 4: 0.6, 5: 0.25, 14: 0.4, 23: 0.5, 35: 0.5, 40: 0.4, 41: 0.6, 47: 0.6, 48: 0.9, 52: 0.7, 53: 0.6}
LEAD = 0.35  # silence before first line
TAIL = {54: 3.0}
CHAPTERS = [5, 15, 24]
BOOM_WORDS = {2: ["disappeared"], 23: ["terror"], 52: ["lease"], 35: ["fin", "less"], 34: ["alone"], 1: ["gone"], 8: ["hits"], 28: ["grab", "tear"], 26: ["port", "starboard"], 31: ["flip"], 51: ["truth"]}
START_BOOMS = [18]  # impact right at scene start (+34 frames)

asr = WhisperModel("small", device="cpu", compute_type="int8")
tl = []; t = LEAD; voice = np.zeros(int(SR * 900), dtype=np.float32)
for i, r in enumerate(lines):
    y, sr = sf.read(r["wav"], dtype="float32")
    y = librosa.resample(y, orig_sr=sr, target_sr=SR)
    segs, _ = asr.transcribe(librosa.resample(y, orig_sr=SR, target_sr=16000), language="en", word_timestamps=True, beam_size=5)
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    start = t if i else 0.0
    a = int((t) * SR); voice[a:a + len(y)] += y
    end = t + len(y) / SR + GAP + EXTRA.get(i, 0) + TAIL.get(i, 0)
    sf_ = round(start * FPS); ef = round(end * FPS)
    # words relative to scene start
    off = t - start
    tl.append({"i": i, "start": sf_, "dur": ef - sf_, "words": [{"w": w["w"], "s": round(w["s"] + off, 3), "e": round(w["e"] + off, 3)} for w in words]})
    t = end
    print(i, round(len(y) / SR, 2), len(words), flush=True)
total = tl[-1]["start"] + tl[-1]["dur"]
voice = voice[: int(total / FPS * SR)]
os.makedirs("mix", exist_ok=True)
sf.write("mix/voice.wav", voice, SR)

booms, whooshes = [], []
for l in tl:
    whooshes.append(l["start"])
    if l["i"] in CHAPTERS: booms.append(l["start"])
    for wd in BOOM_WORDS.get(l["i"], []):
        for w in l["words"]:
            if w["w"].lower().strip(".,!?'\"").startswith(wd):
                booms.append(l["start"] + round(w["s"] * FPS)); break
    if l["i"] in START_BOOMS: booms.append(l["start"] + 34)
mt = {"fps": FPS, "total": total, "lines": [{"i": l["i"], "start": l["start"], "dur": l["dur"]} for l in tl],
      "sections": {"calm": [53, 54], "drop": [48]}, "booms": booms, "whooshes": whooshes}
json.dump(mt, open("mix/music_tl.json", "w"))
subprocess.run([sys.executable, "../../.claude/skills/storyboard-and-production/scripts/make_music.py", "mix/music_tl.json", "mix/music.wav", "100"], check=True)
# duck music under voice, then loudness-normalize the mix
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "mix/voice.wav", "-i", "mix/music.wav", "-filter_complex",
    "[0:a]aformat=channel_layouts=stereo,asplit=2[v1][v2];[1:a][v1]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[duck];"
    "[v2]highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,equalizer=f=3500:t=q:w=1:g=2[vv];"
    "[vv][duck]amix=inputs=2:normalize=0:weights=1 0.55,loudnorm=I=-14:TP=-1.5:LRA=11[out]",
    "-map", "[out]", "-ar", "48000", "remotion/public/mix.wav"], check=True)
json.dump({"fps": FPS, "total": total, "music": "mix.wav", "lines": tl}, open("remotion/src/data/timeline.json", "w"), ensure_ascii=False)
print("total", round(total / FPS, 1), "s; booms", len(booms))
