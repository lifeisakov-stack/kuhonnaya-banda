"""Assemble an animatic / finished cheap-style video from a shot list.

Usage:
  python3 -I assemble.py shots.json out.mp4

shots.json:
{
  "width": 1280, "height": 720, "fps": 30,
  "audio": "voice_or_music.mp3",            # optional, mixed under the video
  "music": "music.mp3", "music_volume": 0.25, # optional second track
  "font": "/path/to/font.ttf",               # optional
  "shots": [
    {"image": "img/01.png", "duration": 3.5,
     "motion": "zoom_in" | "zoom_out" | "pan_left" | "pan_right" | "still", "zoom": 0.10,
     "text": "He was clean for 412 days.",    # optional, centred caption
     "text_pos": "center" | "bottom" | "top",
     "text_color": "white", "text_size": 44,
     "counter": "DAY 300",                     # optional, top-left counter
     "bg": "#111111"}                          # used when image is missing -> text-only card
  ]
}
Each shot is rendered to a clip (Ken Burns via zoompan), then concatenated, then audio is mixed.
"""
import json, os, subprocess, sys, tempfile

cfg = json.load(open(sys.argv[1]))
out = sys.argv[2]
base = os.path.dirname(os.path.abspath(sys.argv[1]))
W, H, FPS = cfg.get("width", 1280), cfg.get("height", 720), cfg.get("fps", 30)
font = cfg.get("font") or next((p for p in [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"] if os.path.exists(p)), None)

def esc(t):
    return t.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")

def drawtext(text, pos, color, size):
    y = {"center": "(h-text_h)/2", "bottom": "h-text_h-60", "top": "60"}[pos]
    f = f":fontfile={font}" if font else ""
    return (f"drawtext=text='{esc(text)}'{f}:fontsize={size}:fontcolor={color}:x=(w-text_w)/2:y={y}"
            f":box=0:shadowcolor=black@0.6:shadowx=2:shadowy=2")

tmp = tempfile.mkdtemp(prefix="assemble_")
clips = []
for i, s in enumerate(cfg["shots"]):
    d = float(s.get("duration", 3))
    n = max(int(d * FPS), 1)
    img = s.get("image")
    img = os.path.join(base, img) if img and not os.path.isabs(img) else img
    motion = s.get("motion", "zoom_in")
    za = float(s.get("zoom", 0.10))   # zoom amount; use ~0.035 when text/counters sit near the frame edge
    z = {"zoom_in": f"1+{za}*on/{n}", "zoom_out": f"{1+za}-{za}*on/{n}"}.get(motion, f"{1+za*0.8}")
    x = {"pan_left": f"(iw-iw/zoom)*(1-on/{n})", "pan_right": f"(iw-iw/zoom)*on/{n}"}.get(motion, "iw/2-(iw/zoom/2)")
    if motion == "still":
        z, x = "1", "0"
    filters = []
    if img and os.path.exists(img):
        inp = ["-loop", "1", "-i", img]
        filters.append(f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2}")
        filters.append(f"zoompan=z='{z}':x='{x}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS}")
    else:
        inp = ["-f", "lavfi", "-i", f"color=c={s.get('bg', '#111111')}:s={W}x{H}:r={FPS}"]
    if s.get("text"):
        filters.append(drawtext(s["text"], s.get("text_pos", "center"), s.get("text_color", "white"), s.get("text_size", 44)))
    if s.get("counter"):
        filters.append(drawtext(s["counter"], "top", "white", 22).replace("x=(w-text_w)/2", "x=40").replace("y=60", "y=30"))
    filters.append("fade=t=in:st=0:d=0.25,format=yuv420p")
    clip = os.path.join(tmp, f"c{i:03d}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-t", f"{d}", "-vf", ",".join(filters),
                    "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", clip], check=True)
    clips.append(clip)

lst = os.path.join(tmp, "list.txt")
open(lst, "w").write("".join(f"file '{c}'\n" for c in clips))
video = os.path.join(tmp, "video.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video], check=True)

tracks = [t for t in [cfg.get("audio"), cfg.get("music")] if t]
if not tracks:
    os.replace(video, out)
else:
    args = ["ffmpeg", "-v", "error", "-y", "-i", video]
    for t in tracks:
        args += ["-i", t if os.path.isabs(t) else os.path.join(base, t)]
    if len(tracks) == 2:
        mv = cfg.get("music_volume", 0.25)
        fc = f"[2:a]volume={mv}[m];[1:a][m]amix=inputs=2:duration=first[a]"
    else:
        fc = "[1:a]anull[a]"
    args += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-shortest", out]
    subprocess.run(args, check=True)
print("wrote", out)
