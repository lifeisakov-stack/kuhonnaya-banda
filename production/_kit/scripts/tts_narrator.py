# Один диктор на весь ролик: 1) VoiceDesign создаёт эталон голоса по описанию (tts_out/ref.wav),
# 2) Base-модель клонирует эталон на каждую реплику script.json -> public/audio/<id>.wav.
# Usage: LANG_TTS=Russian python3 scripts/tts_narrator.py [ids...]
# Env: VOICE (описание голоса), REF_TEXT (фраза эталона), SEED.
import json, os, sys, time, gc, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
LANG = os.environ.get("LANG_TTS", "Russian")
VOICE = os.environ.get("VOICE", "Gender: male. Age: about 40. Voice: calm, warm, slightly low baritone. Style: confident documentary "
        "narrator explaining economics, measured medium pace, clear diction, light intrigue, no excitement. Clean studio microphone.")
REF_TEXT = os.environ.get("REF_TEXT", "Деньги всегда оставляют след. Даже когда кажется, что их никто не видит, кто-то уже считает.")
SEED = int(os.environ.get("SEED", "3"))
only = set(sys.argv[1:])
lines = json.load(open("script.json"))
os.makedirs("public/audio", exist_ok=True); os.makedirs("tts_out", exist_ok=True)
ref = "tts_out/ref.wav"
if not os.path.exists(ref):
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    torch.manual_seed(SEED)
    w, sr = m.generate_voice_design(text=REF_TEXT, language=LANG, instruct=VOICE)
    sf.write(ref, np.asarray(w[0], dtype=np.float32), sr); print("ref done", flush=True)
    del m; gc.collect()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompt = m.create_voice_clone_prompt(ref_audio=ref, ref_text=REF_TEXT)
for ln in lines:
    out = f"public/audio/{ln['id']}.wav"
    if only and ln['id'] not in only: continue
    if not only and os.path.exists(out): continue
    t = time.time(); torch.manual_seed(int(ln.get('seed', 7)))
    w, sr = m.generate_voice_clone(text=ln['text'], language=LANG, voice_clone_prompt=prompt)
    a = np.asarray(w[0], dtype=np.float32)
    sf.write(out, a, sr); print(ln['id'], round(time.time() - t, 1), round(len(a) / sr, 1), flush=True)
print("ALL DONE", flush=True)
