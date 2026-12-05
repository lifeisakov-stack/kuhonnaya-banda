# Two-host narration: Qwen3-TTS Base voice clone from the cast picks (voice/ref_<spk>.wav).
# Usage: python3 voice/tts_clone.py [ids...]   per-line "seed" in script.json to re-roll a take.
import json, os, sys, time, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
REF = {
 "nika": ("voice/ref_nika.wav", "Смотри. Я вложила всего миллион двести. И остановилась. А он вложил почти три с половиной миллиона. Угадай, у кого в шестьдесят денег больше?"),
 "max": ("voice/ref_max.wav", "Да ладно. Я же вложил в три раза больше. Это просто математика, у меня должно быть больше. Правда ведь?"),
}
only = set(sys.argv[1:])
lines = json.load(open("script.json"))
os.makedirs("public/audio", exist_ok=True)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompts = {k: m.create_voice_clone_prompt(ref_audio=a, ref_text=t) for k, (a, t) in REF.items()}
for ln in lines:
    out = f"public/audio/{ln['id']}.wav"
    if only and ln['id'] not in only: continue
    if not only and os.path.exists(out): continue
    t = time.time(); torch.manual_seed(int(ln.get('seed', 7)))
    w, sr = m.generate_voice_clone(text=ln['text'], language="Russian", voice_clone_prompt=prompts[ln['spk']])
    a = np.asarray(w[0], dtype=np.float32)
    # trim leading/trailing silence, normalise peak
    e = np.abs(a) > 0.01; idx = np.where(e)[0]
    if len(idx): a = a[max(0, idx[0] - int(0.05 * sr)): idx[-1] + int(0.12 * sr)]
    a = a / (np.abs(a).max() + 1e-9) * 0.89
    sf.write(out, a, sr)
    print(ln['id'], ln['spk'], round(time.time() - t, 1), round(len(a) / sr, 1), flush=True)
print("ALL DONE", flush=True)
