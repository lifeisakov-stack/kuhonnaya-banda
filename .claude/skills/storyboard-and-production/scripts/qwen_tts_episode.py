"""Voice a whole episode with Qwen3-TTS: narrator (VoiceDesign 1.7B, expressive) + dialogue skits (CustomVoice 0.6B, distinct speakers).

Usage: python3 qwen_tts_episode.py <script.md> <skits.json> <out_dir>
Output: <out_dir>/N###.wav (narration lines in script-table order), <out_dir>/S##_#.wav (skit lines), <out_dir>/voice.json
Resumable. CPU speed: narrator ~5x slower than real time, skits ~4x.
"""
import json, os, re, sys, time
import torch, soundfile as sf
torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel
from huggingface_hub import snapshot_download

def local(repo):
    """resolve a model to a local folder (cache first: HF often answers 429 on repeated metadata requests)"""
    try:
        return snapshot_download(repo, local_files_only=True)
    except Exception:
        return snapshot_download(repo, max_workers=1)

script, skits_path, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
NARRATOR = os.environ.get("NARRATOR_STYLE", "Deep, gripping male documentary narrator in his 40s. Dramatic, suspenseful delivery with strong emphasis on key words, short tense pauses, a cinematic trailer feel.")

rows = []
for line in open(script, encoding="utf-8"):
    if not re.match(r"^\|\s*\d+:\d\d\s*\|", line):
        continue
    c = [x.strip() for x in line.strip().strip("|").split("|")]
    text = re.sub(r"[*_`]", "", re.sub(r"\*Заставка:\*\s*", "", c[1])).strip()
    rows.append({"tc": c[0], "text": text, "screen": c[2] if len(c) > 2 else "", "counter": c[3] if len(c) > 3 else ""})
sk = json.load(open(skits_path))
meta = {"narration": rows, "skits": sk["skits"]}

def done(p):
    return os.path.exists(p)

# skits first (fast, small model)
m = Qwen3TTSModel.from_pretrained(local("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"), dtype=torch.float32, device_map="cpu")
for si, s in enumerate(sk["skits"]):
    for li, l in enumerate(s["lines"]):
        p = os.path.join(out, f"S{si:02d}_{li}.wav")
        if not done(p):
            v = sk["voices"][l["who"]]
            w, sr = m.generate_custom_voice(text=l["text"], speaker=v["speaker"], language="English", instruct=v["instruct"])
            sf.write(p, w[0], sr)
        l["wav"] = p; l["duration"] = round(sf.info(p).duration, 2)
        print("skit", si, li, l["duration"], flush=True)
del m

m = Qwen3TTSModel.from_pretrained(local("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"), dtype=torch.float32, device_map="cpu")
t0 = time.time()
for i, r in enumerate(rows):
    p = os.path.join(out, f"N{i:03d}.wav")
    if not done(p):
        w, sr = m.generate_voice_design(text=r["text"], instruct=NARRATOR, language="English")
        sf.write(p + ".tmp.wav", w[0], sr); os.rename(p + ".tmp.wav", p)
    r["wav"] = p; r["duration"] = round(sf.info(p).duration, 2)
    print(f"[{i+1}/{len(rows)}] {r['duration']}s elapsed {int(time.time()-t0)}s", flush=True)
    json.dump(meta, open(os.path.join(out, "voice.json"), "w"), ensure_ascii=False, indent=1)
json.dump(meta, open(os.path.join(out, "voice.json"), "w"), ensure_ascii=False, indent=1)
print("done")
