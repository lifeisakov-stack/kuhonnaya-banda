# Russian narrator: VoiceDesign makes one reference take, Base clones it for every line (same timbre). Usage: python3 tts_ru.py [ids...]
import json, os, sys, time, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
REF = "voice_ref.wav"
REF_TEXT = "Две тысячи десятый год. Один программист отдал за пиццу целое состояние. И даже не догадывался об этом!"
INSTRUCT = ("Gender: male. Age: about 30. Voice: rich warm baritone, native Russian speaker without accent. "
            "Style: charismatic, energetic YouTube storyteller telling an intriguing money story; confident, "
            "dynamic intonation, punchy emphasis, a hint of a smile. Clean studio microphone.")
only = set(sys.argv[1:])
lines = json.load(open("script.json"))
os.makedirs("public/audio", exist_ok=True)
if not os.path.exists(REF):
    t = time.time()
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    torch.manual_seed(3)
    w, sr = m.generate_voice_design(text=REF_TEXT, language="Russian", instruct=INSTRUCT)
    sf.write(REF, np.asarray(w[0], dtype=np.float32), sr)
    print("ref", round(time.time() - t, 1), round(len(w[0]) / sr, 1), flush=True)
    del m
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
p = m.create_voice_clone_prompt(ref_audio=REF, ref_text=REF_TEXT)
for ln in lines:
    out = f"public/audio/{ln['id']}.wav"
    if only and ln['id'] not in only: continue
    if not only and os.path.exists(out): continue
    t = time.time(); torch.manual_seed(int(ln.get('seed', 7)))
    w, sr = m.generate_voice_clone(text=ln['text'], language="Russian", voice_clone_prompt=p)
    sf.write(out, np.asarray(w[0], dtype=np.float32), sr)
    print(ln['id'], round(time.time() - t, 1), round(len(w[0]) / sr, 1), flush=True)
print("ALL DONE", flush=True)
