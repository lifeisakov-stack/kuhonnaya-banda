"""Two-voice dialogue TTS for Квантум Капитал Shorts (Qwen3-TTS, CPU, free).

Usage: python3 tts.py <lines.json> <out_dir>
1) VoiceDesign 1.7B creates one reference clip per character (from the voice description in lines.json).
2) Base model clones that reference for every line -> the voice stays identical across lines.
Output: <out_dir>/ref_<who>.wav, <out_dir>/L##.wav, <out_dir>/voice.json (durations). Resumable.
"""
import json, os, sys, time
import torch, soundfile as sf
torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
cfg = json.load(open(src, encoding="utf-8"))
BASE = os.environ.get("QWEN_BASE", "Qwen/Qwen3-TTS-12Hz-1.7B-Base")
REF_TEXT = {
    "F": "Смотри, всё на самом деле просто. Деньги работают, пока люди им доверяют.",
    "Z": "Слушай, я вот что думаю. Может, просто напечатать ещё денег и всем раздать?",
}

# постоянные голоса героев канала: ../golosa/ref_<who>.wav (в git) — копируем, чтобы голос не менялся между роликами
import shutil
for w in cfg["voices"]:
    g = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "golosa", f"ref_{w}.wav")
    if os.path.exists(g) and not os.path.exists(f"{out}/ref_{w}.wav"):
        shutil.copy(g, f"{out}/ref_{w}.wav")
        if os.path.exists(g[:-4] + ".txt"): shutil.copy(g[:-4] + ".txt", f"{out}/ref_{w}.txt")

need = [w for w in cfg["voices"] if not os.path.exists(f"{out}/ref_{w}.wav")]
if need:
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", dtype=torch.float32, device_map="cpu")
    for w in need:
        wav, sr = m.generate_voice_design(text=REF_TEXT[w], instruct=cfg["voices"][w], language="Russian")
        sf.write(f"{out}/ref_{w}.wav", wav[0], sr)
        print("ref", w, flush=True)
    del m

m = Qwen3TTSModel.from_pretrained(BASE, dtype=torch.float32, device_map="cpu")
def ref_text_of(w):
    t = f"{out}/ref_{w}.txt"
    return open(t, encoding="utf-8").read().strip() if os.path.exists(t) else REF_TEXT[w]
prompts = {w: m.create_voice_clone_prompt(ref_audio=f"{out}/ref_{w}.wav", ref_text=ref_text_of(w)) for w in cfg["voices"]}
t0 = time.time()
for i, l in enumerate(cfg["lines"]):
    p = f"{out}/L{i:02d}.wav"
    if not os.path.exists(p):
        wav, sr = m.generate_voice_clone(text=l["text"], language="Russian", voice_clone_prompt=prompts[l["who"]])
        sf.write(p + ".tmp.wav", wav[0], sr); os.rename(p + ".tmp.wav", p)
    l["wav"] = p; l["duration"] = round(sf.info(p).duration, 2)
    print(f"[{i+1}/{len(cfg['lines'])}] {l['who']} {l['duration']}s  t={int(time.time()-t0)}s", flush=True)
json.dump(cfg, open(f"{out}/voice.json", "w"), ensure_ascii=False, indent=1)
print("done")
