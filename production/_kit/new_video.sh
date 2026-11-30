#!/bin/bash
# Creates production/<slug>/ from the kit: bash production/_kit/new_video.sh <slug>
set -e
SLUG=$1; [ -z "$SLUG" ] && { echo "usage: new_video.sh <slug>"; exit 1; }
KIT=$(cd "$(dirname "$0")" && pwd); DST="$KIT/../$SLUG"
[ -e "$DST" ] && { echo "$DST already exists"; exit 1; }
mkdir -p "$DST"
cp -r "$KIT"/{package.json,package-lock.json,tsconfig.json,.gitignore,script.json,src,scripts,public} "$DST"/
cd "$DST"
npm ci --no-audit --no-fund --loglevel=error
python3 scripts/embed_font.py
mkdir -p public/fx public/audio && python3 scripts/grain.py
echo "ready: $DST  — next: write script.json, scenes in src/scenes/index.tsx, camera in src/camera.ts"
