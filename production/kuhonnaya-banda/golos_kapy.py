# Создаёт голос Капы (кофемашина, новая героиня) через Qwen3-TTS VoiceDesign
# и сохраняет образец golosa_obrazcy/kapa.wav — дальше Капа клонируется с него, как остальные.
import os, sys, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

KAPA_VOICE = ("Молодая девушка лет двадцати пяти. Мягкий, тёплый, бархатный и очень приятный голос, "
              "нежный и обаятельный. Говорит спокойно, с лёгкой игривой улыбкой, чуть кокетливо.")
KAPA_TEXT = "Привет, мальчики. Я — Капа. Я делаю самый вкусный капучино на свете. Мне только нужно немного молока."
out = sys.argv[1] if len(sys.argv) > 1 else "golosa_obrazcy"
torch.set_num_threads(os.cpu_count() or 4)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
for seed in (11, 23, 37):
    torch.manual_seed(seed)
    wavs, sr = m.generate_voice_design(text=KAPA_TEXT, language="Russian", instruct=KAPA_VOICE)
    sf.write(f"{out}/kapa_{seed}.wav", np.asarray(wavs[0], dtype=np.float32), sr)
    print("kapa", seed, flush=True)
print("DONE")
