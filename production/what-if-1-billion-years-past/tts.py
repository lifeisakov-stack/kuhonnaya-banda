"""Narrate lines.json with local Qwen3-TTS VoiceDesign 1.7B (CPU, free).
Usage: python3 tts.py <en|ru> <out_dir>   -> out_dir/N###.wav + voice.json (resumable)
"""
import json, os, re, sys, time
import torch, soundfile as sf
torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel

lang, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(here, "lines.json")))
STYLE = os.environ.get("NARRATOR_STYLE", "Calm, warm, curious male documentary narrator in his 30s. Clear and intimate, gentle wonder, "
                       "unhurried pace with small pauses, slight suspense on key words. Like a storyteller speaking to one listener.")
LANG = {"en": "English", "ru": "Russian"}[lang]
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", dtype=torch.float32, device_map="cpu")
meta, t0 = [], time.time()
for i, r in enumerate(L):
    p = os.path.join(out, f"N{i:03d}.wav")
    text = re.sub(r"[{}]", "", r[lang]).replace("...", "…")
    if not os.path.exists(p):
        w, sr = m.generate_voice_design(text=text, instruct=STYLE, language=LANG)
        sf.write(p + ".tmp.wav", w[0], sr); os.rename(p + ".tmp.wav", p)
    meta.append({"i": i, "wav": p, "duration": round(sf.info(p).duration, 2)})
    print(f"[{i+1}/{len(L)}] {meta[-1]['duration']}s elapsed {int(time.time()-t0)}s", flush=True)
    json.dump(meta, open(os.path.join(out, "voice.json"), "w"), indent=1)
print("done")
