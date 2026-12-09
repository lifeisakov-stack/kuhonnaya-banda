import sys, os
os.environ.setdefault("X", "1")
import render_ep1 as R
from PIL import Image
sh = R.build_shots(); R.SHOTS = sh
os.makedirs(R.WORK + "/frames", exist_ok=True)
ps = [float(x) for x in (sys.argv[1] if len(sys.argv) > 1 else "0.3,0.8").split(",")]
tiles = []
for si, s in enumerate(sh):
    for p in ps:
        R.render_one((90000 + len(tiles), si, s.dur * p, p > 0.5, None))
        tiles.append(f"{R.WORK}/frames/{90000 + len(tiles):05d}.jpg")
cols = 8; tw, th = 240, 427
sheet = Image.new("RGB", (cols * tw, ((len(tiles) + cols - 1) // cols) * th))
for i, f in enumerate(tiles):
    sheet.paste(Image.open(f).resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
sheet.save("/tmp/claude-0/s/558042371750/scratchpad/stills.jpg", quality=85)
print("ok", len(tiles))
