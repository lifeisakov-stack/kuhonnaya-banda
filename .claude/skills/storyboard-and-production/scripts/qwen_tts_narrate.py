"""Narrate a script locally with Qwen3-TTS (open weights, CPU, no API key, no credits).

Usage: python3 qwen_tts_narrate.py <script.md> <out_dir> [speaker=ryan] [model=Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice]

Reads the script table (`| ТАЙМКОД | ДИКТОР | ЭКРАН | СЧЁТЧИК |`), synthesizes each ДИКТОР cell to
<out_dir>/lines/NNN.wav and writes <out_dir>/lines.json with text, screen, counter and duration per line.
Speed on 4 CPU cores: ~4x slower than real time (10 min of speech ~ 40-45 min). Run in background.
Resumable: existing line files are skipped.

Install (tested Nov 2026, Python 3.13):
  pip install --index-url https://download.pytorch.org/whl/cpu torch torchaudio
  pip install "transformers==4.57.3" "accelerate==1.12.0" einops librosa onnxruntime soundfile
  # the `sox` python wheel fails to build -> copy its pure-python package manually:
  pip download --no-deps --no-binary :all: sox && tar xzf sox-*.tar.gz && cp -r sox-*/sox $(python3 -c "import site;print(site.getsitepackages()[0])")
  pip install --no-deps qwen-tts
Speakers (CustomVoice): aiden, dylan, eric, ono_anna, ryan, serena, sohee, uncle_fu, vivian.
"""
import json, os, re, sys, time

script, out = sys.argv[1], sys.argv[2]
speaker = sys.argv[3] if len(sys.argv) > 3 else "ryan"
model_id = sys.argv[4] if len(sys.argv) > 4 else "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"
INSTRUCT = "Warm, calm documentary storyteller, slightly ironic, unhurried pace."

rows = []
for line in open(script, encoding="utf-8"):
    if not re.match(r"^\|\s*\d+:\d\d\s*\|", line):
        continue
    cells = [c.strip() for c in line.strip().strip("|").split("|")]
    tc, voice, screen = cells[0], cells[1], cells[2] if len(cells) > 2 else ""
    counter = cells[3] if len(cells) > 3 else ""
    voice = re.sub(r"\*Заставка:\*\s*", "", voice)
    voice = re.sub(r"[*_`]", "", voice).strip()
    if voice:
        rows.append({"tc": tc, "text": voice, "screen": screen, "counter": counter})
print(f"{len(rows)} lines, {sum(len(r['text'].split()) for r in rows)} words")

import torch, soundfile as sf
torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel
m = Qwen3TTSModel.from_pretrained(model_id, dtype=torch.float32, device_map="cpu")
os.makedirs(os.path.join(out, "lines"), exist_ok=True)
t0 = time.time()
for i, r in enumerate(rows):
    p = os.path.join(out, "lines", f"{i:03d}.wav")
    if not os.path.exists(p):
        wavs, sr = m.generate_custom_voice(text=r["text"], speaker=speaker, language="English", instruct=INSTRUCT)
        sf.write(p + ".tmp.wav", wavs[0], sr); os.rename(p + ".tmp.wav", p)
    info = sf.info(p)
    r["wav"], r["duration"] = p, round(info.frames / info.samplerate, 2)
    print(f"[{i+1}/{len(rows)}] {r['duration']:.1f}s  elapsed {int(time.time()-t0)}s", flush=True)
json.dump(rows, open(os.path.join(out, "lines.json"), "w"), ensure_ascii=False, indent=1)
print("done")
