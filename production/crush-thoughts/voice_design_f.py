# Design candidate voices for Mia (female) with Qwen3-TTS VoiceDesign. Usage: python3 voice_design_f.py <tag> seeds...
import sys, time, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
F = ("Gender: female. Age: about 24, a young woman. Voice: soft, warm, smooth and slightly breathy mezzo-soprano, gentle and pleasant, "
     "intimate and close to the microphone. Style: playful, teasing and flirty, a little amused, natural American accent, relaxed pace, "
     "with a smile in her voice. Clean studio microphone, no background noise.")
M = ("Gender: male. Age: about 32. Voice: deep, rich, warm baritone, low pitch, smooth. Style: charismatic American YouTube storyteller, "
     "confident and playful with dramatic pauses and punchy emphasis, cinematic trailer energy but natural. Clean studio microphone.")
V2 = ("Gender: female. Age: about 27. Voice: low, sultry, velvety alto, breathy and mysterious, slow and intimate, a knowing half-whisper close to the microphone, "
      "seductive but calm, with a slight smile. American accent. Clean studio microphone.")
G = ("Gender: female. Age: about 25. Voice: warm, velvety, low-pitched mezzo voice, not high, not squeaky; soft and smooth with a gentle breathy texture, "
     "sweet and pleasant, calm and confident. Style: playful, teasing and affectionate, a smile in her voice, natural American accent, relaxed unhurried pace, "
     "intimate, close to the microphone. Clean studio microphone, no background noise.")
TXT = {"g": "Wait... did you just think that? Okay. Think of a number. Any number. ...Seven? You're cute when you panic, you know that?","v": "Hi there. ...I heard everything. Every single thought.","f": "Wait... did you just think that? Okay. Think of a number. Any number. ...Seven? You're cute when you panic, you know that?",
       "m": "For the next twenty four hours, the girl you've had a crush on for two years can hear every single thought in your head. Every. Single. One."}
tag = sys.argv[1]
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
for seed in [int(x) for x in sys.argv[2:]]:
    t = time.time(); torch.manual_seed(seed)
    w, sr = m.generate_voice_design(text=TXT[tag], language="English", instruct={"f": F, "m": M, "v": V2, "g": G}[tag])
    a = np.asarray(w[0], dtype=np.float32); sf.write(f"tts_out/{tag}_{seed}.wav", a, sr)
    print(tag, seed, "gen", round(time.time() - t, 1), "dur", round(len(a) / sr, 1), flush=True)
