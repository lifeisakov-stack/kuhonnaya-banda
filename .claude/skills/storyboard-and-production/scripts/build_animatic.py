"""Turn narrated lines (from qwen_tts_narrate.py) into an animatic: shots.json + narration.wav -> mp4.

Usage: python3 -I build_animatic.py <voice_dir> <out.mp4> [img_dir] [--baked]
- One shot per script line, duration = line audio + 0.35 s pause.
- Card text: the **bold phrase** from the ЭКРАН cell if present, else the scene description in [brackets].
- Counter (СЧЁТЧИК cell) is carried forward until it changes.
- If img_dir has NNN.png (same index as the line), it is used instead of a text card (Ken Burns).
"""
import json, os, re, subprocess, sys

vd, out = sys.argv[1], sys.argv[2]
img_dir = sys.argv[3] if len(sys.argv) > 3 else None
baked = "--baked" in sys.argv   # frames already contain text and counter
rows = json.load(open(os.path.join(vd, "lines.json")))
here = os.path.dirname(os.path.abspath(__file__))
GAP = 0.35

# narration track with gaps
lst = os.path.join(vd, "concat.txt")
sil = os.path.join(vd, "gap.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r=24000:cl=mono", "-t", str(GAP), sil], check=True)
with open(lst, "w") as f:
    for r in rows:
        f.write(f"file '{os.path.abspath(r['wav'])}'\nfile '{os.path.abspath(sil)}'\n")
narr = os.path.join(vd, "narration.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-ar", "24000", "-ac", "1", narr], check=True)

def wrap(t, n=34):
    words, lines, cur = t.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > n:
            lines.append(cur); cur = w
        else:
            cur = (cur + " " + w).strip()
    lines.append(cur)
    return "\n".join(lines[:4])

shots, counter = [], ""
motions = ["zoom_in", "pan_right", "zoom_out", "pan_left"]
for i, r in enumerate(rows):
    if r.get("counter"):
        counter = r["counter"]
    bold = re.findall(r"\*\*(.+?)\*\*", r["screen"])
    if bold:
        text, size, color = bold[0], 46, "white"
    else:
        desc = re.sub(r"\*\*|\*", "", r["screen"]).split(".")[0]
        text, size, color = f"[{desc}]", 28, "#cbb98f"
    s = {"duration": round(r["duration"] + GAP, 2), "counter": counter, "text": wrap(text), "text_size": size,
         "text_color": color, "bg": "#15110d" if i % 2 else "#1b1510"}
    img = os.path.join(img_dir, f"{i:03d}.png") if img_dir else None
    if img and os.path.exists(img):
        if baked:   # text + counter already drawn into the frame (render_scenes.js)
            s.update({"image": img, "motion": "zoom_in" if i % 2 == 0 else "zoom_out", "zoom": 0.035, "text": "", "counter": ""})
        else:
            s.update({"image": img, "motion": motions[i % 4], "text": wrap(bold[0]) if bold else "", "text_pos": "bottom"})
    shots.append(s)
shots_path = os.path.join(vd, "shots.json")
json.dump({"width": 1280, "height": 720, "fps": 30, "audio": narr, "shots": shots}, open(shots_path, "w"), ensure_ascii=False, indent=1)
subprocess.run([sys.executable, "-I", os.path.join(here, "assemble.py"), shots_path, out], check=True)
print("total %.1f s" % sum(s["duration"] for s in shots))
