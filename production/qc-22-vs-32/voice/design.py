# Voice casting: Qwen3-TTS VoiceDesign, several seeds per host. Usage: python3 voice/design.py
import time, torch, soundfile as sf, numpy as np, os
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
os.makedirs("voice/cast", exist_ok=True)
CAST = {
 "nika": ("Gender: female. Age: 25, young woman. Voice: warm, bright, pleasant and smooth, slightly husky alto with a smile in it. "
          "Style: confident, playful and charming Russian YouTube host, lively intonation, a little teasing, intimate and engaging. Native Russian speaker, clean studio microphone.",
          "Смотри. Я вложила всего миллион двести. И остановилась. А он вложил почти три с половиной миллиона. Угадай, у кого в шестьдесят денег больше?"),
 "max": ("Gender: male. Age: 30, young man. Voice: deep, velvety, warm baritone, pleasant and calm, rich low pitch. "
         "Style: charismatic, confident Russian YouTube host, relaxed and friendly, slightly ironic, dynamic emphasis. Native Russian speaker, clean studio microphone.",
         "Да ладно. Я же вложил в три раза больше. Это просто математика, у меня должно быть больше. Правда ведь?"),
}
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
for seed in (3, 11, 27):
    for name, (ins, text) in CAST.items():
        t = time.time(); torch.manual_seed(seed)
        w, sr = m.generate_voice_design(text=text, language="Russian", instruct=ins)
        a = np.asarray(w[0], dtype=np.float32); sf.write(f"voice/cast/{name}_{seed}.wav", a, sr)
        print(name, seed, round(time.time()-t, 1), round(len(a)/sr, 1), flush=True)
print("ALL DONE")
