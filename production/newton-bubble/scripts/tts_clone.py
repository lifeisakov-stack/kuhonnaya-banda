# Narration for every line of script.json — Qwen3-TTS 1.7B Base, cloned from voice_ref/narrator_ref.wav
# (the ref itself was made with the 1.7B VoiceDesign model: "energetic velvety baritone narrator").
# Usage: python3 scripts/tts_clone.py [ids...]   env SEED=n for another take
import json, os, sys, time, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
REF_TEXT = ("Этот человек объяснил, почему падает яблоко и как движутся планеты. Самый умный человек своей эпохи. "
            "И в тысяча семьсот двадцатом году этот гений потерял на бирже целое состояние!")
SEED = int(os.environ.get("SEED", "7"))
only = set(sys.argv[1:])
lines = [l for l in json.load(open("script.json")) if l["text"].strip()]
os.makedirs("public/audio", exist_ok=True)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
P = m.create_voice_clone_prompt("voice_ref/narrator_ref.wav", REF_TEXT)
for ln in lines:
    out = f"public/audio/{ln['id']}.wav"
    if only and ln['id'] not in only: continue
    if not only and os.path.exists(out): continue
    t = time.time(); torch.manual_seed(SEED + int(ln.get('seed', 0)))
    w, sr = m.generate_voice_clone(text=ln['text'], language="Russian", voice_clone_prompt=P)
    sf.write(out, np.asarray(w[0], dtype=np.float32), sr)
    print(ln['id'], round(time.time() - t, 1), round(len(w[0]) / sr, 1), flush=True)
print("ALL DONE", flush=True)
