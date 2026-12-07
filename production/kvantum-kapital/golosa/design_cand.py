"""Кандидаты голосов для героев: python3 design_cand.py -> cand/<who>_<k>.wav (VoiceDesign 1.7B)."""
import os, torch, soundfile as sf
torch.set_num_threads(4)
from qwen_tts import Qwen3TTSModel
REF = {
 "G": "Смотри, всё на самом деле просто. Деньги работают, пока люди им доверяют. Сейчас расскажу.",
 "Z": "Слушай, я вот что думаю. Может, просто купить побольше и подождать пару лет?",
}
DESC = {
 "G": ["Young Russian woman, 24 years old, warm, pleasant and smooth mid-range female voice, smiling while speaking, confident and a little playful, clear diction, like a charismatic blogger telling a secret to a friend.",
       "Russian young woman, soft velvety alto voice, calm, intimate and intriguing, slight smile, natural conversational rhythm, very pleasant to listen to.",
       "Young Russian female presenter, bright and friendly voice, lively but not childish, mature warm tone, engaging storytelling intonation."],
 "Z": ["Young Russian man, 23 years old, pleasant warm baritone, friendly and energetic, emotional and expressive, natural casual speech like talking to a close friend.",
       "Russian guy in his twenties, clear medium-low male voice, curious and lively, slightly surprised intonation, charming and natural.",
       "Young Russian man, smooth radio-like baritone, relaxed, charismatic and expressive, modern YouTube style."],
}
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", dtype=torch.float32, device_map="cpu")
os.makedirs("cand", exist_ok=True)
for who, ds in DESC.items():
    for k, d in enumerate(ds):
        p = f"cand/{who}_{k}.wav"
        if os.path.exists(p): continue
        torch.manual_seed(7 + k)
        w, sr = m.generate_voice_design(text=REF[who], instruct=d, language="Russian")
        sf.write(p, w[0], sr); print("ok", p, flush=True)
print("done")
