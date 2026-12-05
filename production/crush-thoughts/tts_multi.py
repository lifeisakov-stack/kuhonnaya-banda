# Multi-voice narration for crush-thoughts. Usage: python3 tts_multi.py [ids...]
# N    = narrator: deep baritone, cloned (Qwen3-TTS Base) from a VoiceDesign reference  -> voices/narrator_ref.wav
# MIA  = Mia: soft warm female, cloned from a VoiceDesign reference                     -> voices/mia_ref.wav
# MIAT = Mia's thoughts: same clone, whisper/reverb added in post_fx.py
# YOU  = hero's inner voice: Qwen3-TTS CustomVoice "ryan" with a nervous instruct
# V2   = mystery woman: VoiceDesign take used as is                                    -> voices/v2_line.wav
import json, os, sys, time, gc, shutil, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
REF = json.load(open('voices/refs.json'))
only = set(sys.argv[1:])
lines = json.load(open('script.json'))
os.makedirs('public/audio', exist_ok=True)
todo = lambda ln: (ln['id'] in only) if only else not os.path.exists(f"public/audio/{ln['id']}.wav")

def save(ln, w, sr, t):
    sf.write(f"public/audio/{ln['id']}.wav", np.asarray(w, dtype=np.float32), sr)
    print(ln['id'], ln['spk'], round(time.time() - t, 1), round(len(w) / sr, 1), flush=True)

for ln in lines:
    if ln['spk'] == 'V2' and todo(ln):
        shutil.copy('voices/v2_line.wav', f"public/audio/{ln['id']}.wav"); print(ln['id'], 'V2 copied', flush=True)

clone = [ln for ln in lines if ln['spk'] in ('N', 'MIA', 'MIAT') and todo(ln)]
if clone:
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    prompts = {k: m.create_voice_clone_prompt(ref_audio=REF[k]['wav'], ref_text=REF[k]['text']) for k in ('N', 'MIA')}
    for ln in clone:
        t = time.time(); torch.manual_seed(int(ln.get('seed', 1)))
        spk = 'MIA' if ln['spk'] == 'MIAT' else ln['spk']
        w, sr = m.generate_voice_clone(text=ln['text'], language="English", voice_clone_prompt=prompts[spk])
        save(ln, w[0], sr, t)
    del m; gc.collect()

you = [ln for ln in lines if ln['spk'] == 'YOU' and todo(ln)]
if you:
    INS = ("A young man's nervous inner voice talking to himself: quick, a little panicky and breathless, half-whispered, "
           "comedic and relatable, rising tension on the exclamations.")
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.float32)
    for ln in you:
        t = time.time(); torch.manual_seed(int(ln.get('seed', 1)))
        w, sr = m.generate_custom_voice(text=ln['text'], language="English", speaker=ln.get('voice', 'ryan'), instruct=ln.get('ins', INS))
        save(ln, w[0], sr, t)
print("ALL DONE", flush=True)
