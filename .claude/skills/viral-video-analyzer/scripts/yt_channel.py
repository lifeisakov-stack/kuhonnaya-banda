"""Study a YouTube channel when video downloads are blocked by the bot check.

Usage: python3 -I yt_channel.py <channel_url> <out_dir> [storyboard_ids_comma_separated]

What works from a cloud container (tested Nov 2026):
  - channel video list (flat playlist)                      -> ok
  - per-video metadata via the `mweb` client                -> ok (views, likes, comments, date,
    description, chapters, duration) — video/audio formats are NOT available, only storyboards
  - thumbnails from i.ytimg.com                              -> ok
  - storyboard frames (format sb0, 1 frame ~ every 5-10 s)   -> ok, downloaded via fragment URLs
  - transcripts / video files                                -> blocked ("Sign in to confirm you're not a bot")
Output: table.tsv, metadata/, thumbs/ + thumbs_sheet.jpg, storyboards/<id>_N.jpg (30 frames per sheet)
"""
import io, json, os, ssl, subprocess, sys, urllib.request
from PIL import Image, ImageDraw

url, out = sys.argv[1], sys.argv[2]
sb_ids = sys.argv[3].split(",") if len(sys.argv) > 3 and sys.argv[3] else None
for d in ("metadata", "thumbs", "storyboards"):
    os.makedirs(os.path.join(out, d), exist_ok=True)
ca = "/root/.ccr/ca-bundle.crt"
ctx = ssl.create_default_context(cafile=ca) if os.path.exists(ca) else ssl.create_default_context()

def get(u):
    return urllib.request.urlopen(u, context=ctx, timeout=60).read()

base = url.rstrip("/").split("?")[0]
if not base.endswith("/videos"):
    base += "/videos"
lst = json.loads(subprocess.run(["yt-dlp", "--flat-playlist", "-J", base], capture_output=True, text=True, check=True).stdout)
print("channel:", lst.get("channel"), "| subs:", lst.get("channel_follower_count"), "| videos:", len(lst["entries"]))
print("about:", (lst.get("description") or "").strip()[:300])

metas = []
for e in lst["entries"]:
    vid = e["id"]
    p = os.path.join(out, "metadata", f"{vid}.info.json")
    if not os.path.exists(p):
        subprocess.run(["yt-dlp", "--skip-download", "--ignore-no-formats-error", "--extractor-args",
                        "youtube:player_client=mweb", "--write-info-json", "-o",
                        os.path.join(out, "metadata", "%(id)s.%(ext)s"), "--", vid], capture_output=True)
    if os.path.exists(p):
        metas.append(json.load(open(p)))
    try:
        open(os.path.join(out, "thumbs", f"{vid}.jpg"), "wb").write(get(f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"))
    except Exception as ex:
        print("thumb fail", vid, ex)

metas.sort(key=lambda d: d.get("upload_date") or "")
with open(os.path.join(out, "table.tsv"), "w") as f:
    f.write("date\tid\tviews\tlikes\tcomments\tdur_s\tlike%\ttitle\n")
    for d in metas:
        v = d.get("view_count") or 1
        f.write(f"{d.get('upload_date')}\t{d['id']}\t{v}\t{d.get('like_count')}\t{d.get('comment_count')}\t"
                f"{d.get('duration')}\t{(d.get('like_count') or 0)/v*100:.2f}\t{d['title']}\n")
print(open(os.path.join(out, "table.tsv")).read())

# thumbnail sheet (oldest first)
W, H = 480, 270
cols = 4; rows = (len(metas) + cols - 1) // cols
sheet = Image.new("RGB", (W * cols, (H + 24) * rows), "black"); dr = ImageDraw.Draw(sheet)
for i, d in enumerate(metas):
    tp = os.path.join(out, "thumbs", f"{d['id']}.jpg")
    if not os.path.exists(tp):
        continue
    im = Image.open(tp).convert("RGB"); w, h = im.size
    im = im.crop((0, int(h * .125), w, int(h * .875))).resize((W, H))
    x, y = (i % cols) * W, (i // cols) * (H + 24)
    sheet.paste(im, (x, y + 24))
    dr.text((x + 4, y + 4), f"#{i+1} {(d.get('view_count') or 0)//1000}k {d['title'][:55]}", fill="yellow")
sheet.save(os.path.join(out, "thumbs_sheet.jpg"))

# storyboards: default = best and worst video
if sb_ids is None and metas:
    by = sorted(metas, key=lambda d: d.get("view_count") or 0)
    sb_ids = list(dict.fromkeys([by[-1]["id"], by[0]["id"]]))
for vid in sb_ids or []:
    d = next((m for m in metas if m["id"] == vid), None)
    if not d:
        continue
    fm = [x for x in d.get("formats", []) if x.get("format_id") == "sb0"]
    if not fm:
        print("no storyboard", vid); continue
    fm = fm[0]; tw, th = fm["width"], fm["height"]; tiles = []
    for fr in fm["fragments"]:
        im = Image.open(io.BytesIO(get(fr["url"]))).convert("RGB")
        for r in range(im.size[1] // th):
            for c in range(im.size[0] // tw):
                t = im.crop((c * tw, r * th, (c + 1) * tw, (r + 1) * th))
                if t.getextrema()[0][1] > 10:
                    tiles.append(t)
    print(f"storyboard {vid}: {len(tiles)} frames, ~{d['duration']/max(len(tiles),1):.1f}s apart")
    for s in range(0, len(tiles), 30):
        ch = tiles[s:s + 30]; sh = Image.new("RGB", (tw * 6, th * 5))
        for j, t in enumerate(ch):
            sh.paste(t, ((j % 6) * tw, (j // 6) * th))
        sh.save(os.path.join(out, "storyboards", f"{vid}_{s//30}.jpg"))
print("done ->", out)
