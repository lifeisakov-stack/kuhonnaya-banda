#!/bin/bash
# Creates production/<slug>/ from the kit: bash production/_kit/new_video.sh <slug>
set -e
SLUG=$1; MODE=$2; [ -z "$SLUG" ] && { echo "usage: new_video.sh <slug> [--ink]"; exit 1; }
KIT=$(cd "$(dirname "$0")" && pwd); DST="$KIT/../$SLUG"
[ -e "$DST" ] && { echo "$DST already exists"; exit 1; }
mkdir -p "$DST"
cp -r "$KIT"/{package.json,package-lock.json,tsconfig.json,.gitignore,script.json,src,scripts,public} "$DST"/
cd "$DST"
npm ci --no-audit --no-fund --loglevel=error
python3 scripts/embed_font.py
mkdir -p public/fx public/audio && python3 scripts/grain.py
if [ "$MODE" = "--ink" ]; then
  # ink-doc format (cartoon-doc skill): round-head stick figures, inked sets, number captions, voice only
  rm -rf src/lib src/scenes src/Video.tsx src/CharSheet.tsx src/camera.ts
  cp -r "$KIT"/ink/src/ink src/ && cp "$KIT"/ink/src/Root.tsx src/Root.tsx && cp "$KIT"/ink/script.example.json script.json
  python3 scripts/embed_capfont.py && python3 scripts/timings.py
  echo "ink-doc ready: COMP=Ink for stills_multi.mjs / render_chunks.sh"
fi
echo "ready: $DST  — next: write script.json, scenes in src/scenes/index.tsx, camera in src/camera.ts"
