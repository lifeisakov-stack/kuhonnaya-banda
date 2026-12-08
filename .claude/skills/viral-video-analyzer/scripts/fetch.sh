#!/usr/bin/env bash
# Download videos into a fresh directory.
# Usage: fetch.sh <url> <out_dir>
#   Google Drive folder/file (public link) -> gdown
#   YouTube / other                      -> yt-dlp (if network allows)
set -euo pipefail
URL="$1"; OUT="$2"; mkdir -p "$OUT"
if [[ "$URL" == *drive.google.com* ]]; then
  python3 -c "import gdown" 2>/dev/null || pip install -q gdown
  if [[ "$URL" == */folders/* ]]; then gdown --folder "$URL" -O "$OUT"
  else
    # new gdown has no --fuzzy: pass the bare file id
    ID=$(sed -nE 's#.*(/d/|id=)([A-Za-z0-9_-]+).*#\2#p' <<<"$URL")
    (cd "$OUT" && gdown "${ID:-$URL}")
  fi
else
  command -v yt-dlp >/dev/null || pip install -q yt-dlp
  yt-dlp -f "bv*[height<=720]+ba/b[height<=720]" -o "$OUT/%(title).80s.%(ext)s" --write-info-json "$URL"
fi
# Normalise names (Drive names can start with '-', which breaks CLI tools)
i=1; for f in "$OUT"/*.{mp4,mkv,webm,mov}; do [ -e "$f" ] || continue
  ext="${f##*.}"; n="$OUT/v$(printf %02d $i).$ext"; [ "$f" = "$n" ] || mv -- "$f" "$n"; echo "v$(printf %02d $i) <- $(basename -- "$f")"; i=$((i+1)); done
