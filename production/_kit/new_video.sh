#!/bin/bash
# Creates production/<slug>/ from the kit: bash production/_kit/new_video.sh <slug>
set -e
SLUG=$1; MODE=$2; [ -z "$SLUG" ] && { echo "usage: new_video.sh <slug> [--3d]"; exit 1; }
KIT=$(cd "$(dirname "$0")" && pwd); DST="$KIT/../$SLUG"
[ -e "$DST" ] && { echo "$DST already exists"; exit 1; }
mkdir -p "$DST"
cp -r "$KIT"/{package.json,package-lock.json,tsconfig.json,.gitignore,script.json,src,scripts,public,templates} "$DST"/
cd "$DST"
npm ci --no-audit --no-fund --loglevel=error
python3 scripts/embed_font.py
mkdir -p public/fx public/audio && python3 scripts/grain.py
if [ "$MODE" = "--3d" ]; then
  cp templates/short3d/Root.tsx src/Root.tsx; cp templates/short3d/shots.tsx src/shots.tsx
  echo "3D short mode: write script.json, then src/shots.tsx (see .claude/skills/toon3d-shorts/SKILL.md)"
fi
echo "ready: $DST  — next: write script.json, scenes in src/scenes/index.tsx, camera in src/camera.ts"
