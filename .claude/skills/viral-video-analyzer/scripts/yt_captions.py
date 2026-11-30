"""Transcript + storyboard + thumbnail for one YouTube video when the video itself is bot-blocked.
Usage: python3 -I yt_captions.py <info.json from fetch.sh> <out_dir> [lang=en]
Out: info.json, tr.txt ([m:ss] lines from auto captions), sb_N.jpg (storyboard sheets, 5x5 frames), thumb.jpg"""
import json, os, ssl, sys, urllib.request
src, out = sys.argv[1], sys.argv[2]  # src = info.json saved by fetch.sh (yt-dlp --write-info-json)
lang = sys.argv[3] if len(sys.argv) > 3 else "en"
os.makedirs(out, exist_ok=True)
ca = "/root/.ccr/ca-bundle.crt"
ctx = ssl.create_default_context(cafile=ca) if os.path.exists(ca) else ssl.create_default_context()
get = lambda u: urllib.request.urlopen(u, context=ctx, timeout=60).read()
info = json.load(open(src))
json.dump(info, open(f"{out}/info.json", "w"))
caps = (info.get("subtitles") or {}).get(lang) or (info.get("automatic_captions") or {}).get(lang) or []
j3 = [c for c in caps if c.get("ext") == "json3"]
if j3:
    d = json.loads(get(j3[0]["url"]))
    lines = []
    for e in d.get("events", []):
        t = "".join(s.get("utf8", "") for s in e.get("segs", [])).strip()
        if t: lines.append(f"[{e['tStartMs'] // 60000}:{e['tStartMs'] // 1000 % 60:02d}] {t}")
    open(f"{out}/tr.txt", "w").write("\n".join(lines))
    print("transcript lines:", len(lines))
sb = [f for f in info.get("formats", []) if f.get("format_id") == "sb0"]
for i, fr in enumerate(sb[0]["fragments"] if sb else []):
    open(f"{out}/sb_{i}.jpg", "wb").write(get(fr["url"]))
if info.get("thumbnails"): open(f"{out}/thumb.jpg", "wb").write(get(info["thumbnails"][-1]["url"]))
print(info.get("title"), "|", info.get("channel"), info.get("channel_follower_count"), "subs |", info.get("view_count"), "views")
for c in info.get("chapters") or []: print(f"{int(c['start_time'])//60}:{int(c['start_time'])%60:02d} {c['title']}")
