# 1) VoiceDesign: образцы голосов героев -> golosa/<who>_<seed>.wav
# 2) Clone (Base): реплики серии -> <out>/<id>.wav   (python3 golosa.py lines.json audio)
import os, sys, json, time, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(os.cpu_count() or 4)
VOICES = {
 "alina": ("Молодая девушка двадцати трёх лет, блогер. Звонкий, живой, эмоциональный голос, говорит быстро и с улыбкой, немного капризно.",
           "Всем привет, с вами Алина! Сегодня у нас настоящее приключение, и я уже немножко боюсь."),
 "amani": ("Молодой мужчина двадцати пяти лет. Низкий, спокойный, уверенный и тёплый голос, говорит медленно и коротко, с лёгким акцентом.",
           "Саванна не любит шума. Иди за мной и смотри под ноги. Здесь каждый след что-то значит."),
 "kito":  ("Маленький мальчик восьми лет. Высокий, звонкий детский голос, очень весёлый, озорной, говорит взахлёб и смеётся.",
           "Смотри, смотри! Я самый быстрый в деревне! Спорим, ты меня не догонишь?"),
}
SEED = int(os.environ.get("SEED", "11"))
if len(sys.argv) == 1:
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
    for who, (ins, txt) in VOICES.items():
        p = f"golosa/{who}.wav"
        if os.path.exists(p): continue
        torch.manual_seed(SEED)
        w, sr = m.generate_voice_design(text=txt, language="Russian", instruct=ins)
        sf.write(p, np.asarray(w[0], dtype=np.float32), sr); print("voice", who, flush=True)
    print("DESIGN DONE", flush=True)
else:
    lines = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
    pr = {w: m.create_voice_clone_prompt(ref_audio=f"golosa/{w}.wav", ref_text=VOICES[w][1]) for w in VOICES}
    for name, who, text in lines:
        p = f"{out}/{name}.wav"
        if os.path.exists(p): continue
        t0 = time.time(); torch.manual_seed(SEED)
        w, sr = m.generate_voice_clone(text=text, language="Russian", voice_clone_prompt=pr[who])
        sf.write(p, np.asarray(w[0], dtype=np.float32), sr); print(name, who, f"{time.time()-t0:.0f}s", flush=True)
    print("CLONE DONE", flush=True)
