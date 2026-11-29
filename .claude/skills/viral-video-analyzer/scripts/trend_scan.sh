#!/usr/bin/env bash
# What is getting views RIGHT NOW: YouTube search, uploaded this month, sorted by views.
# Usage: trend_scan.sh <out_dir> "query one" "query two" ...
# Output: <out_dir>/<query>.json + summary printed (top 8 per query, >150 s, i.e. no Shorts).
# Then check channel age: a channel <3 months old with millions = niche is open for newcomers.
#   yt-dlp --flat-playlist -J https://www.youtube.com/channel/<id>/videos   (subs, video count, views)
#   yt-dlp --skip-download --ignore-no-formats-error --extractor-args youtube:player_client=mweb \
#          --print "%(upload_date)s" -- <oldest_video_id>                 (first upload date)
set -euo pipefail
OUT="$1"; shift; mkdir -p "$OUT"
SP="CAMSAggE"   # sort=view count + upload date=this month. This week: CAMSAggD. This year: CAMSAggF
for q in "$@"; do
  enc=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$q")
  timeout 60 yt-dlp --flat-playlist -J --playlist-end 20 "https://www.youtube.com/results?search_query=$enc&sp=$SP" \
    > "$OUT/$(echo "$q" | tr ' /' '__').json" 2>/dev/null || true
done
python3 - "$OUT" <<'EOF'
import json, glob, sys
for f in sorted(glob.glob(sys.argv[1] + "/*.json")):
    try: d = json.load(open(f))
    except Exception: continue
    es = sorted([e for e in (d.get("entries") or []) if e.get("view_count") and (e.get("duration") or 0) > 150],
                key=lambda e: -e["view_count"])
    print("\n##", f.split("/")[-1][:-5])
    for e in es[:8]:
        print(f"  {e['view_count']/1e6:6.2f}M {int(e['duration']//60):3d}m {(e.get('channel') or '')[:22]:22s} "
              f"{e.get('channel_id')} | {e['title'][:80]}")
EOF
